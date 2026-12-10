// ─── VEX Evaluator ───────────────────────────────────────────────────────────

import { parse } from './parser'
import { BUILTINS } from './builtins'
import type { ConditionalExpr,
  ASTNode, Expr, Program, Block, VarDecl, ExprStmt, AssignStmt,
  IfStmt, ForStmt, WhileStmt, ReturnStmt,
  Literal, Identifier, AttrAccess, VectorLiteral,
  BinaryExpr, UnaryExpr, CallExpr, MemberExpr, IndexExpr, AssignExpr, UpdateExpr,
  AssignTarget, AssignOp, TypeName,
} from './types'
import {
  VexValue, VexVector,
  mkInt, mkFloat, mkVec, mkStr, mkVoid,
  toFloat, toVec, isTruthy,
  vexAdd, vexSub, vexMul, vexDiv, vexMod,
} from './types'

// ─── Point state ─────────────────────────────────────────────────────────────

export interface PointAttrs {
  P: { x: number; y: number; z: number }
  Cd: { x: number; y: number; z: number }
  N: { x: number; y: number; z: number }
  ptnum: number
  numpt: number
  [key: string]: unknown
}

export interface RunResult {
  points: PointAttrs[]
  output: string
  error: string | null
}

// Live values for ch()/chf()/chi() — simulates a wrangle's spare parameters,
// driven by a real slider in the exercise UI instead of a hardcoded constant.
export type ChannelValues = Record<string, number>

// Live ramp data for chramp() — control points sampled by linear interpolation.
export interface RampStop { pos: number; value: number }
export type RampValues = Record<string, RampStop[]>

// Per-cook globals: the playback clock (@Time) and the input geometry's
// bounding box (computed once in runVex, consumed by relbbox()).
export interface VexGlobals {
  Time?: number
  bboxMin?: { x: number; y: number; z: number }
  bboxMax?: { x: number; y: number; z: number }
}

function sampleRamp(stops: RampStop[], pos: number): number {
  if (stops.length === 0) return 0
  const clamped = Math.min(Math.max(pos, 0), 1)
  if (clamped <= stops[0].pos) return stops[0].value
  const last = stops[stops.length - 1]
  if (clamped >= last.pos) return last.value
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1]
    if (clamped >= a.pos && clamped <= b.pos) {
      const t = (clamped - a.pos) / (b.pos - a.pos)
      return a.value + (b.value - a.value) * t
    }
  }
  return last.value
}

const MAX_ITERATIONS = 10_000

class BreakSignal { }
class ContinueSignal { }
class ReturnSignal { constructor(public value: VexValue) { } }

// VEX ships a few named constants; both spellings verified on Houdini 22.0.429.
const VEX_CONSTANTS: Record<string, number> = {
  PI: Math.PI,
  M_PI: Math.PI,
}

class Environment {
  private vars = new Map<string, VexValue>()
  constructor(private parent: Environment | null = null) { }

  get(name: string): VexValue {
    if (this.vars.has(name)) return this.vars.get(name)!
    if (this.parent) return this.parent.get(name)
    // VEX ships a handful of named constants. PI reads far better than a typed
    // 3.14159, so an exercise that accepts it has to be able to run it.
    // Both spellings verified against Houdini 22.0.429.
    const konst = VEX_CONSTANTS[name]
    if (konst !== undefined) return mkFloat(konst)
    throw new Error(`Undefined variable '${name}'`)
  }

  set(name: string, value: VexValue): void {
    if (this.vars.has(name)) { this.vars.set(name, value); return }
    if (this.parent && this.parent.has(name)) { this.parent.set(name, value); return }
    this.vars.set(name, value)
  }

  define(name: string, value: VexValue): void {
    this.vars.set(name, value)
  }

  has(name: string): boolean {
    return this.vars.has(name) || (this.parent?.has(name) ?? false)
  }
}

/**
 * Bare @names Houdini already knows the type of (checked in Houdini 22 by
 * writing {1, 0.5, 0.25} to each: these kept 3 values, id refused a vector).
 * Any other bare @name is a float.
 */
const KNOWN_ATTR_TYPES: Record<string, TypeName> = {
  P: 'vector', Cd: 'vector', N: 'vector', v: 'vector', up: 'vector', accel: 'vector',
  force: 'vector', rest: 'vector', scale: 'vector', uv: 'vector', center: 'vector',
  w: 'vector', torque: 'vector', vel: 'vector', id: 'int',
}

/**
 * In a wrangle an attribute has one type for the whole snippet: the first
 * type prefix written anywhere in it wins, even after a bare use
 * (`@foo = {1,2,3}; v@foo += 1;` keeps a vector). Collected once per run.
 */
function attrBindings(ast: Program): Map<string, TypeName> {
  const found = new Map<string, TypeName>()
  const walk = (n: unknown) => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) { n.forEach(walk); return }
    const node = n as { kind?: string; attr?: string; attrType?: TypeName }
    if ((node.kind === 'AttrAccess' || node.kind === 'AttrTarget') && node.attr && node.attrType && !found.has(node.attr)) {
      found.set(node.attr, node.attrType)
    }
    for (const v of Object.values(n)) walk(v)
  }
  walk(ast)
  return found
}

class Evaluator {
  private attrs!: PointAttrs

  constructor(
    private chValues: ChannelValues = {},
    private ramps: RampValues = {},
    private globals: VexGlobals = {},
    private bindings: Map<string, TypeName> = new Map(),
  ) { }

  /** The attribute's type in this snippet, or undefined for a plain bare @name. */
  private boundType(attr: string): TypeName | undefined {
    return this.bindings.get(attr) ?? KNOWN_ATTR_TYPES[attr]
  }

  runForPoint(ast: Program, point: PointAttrs): void {
    this.attrs = point
    const env = new Environment()
    this.execBlock(ast.body, env)
  }

  private exec(node: ASTNode, env: Environment): unknown {
    switch (node.kind) {
      case 'Program': this.execBlock(node.body, env); return mkVoid
      case 'Block': this.execBlock(node.body, env); return mkVoid
      case 'VarDecl': return this.execVarDecl(node as VarDecl, env)
      case 'ExprStmt': return this.evalExpr((node as ExprStmt).expr, env)
      case 'AssignStmt': return this.execAssignStmt(node as AssignStmt, env)
      case 'IfStmt': return this.execIf(node as IfStmt, env)
      case 'ForStmt': return this.execFor(node as ForStmt, env)
      case 'WhileStmt': return this.execWhile(node as WhileStmt, env)
      case 'ReturnStmt': {
        const n = node as ReturnStmt
        const val = n.value ? this.evalExpr(n.value, env) : mkVoid
        throw new ReturnSignal(val)
      }
      case 'BreakStmt': throw new BreakSignal()
      case 'ContinueStmt': throw new ContinueSignal()
      default: return mkVoid
    }
  }

  private execBlock(stmts: ASTNode[], parentEnv: Environment): void {
    const env = new Environment(parentEnv)
    for (const stmt of stmts) this.exec(stmt, env)
  }

  private execVarDecl(node: VarDecl, env: Environment): VexValue {
    const init = node.init ? coerceToType(this.evalExpr(node.init, env), node.type) : coerceDefault(node.type)
    env.define(node.name, init)
    return init
  }

  private execAssignStmt(node: AssignStmt, env: Environment): VexValue {
    return this.doAssign(node.target, node.op, this.evalExpr(node.value, env), env)
  }

  private execIf(node: IfStmt, env: Environment): void {
    if (isTruthy(this.evalExpr(node.cond, env))) {
      this.execBlock(node.then.body, env)
    } else if (node.else) {
      this.execBlock(node.else.body, env)
    }
  }

  private execFor(node: ForStmt, env: Environment): void {
    const loopEnv = new Environment(env)
    if (node.init) this.exec(node.init, loopEnv)
    let iterations = 0
    while (true) {
      if (++iterations > MAX_ITERATIONS) throw new Error('Max iterations exceeded (infinite loop?)')
      if (node.cond && !isTruthy(this.evalExpr(node.cond, loopEnv))) break
      try {
        this.execBlock(node.body.body, loopEnv)
      } catch (e) {
        if (e instanceof BreakSignal) break
        if (e instanceof ContinueSignal) { /* continue */ }
        else throw e
      }
      if (node.update) this.evalExpr(node.update, loopEnv)
    }
  }

  private execWhile(node: WhileStmt, env: Environment): void {
    let iterations = 0
    while (isTruthy(this.evalExpr(node.cond, env))) {
      if (++iterations > MAX_ITERATIONS) throw new Error('Max iterations exceeded (infinite loop?)')
      try {
        this.execBlock(node.body.body, env)
      } catch (e) {
        if (e instanceof BreakSignal) break
        if (e instanceof ContinueSignal) { /* continue */ }
        else throw e
      }
    }
  }

  // ─── Expression evaluator ──────────────────────────────────────────────────

  evalExpr(expr: Expr, env: Environment): VexValue {
    switch (expr.kind) {
      case 'Literal': return evalLiteral(expr as Literal)
      case 'Identifier': return env.get((expr as Identifier).name)
      case 'AttrAccess': return this.evalAttr(expr as AttrAccess)
      case 'VectorLiteral': return this.evalVecLit(expr as VectorLiteral, env)
      case 'BinaryExpr': return this.evalBinary(expr as BinaryExpr, env)
      case 'UnaryExpr': return this.evalUnary(expr as UnaryExpr, env)
      case 'CallExpr': return this.evalCall(expr as CallExpr, env)
      case 'MemberExpr': return this.evalMember(expr as MemberExpr, env)
      case 'IndexExpr': return this.evalIndex(expr as IndexExpr, env)
      case 'AssignExpr': return this.evalAssignExpr(expr as AssignExpr, env)
      case 'UpdateExpr': return this.evalUpdate(expr as UpdateExpr, env)
      case 'ConditionalExpr': {
        const c = expr as ConditionalExpr
        return isTruthy(this.evalExpr(c.test, env)) ? this.evalExpr(c.consequent, env) : this.evalExpr(c.alternate, env)
      }
      default: return mkVoid
    }
  }

  private evalLit(expr: Expr, env: Environment): VexValue { return this.evalExpr(expr, env) }

  private evalAttr(node: AttrAccess): VexValue {
    const a = this.attrs
    switch (node.attr) {
      case 'P': {
        if (node.comp === 'x') return mkFloat(a.P.x)
        if (node.comp === 'y') return mkFloat(a.P.y)
        if (node.comp === 'z') return mkFloat(a.P.z)
        return mkVec(a.P.x, a.P.y, a.P.z)
      }
      case 'Cd': {
        if (node.comp === 'x') return mkFloat(a.Cd.x)
        if (node.comp === 'y') return mkFloat(a.Cd.y)
        if (node.comp === 'z') return mkFloat(a.Cd.z)
        return mkVec(a.Cd.x, a.Cd.y, a.Cd.z)
      }
      case 'N': {
        if (node.comp === 'x') return mkFloat(a.N.x)
        if (node.comp === 'y') return mkFloat(a.N.y)
        if (node.comp === 'z') return mkFloat(a.N.z)
        return mkVec(a.N.x, a.N.y, a.N.z)
      }
      case 'ptnum': return mkInt(a.ptnum)
      case 'numpt': return mkInt(a.numpt)
      // Playback clock — a per-cook global, not per-point data. Read-only:
      // writes fall through to the dynamic case below but reads always come
      // back here, so shadowing @Time never sticks.
      case 'Time': return mkFloat(this.globals.Time ?? 0)
      // Houdini's convention: frame = time × fps + 1, so frame 1 is time 0.
      case 'Frame': return mkFloat((this.globals.Time ?? 0) * 24 + 1)
      default: {
        // dynamic user attributes — preserve whatever shape they were stored
        // in (number, {x,y,z}, or string), then optionally cast if this read
        // used an explicit type prefix (f@/i@/v@/s@).
        const val = (a as any)[node.attr]
        let result: VexValue
        if (val === undefined) {
          result = node.attrType ? coerceDefault(node.attrType) : mkFloat(0)
        } else if (typeof val === 'string') {
          result = mkStr(val)
        } else if (typeof val === 'number') {
          result = mkFloat(val)
        } else if (val?.x !== undefined) {
          if (node.comp === 'x') result = mkFloat(val.x)
          else if (node.comp === 'y') result = mkFloat(val.y)
          else if (node.comp === 'z') result = mkFloat(val.z)
          else result = mkVec(val.x, val.y, val.z)
        } else {
          result = mkFloat(0)
        }
        const bound = this.boundType(node.attr)
        return bound && node.comp === null ? coerceToType(result, bound) : result
      }
    }
  }

  private evalVecLit(node: VectorLiteral, env: Environment): VexValue {
    return mkVec(
      toFloat(this.evalExpr(node.x, env)),
      toFloat(this.evalExpr(node.y, env)),
      toFloat(this.evalExpr(node.z, env)),
    )
  }

  private evalBinary(node: BinaryExpr, env: Environment): VexValue {
    const l = this.evalExpr(node.left, env)
    // Short-circuit
    if (node.op === '&&') return isTruthy(l) ? this.evalExpr(node.right, env) : mkInt(0)
    if (node.op === '||') return isTruthy(l) ? l : this.evalExpr(node.right, env)
    const r = this.evalExpr(node.right, env)
    switch (node.op) {
      case '+': return vexAdd(l, r)
      case '-': return vexSub(l, r)
      case '*': return vexMul(l, r)
      case '/': return vexDiv(l, r)
      case '%': return vexMod(l, r)
      case '==': return mkInt(vexEq(l, r) ? 1 : 0)
      case '!=': return mkInt(vexEq(l, r) ? 0 : 1)
      case '<':  return mkInt(toFloat(l) < toFloat(r) ? 1 : 0)
      case '>':  return mkInt(toFloat(l) > toFloat(r) ? 1 : 0)
      case '<=': return mkInt(toFloat(l) <= toFloat(r) ? 1 : 0)
      case '>=': return mkInt(toFloat(l) >= toFloat(r) ? 1 : 0)
      default: return mkVoid
    }
  }

  private evalUnary(node: UnaryExpr, env: Environment): VexValue {
    const v = this.evalExpr(node.operand, env)
    if (node.op === '-') {
      if (v.kind === 'vector') return mkVec(-v.x, -v.y, -v.z)
      return mkFloat(-toFloat(v))
    }
    return mkInt(isTruthy(v) ? 0 : 1)
  }

  private evalCall(node: CallExpr, env: Environment): VexValue {
    // ch()/chf()/chi()/chramp() read live parameter values supplied by the
    // exercise UI (e.g. a real slider) rather than a pure function of their
    // arguments — handled here instead of in the static BUILTINS table.
    if (node.name === 'ch' || node.name === 'chf' || node.name === 'chi') {
      const nameArg = this.evalExpr(node.args[0], env)
      const channel = nameArg.kind === 'string' ? nameArg.value : ''
      const value = this.chValues[channel] ?? 0
      return node.name === 'chi' ? mkInt(value) : mkFloat(value)
    }
    if (node.name === 'chramp') {
      const nameArg = this.evalExpr(node.args[0], env)
      const channel = nameArg.kind === 'string' ? nameArg.value : ''
      const pos = toFloat(this.evalExpr(node.args[1], env))
      const stops = this.ramps[channel] ?? [{ pos: 0, value: 0 }, { pos: 1, value: 1 }]
      return mkFloat(sampleRamp(stops, pos))
    }
    // relbbox(0, @P) or the deprecated relbbox(@P): relative position inside
    // the input geometry's bounding box — {0,0,0} at the min corner, {1,1,1}
    // at the max (per SideFX docs). Needs the whole-geometry bbox, which pure
    // BUILTINS can't see, hence the special case here.
    if (node.name === 'relbbox') {
      const posArg = node.args.length >= 2 ? node.args[1] : node.args[0]
      const p = toVec(this.evalExpr(posArg, env))
      const lo = this.globals.bboxMin ?? { x: 0, y: 0, z: 0 }
      const hi = this.globals.bboxMax ?? { x: 1, y: 1, z: 1 }
      // A flat axis (zero extent) has no meaningful gradient — report the
      // middle rather than dividing by zero.
      const rel = (v: number, a: number, b: number) => (b - a) < 1e-9 ? 0.5 : (v - a) / (b - a)
      return mkVec(rel(p.x, lo.x, hi.x), rel(p.y, lo.y, hi.y), rel(p.z, lo.z, hi.z))
    }
    const fn = BUILTINS[node.name]
    if (!fn) throw new Error(`Unknown function '${node.name}'`)
    const args = node.args.map(a => this.evalExpr(a, env))
    return fn(args)
  }

  private evalMember(node: MemberExpr, env: Environment): VexValue {
    const obj = this.evalExpr(node.object, env)
    if (obj.kind === 'vector') {
      if (node.prop === 'x' || node.prop === 'r') return mkFloat(obj.x)
      if (node.prop === 'y' || node.prop === 'g') return mkFloat(obj.y)
      if (node.prop === 'z' || node.prop === 'b') return mkFloat(obj.z)
    }
    return mkVoid
  }

  private evalIndex(node: IndexExpr, env: Environment): VexValue {
    const obj = this.evalExpr(node.object, env)
    const idx = Math.trunc(toFloat(this.evalExpr(node.index, env)))
    if (obj.kind === 'vector') {
      if (idx === 0) return mkFloat(obj.x)
      if (idx === 1) return mkFloat(obj.y)
      if (idx === 2) return mkFloat(obj.z)
    }
    return mkVoid
  }

  private evalAssignExpr(node: AssignExpr, env: Environment): VexValue {
    return this.doAssign(node.target, node.op, this.evalExpr(node.value, env), env)
  }

  // i++ / i-- return the pre-update value; ++i / --i return the post-update
  // value. Both perform the same write via doAssign — only the return differs.
  private evalUpdate(node: UpdateExpr, env: Environment): VexValue {
    const old = this.readTarget(node.target, env)
    const op: AssignOp = node.op === '++' ? '+=' : '-='
    const updated = this.doAssign(node.target, op, mkInt(1), env)
    return node.prefix ? updated : old
  }

  private readTarget(target: AssignTarget, env: Environment): VexValue {
    if (target.kind === 'IdentTarget') {
      return env.has(target.name) ? env.get(target.name) : mkFloat(0)
    }
    if (target.kind === 'AttrTarget') {
      return this.evalAttr({ kind: 'AttrAccess', attr: target.attr, comp: target.comp, attrType: target.attrType })
    }
    if (target.kind === 'MemberTarget' || target.kind === 'IndexTarget') {
      const obj = this.evalExpr(target.object, env)
      const comp = this.targetComp(target, env)
      if (obj.kind !== 'vector' || !comp) return mkFloat(0)
      return mkFloat(obj[comp])
    }
    return mkFloat(0)
  }

  /** v.y, v.g and v[1] all name the same component. */
  private targetComp(target: AssignTarget, env: Environment): 'x' | 'y' | 'z' | null {
    if (target.kind === 'MemberTarget') {
      return ({ x: 'x', y: 'y', z: 'z', r: 'x', g: 'y', b: 'z' } as const)[target.prop as 'x'] ?? null
    }
    if (target.kind === 'IndexTarget') {
      return (['x', 'y', 'z'] as const)[Math.trunc(toFloat(this.evalExpr(target.index, env)))] ?? null
    }
    return null
  }

  // ─── Assignment ────────────────────────────────────────────────────────────

  private doAssign(target: AssignTarget, op: AssignOp, rhs: VexValue, env: Environment): VexValue {
    if (target.kind === 'IdentTarget') {
      const prev = env.has(target.name) ? env.get(target.name) : mkFloat(0)
      const result = applyOp(prev, op, rhs)
      env.set(target.name, result)
      return result
    }

    if (target.kind === 'AttrTarget') {
      return this.setAttr(target.attr, target.comp, op, rhs, target.attrType)
    }

    if (target.kind === 'MemberTarget' || target.kind === 'IndexTarget') {
      // v.x += 1, v.g = 0, v[1] *= 2, @Cd.r = 1, @P[1] *= 0.5
      const comp = this.targetComp(target, env)
      if (!comp) return mkVoid
      if (target.object.kind === 'AttrAccess' && target.object.comp === null) {
        return this.setAttr(target.object.attr, comp, op, rhs, target.object.attrType)
      }
      const obj = this.evalExpr(target.object, env)
      if (obj.kind !== 'vector') return mkVoid
      const prev = mkFloat(obj[comp])
      const newComp = toFloat(applyOp(prev, op, rhs))
      const newVec = mkVec(
        comp === 'x' ? newComp : obj.x,
        comp === 'y' ? newComp : obj.y,
        comp === 'z' ? newComp : obj.z,
      )
      // write back into the variable if it was an identifier
      const tgt = exprToIdentName(target.object)
      if (tgt) {
        env.set(tgt, newVec)
      }
      return newVec
    }

    return mkVoid
  }

  private setAttr(attr: string, comp: 'x' | 'y' | 'z' | null, op: AssignOp, rhs: VexValue, attrType?: TypeName): VexValue {
    const a = this.attrs

    const applyVec3 = (current: { x: number; y: number; z: number }) => {
      if (comp !== null) {
        const prev = mkFloat(current[comp])
        const newVal = toFloat(applyOp(prev, op, rhs))
        current[comp] = newVal
        return mkFloat(newVal)
      } else {
        const prev = mkVec(current.x, current.y, current.z)
        const result = toVec(applyOp(prev, op, rhs))
        current.x = result.x; current.y = result.y; current.z = result.z
        return mkVec(result.x, result.y, result.z)
      }
    }

    switch (attr) {
      case 'P': return applyVec3(a.P)
      case 'Cd': return applyVec3(a.Cd)
      case 'N': return applyVec3(a.N)
      default: {
        // Dynamic user-defined attribute. Unlike P/Cd/N, these don't have a
        // fixed shape up front — read back whatever was last stored (number,
        // {x,y,z}, or string) so a vector attribute survives a += instead of
        // collapsing to its .x component, and stays a vector instead of being
        // silently flattened to a float on every write.
        const existing = (a as any)[attr]
        let prev: VexValue
        if (comp !== null) {
          const base = existing && typeof existing === 'object' && 'x' in existing
            ? existing as { x: number; y: number; z: number }
            : { x: 0, y: 0, z: 0 }
          const newVal = toFloat(applyOp(mkFloat(base[comp]), op, rhs))
          base[comp] = newVal
          ;(a as any)[attr] = base
          return mkFloat(newVal)
        } else if (existing === undefined) {
          const bound = this.boundType(attr) ?? attrType
          prev = bound ? coerceDefault(bound) : mkFloat(0)
        } else if (typeof existing === 'string') {
          prev = mkStr(existing)
        } else if (typeof existing === 'number') {
          prev = mkFloat(existing)
        } else if (existing && typeof existing === 'object' && 'x' in existing) {
          prev = mkVec(existing.x, existing.y, existing.z)
        } else {
          prev = mkFloat(0)
        }

        let result = applyOp(prev, op, rhs)
        const bound = this.boundType(attr)
        if (bound) result = coerceToType(result, bound)
        // A bare @name nobody typed is a float: a vector keeps only its x
        // (Houdini warns "implicit cast from vector to float" and does that).
        else if (result.kind === 'vector') result = mkFloat(result.x)

        if (result.kind === 'vector') (a as any)[attr] = { x: result.x, y: result.y, z: result.z }
        else if (result.kind === 'string') (a as any)[attr] = result.value
        else (a as any)[attr] = toFloat(result)
        return result
      }
    }
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function evalLiteral(node: Literal): VexValue {
  if (node.type === 'int') return mkInt(node.value as number)
  if (node.type === 'float') return mkFloat(node.value as number)
  return mkStr(node.value as string)
}

function coerceDefault(type: string): VexValue {
  if (type === 'int') return mkInt(0)
  if (type === 'float') return mkFloat(0)
  if (type === 'vector') return mkVec(0, 0, 0)
  if (type === 'string') return mkStr('')
  return mkVoid
}

// Declaring a typed variable actually casts the value to that type — e.g.
// `int x = 3.9;` truncates to 3, matching real VEX, not just storing 3.9.
function coerceToType(v: VexValue, type: string): VexValue {
  if (type === 'int') return mkInt(toFloat(v))
  if (type === 'float') return mkFloat(toFloat(v))
  if (type === 'vector') return toVec(v)
  return v
}

function applyOp(prev: VexValue, op: AssignOp, rhs: VexValue): VexValue {
  switch (op) {
    case '=':  return rhs
    case '+=': return vexAdd(prev, rhs)
    case '-=': return vexSub(prev, rhs)
    case '*=': return vexMul(prev, rhs)
    case '/=': return vexDiv(prev, rhs)
    default: return rhs
  }
}

function vexEq(a: VexValue, b: VexValue): boolean {
  if (a.kind !== b.kind) return toFloat(a) === toFloat(b)
  if (a.kind === 'vector' && b.kind === 'vector') return a.x === b.x && a.y === b.y && a.z === b.z
  if (a.kind === 'string' && b.kind === 'string') return a.value === b.value
  return toFloat(a) === toFloat(b)
}

function exprToIdentName(expr: Expr): string | null {
  if (expr.kind === 'Identifier') return (expr as Identifier).name
  return null
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function runVex(
  code: string,
  points: PointAttrs[],
  chValues: ChannelValues = {},
  ramps: RampValues = {},
  globals: VexGlobals = {},
): RunResult {
  ;(globalThis as any).__vex_output__ = ''
  let error: string | null = null

  // relbbox() measures against the INPUT geometry's bounds — computed once
  // here, before any point moves.
  if (points.length > 0 && (!globals.bboxMin || !globals.bboxMax)) {
    const lo = { x: Infinity, y: Infinity, z: Infinity }
    const hi = { x: -Infinity, y: -Infinity, z: -Infinity }
    for (const p of points) {
      lo.x = Math.min(lo.x, p.P.x); lo.y = Math.min(lo.y, p.P.y); lo.z = Math.min(lo.z, p.P.z)
      hi.x = Math.max(hi.x, p.P.x); hi.y = Math.max(hi.y, p.P.y); hi.z = Math.max(hi.z, p.P.z)
    }
    globals = { ...globals, bboxMin: lo, bboxMax: hi }
  }

  try {
    const ast = parse(code)
    const ev = new Evaluator(chValues, ramps, globals, attrBindings(ast))
    for (const pt of points) {
      ev.runForPoint(ast, pt)
    }
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : String(e)
  }

  const output: string = (globalThis as any).__vex_output__ ?? ''
  ;(globalThis as any).__vex_output__ = ''

  return { points, output, error }
}

export function makeDefaultPoints(count = 200, shape: 'sphere' | 'grid' | 'random' = 'sphere'): PointAttrs[] {
  const pts: PointAttrs[] = []
  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0
    if (shape === 'sphere') {
      // Fibonacci sphere
      const phi = Math.acos(1 - 2 * (i + 0.5) / count)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      x = Math.sin(phi) * Math.cos(theta)
      y = Math.cos(phi)
      z = Math.sin(phi) * Math.sin(theta)
    } else if (shape === 'grid') {
      // Lies flat in XZ like Houdini's Grid SOP, so @P.y lifts it off the floor.
      const side = Math.ceil(Math.sqrt(count))
      const row = Math.floor(i / side), col = i % side
      x = (col / (side - 1) - 0.5) * 2
      y = 0
      z = (row / (side - 1) - 0.5) * 2
    } else {
      // deterministic pseudo-random
      const h = (n: number) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n) }
      x = (h(i * 3 + 0) - 0.5) * 2
      y = (h(i * 3 + 1) - 0.5) * 2
      z = (h(i * 3 + 2) - 0.5) * 2
    }
    pts.push({
      P: { x, y, z },
      Cd: { x: 0.4, y: 0.8, z: 1.0 },
      // A flat grid faces up; on the sphere the normal is the radial direction.
      N: shape === 'grid' ? { x: 0, y: 1, z: 0 } : { x, y, z },
      ptnum: i,
      numpt: count,
    })
  }
  return pts
}
