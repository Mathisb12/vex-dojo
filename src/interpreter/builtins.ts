// ─── VEX Built-in Functions ───────────────────────────────────────────────────


/** fit() and efit(), per component when any argument is a vector. */
function remap(x: VexValue, omin: VexValue, omax: VexValue, nmin: VexValue, nmax: VexValue, clampIt: boolean): VexValue {
  const one = (ox: number, olo: number, ohi: number, nlo: number, nhi: number) => {
    if (ohi === olo) return ox < olo ? nlo : nhi
    let t = (ox - olo) / (ohi - olo)
    if (clampIt) t = Math.min(Math.max(t, 0), 1)
    return nlo + t * (nhi - nlo)
  }
  const args = [x, omin, omax, nmin, nmax]
  if (args.some(a => a?.kind === 'vector')) {
    const v = args.map(a => toVec(a))
    return mkVec(
      one(v[0].x, v[1].x, v[2].x, v[3].x, v[4].x),
      one(v[0].y, v[1].y, v[2].y, v[3].y, v[4].y),
      one(v[0].z, v[1].z, v[2].z, v[3].z, v[4].z),
    )
  }
  return mkFloat(one(num(x), num(omin), num(omax), num(nmin), num(nmax)))
}
import { VexValue, mkFloat, mkInt, mkVec, mkStr, toFloat, toVec } from './types'

type BuiltinFn = (args: VexValue[]) => VexValue

function num(v: VexValue) { return toFloat(v) }

// Ken Perlin's improved noise (2002), returning roughly -1..1. A fixed
// permutation, so the same position always gives the same value.
const PERM = (() => {
  const p = Array.from({ length: 256 }, (_, i) => i)
  let s = 1234567
  for (let i = 255; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]]
  }
  return [...p, ...p]
})()
function perlin3(x: number, y: number, z: number): number {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z)
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const lerp = (t: number, a: number, b: number) => a + t * (b - a)
  const grad = (h: number, gx: number, gy: number, gz: number) => {
    h &= 15
    const u = h < 8 ? gx : gy, v = h < 4 ? gy : h === 12 || h === 14 ? gx : gz
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v)
  }
  const u = fade(x), v = fade(y), w = fade(z)
  const A = PERM[X] + Y, AA = PERM[A] + Z, AB = PERM[A + 1] + Z
  const B = PERM[X + 1] + Y, BA = PERM[B] + Z, BB = PERM[B + 1] + Z
  return lerp(w,
    lerp(v, lerp(u, grad(PERM[AA], x, y, z), grad(PERM[BA], x - 1, y, z)),
            lerp(u, grad(PERM[AB], x, y - 1, z), grad(PERM[BB], x - 1, y - 1, z))),
    lerp(v, lerp(u, grad(PERM[AA + 1], x, y, z - 1), grad(PERM[BA + 1], x - 1, y, z - 1)),
            lerp(u, grad(PERM[AB + 1], x, y - 1, z - 1), grad(PERM[BB + 1], x - 1, y - 1, z - 1))))
}

export const BUILTINS: Record<string, BuiltinFn> = {
  // ── Math ──────────────────────────────────────────────────────────────────
  abs:   ([a]) => mkFloat(Math.abs(num(a))),
  sqrt:  ([a]) => mkFloat(Math.sqrt(Math.max(0, num(a)))),
  sin:   ([a]) => mkFloat(Math.sin(num(a))),
  cos:   ([a]) => mkFloat(Math.cos(num(a))),
  tan:   ([a]) => mkFloat(Math.tan(num(a))),
  asin:  ([a]) => mkFloat(Math.asin(num(a))),
  acos:  ([a]) => mkFloat(Math.acos(num(a))),
  atan:  ([a]) => mkFloat(Math.atan(num(a))),
  atan2: ([a, b]) => mkFloat(Math.atan2(num(a), num(b))),
  radians: ([a]) => mkFloat(num(a) * Math.PI / 180),
  degrees: ([a]) => mkFloat(num(a) * 180 / Math.PI),
  exp:   ([a]) => mkFloat(Math.exp(num(a))),
  log:   ([a]) => mkFloat(Math.log(num(a))),
  pow:   ([a, b]) => mkFloat(Math.pow(num(a), num(b))),
  floor: ([a]) => mkInt(Math.floor(num(a))),
  ceil:  ([a]) => mkInt(Math.ceil(num(a))),
  round: ([a]) => mkInt(Math.round(num(a))),
  sign:  ([a]) => mkFloat(Math.sign(num(a))),

  // ── Comparison ────────────────────────────────────────────────────────────
  max: ([a, b]) => {
    if (a?.kind === 'vector' || b?.kind === 'vector') {
      const av = toVec(a), bv = toVec(b)
      return mkVec(Math.max(av.x, bv.x), Math.max(av.y, bv.y), Math.max(av.z, bv.z))
    }
    return mkFloat(Math.max(num(a), num(b)))
  },
  min: ([a, b]) => {
    if (a?.kind === 'vector' || b?.kind === 'vector') {
      const av = toVec(a), bv = toVec(b)
      return mkVec(Math.min(av.x, bv.x), Math.min(av.y, bv.y), Math.min(av.z, bv.z))
    }
    return mkFloat(Math.min(num(a), num(b)))
  },
  clamp: ([x, lo, hi]) => {
    if (x?.kind === 'vector') {
      const v = toVec(x), mn = num(lo), mx = num(hi)
      return mkVec(Math.min(Math.max(v.x, mn), mx), Math.min(Math.max(v.y, mn), mx), Math.min(Math.max(v.z, mn), mx))
    }
    return mkFloat(Math.min(Math.max(num(x), num(lo)), num(hi)))
  },

  // ── Remap ─────────────────────────────────────────────────────────────────
  // fit, fit01 and fit10 CLAMP: the input is held inside its range first, so
  // the result never leaves [nmin, nmax]. efit is the one that extrapolates.
  // Checked in Houdini 22 (hython): fit(2,-1,1,0,1) = 1, fit01(1.5,0,10) = 10,
  // fit10(1.5,0,10) = 0, efit(1.5,0,1,0,10) = 15, fit(3,1,-1,0,1) = 0,
  // fit(0.5,0,0,0,1) = 1.
  fit: ([x, omin, omax, nmin, nmax]) => remap(x, omin, omax, nmin, nmax, true),
  efit: ([x, omin, omax, nmin, nmax]) => remap(x, omin, omax, nmin, nmax, false),
  fit01: ([x, nmin, nmax]) => remap(x, mkFloat(0), mkFloat(1), nmin, nmax, true),
  fit10: ([x, nmin, nmax]) => remap(x, mkFloat(1), mkFloat(0), nmin, nmax, true),
  lerp: ([a, b, t]) => {
    const ta = num(t)
    if (a?.kind === 'vector' || b?.kind === 'vector') {
      const av = toVec(a), bv = toVec(b)
      return mkVec(av.x + (bv.x - av.x) * ta, av.y + (bv.y - av.y) * ta, av.z + (bv.z - av.z) * ta)
    }
    return mkFloat(num(a) + (num(b) - num(a)) * ta)
  },
  smooth: ([x, lo, hi]) => {
    const v = Math.min(Math.max((num(x) - num(lo)) / (num(hi) - num(lo)), 0), 1)
    return mkFloat(v * v * (3 - 2 * v))
  },
  smoothstep: ([lo, hi, x]) => {
    const v = Math.min(Math.max((num(x) - num(lo)) / (num(hi) - num(lo)), 0), 1)
    return mkFloat(v * v * (3 - 2 * v))
  },

  // ── Vector ────────────────────────────────────────────────────────────────
  length: ([v]) => {
    const a = toVec(v)
    return mkFloat(Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z))
  },
  normalize: ([v]) => {
    const a = toVec(v)
    const len = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z)
    if (len < 1e-10) return mkVec(0, 0, 0)
    return mkVec(a.x / len, a.y / len, a.z / len)
  },
  dot: ([a, b]) => {
    const av = toVec(a), bv = toVec(b)
    return mkFloat(av.x * bv.x + av.y * bv.y + av.z * bv.z)
  },
  cross: ([a, b]) => {
    const av = toVec(a), bv = toVec(b)
    return mkVec(
      av.y * bv.z - av.z * bv.y,
      av.z * bv.x - av.x * bv.z,
      av.x * bv.y - av.y * bv.x,
    )
  },
  distance: ([a, b]) => {
    const av = toVec(a), bv = toVec(b)
    const dx = av.x - bv.x, dy = av.y - bv.y, dz = av.z - bv.z
    return mkFloat(Math.sqrt(dx * dx + dy * dy + dz * dz))
  },
  set: (args) => {
    if (args.length === 1) { const v = num(args[0]); return mkVec(v, v, v) }
    if (args.length >= 3) return mkVec(num(args[0]), num(args[1]), num(args[2]))
    return mkVec(0, 0, 0)
  },
  getcomp: ([v, i]) => {
    const vec = toVec(v), idx = Math.trunc(num(i))
    return mkFloat(idx === 0 ? vec.x : idx === 1 ? vec.y : vec.z)
  },
  setcomp: ([v, i, val]) => {
    const vec = toVec(v), idx = Math.trunc(num(i)), nv = num(val)
    if (idx === 0) return mkVec(nv, vec.y, vec.z)
    if (idx === 1) return mkVec(vec.x, nv, vec.z)
    return mkVec(vec.x, vec.y, nv)
  },

  // ── Random / Noise ────────────────────────────────────────────────────────
  rand: ([seed]) => {
    const s = (num(seed ?? mkFloat(0)) * 9301 + 49297) % 233280
    return mkFloat(s / 233280)
  },
  noise: ([pos]) => {
    // Perlin gradient noise, like Houdini's noise(): smooth, centred on 0.5,
    // and it rarely strays far from it (measured in Houdini on a unit sphere:
    // about 0.2 to 0.8, standard deviation about 0.09).
    const v = toVec(pos ?? mkVec(0, 0, 0))
    return mkFloat(0.5 + 0.36 * perlin3(v.x, v.y, v.z))
  },
  // ── Type casts ────────────────────────────────────────────────────────────
  int:    ([a]) => mkInt(num(a)),
  float:  ([a]) => mkFloat(num(a)),
  vector: ([a]) => toVec(a),

  // ── String ────────────────────────────────────────────────────────────────
  itoa: ([x]) => mkStr(String(Math.trunc(num(x)))),
  atoi: ([s]) => mkInt(parseInt(s?.kind === 'string' ? s.value : '0', 10) || 0),
  ftoa: ([x, d]) => mkStr(num(x).toFixed(d ? Math.trunc(num(d)) : 3)),

  // ── printf (collect into output) ──────────────────────────────────────────
  printf: (args) => {
    if (args.length === 0) return { kind: 'void' }
    const fmt = args[0]?.kind === 'string' ? args[0].value : ''
    let i = 1, result = ''
    for (let ci = 0; ci < fmt.length; ci++) {
      if (fmt[ci] === '%' && ci + 1 < fmt.length) {
        const spec = fmt[ci + 1]
        const arg = args[i++]
        ci++
        if (spec === 'd' || spec === 'i') result += arg ? Math.trunc(toFloat(arg)) : '0'
        else if (spec === 'f') result += arg ? toFloat(arg).toFixed(3) : '0.000'
        else if (spec === 'g') result += arg ? toFloat(arg) : '0'
        else if (spec === 's') result += arg?.kind === 'string' ? arg.value : String(arg)
        else if (spec === 'v') {
          const v = arg ? toVec(arg) : { x: 0, y: 0, z: 0 }
          result += `{${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)}}`
        } else { result += '%' + spec }
      } else {
        result += fmt[ci]
      }
    }
    // stash output on globalThis for the evaluator to collect
    ;(globalThis as any).__vex_output__ = ((globalThis as any).__vex_output__ ?? '') + result + '\n'
    return { kind: 'void' }
  },
}
