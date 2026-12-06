// ─── Spare-parameter detection ────────────────────────────────────────────────
// Scans VEX source for ch("name") / chf("name") / chi("name") calls and returns
// slider specs for every channel the exercise didn't already declare — the
// sandbox equivalent of Houdini's "Create spare parameters for each ch()"
// button, except automatic: type chf("level") and a "level" slider appears.

import type { ChParamSpec, ChRampSpec } from '../exercises/types'

// ch( / chf( / chi( with a string-literal name. chramp() is intentionally NOT
// matched (its 'r' fails the [fi]? group) — a ramp needs a curve editor, not a
// slider. Dynamic names (variables) can't be detected statically and are rare
// in wrangles anyway.
// Comments are not code: drop // and /* */ comments before scanning.
export const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')

const CH_CALL = /\bch([fi]?)\s*\(\s*["']([A-Za-z_][A-Za-z0-9_]*)["']\s*\)/g

export function detectChannelParams(code: string, declared: readonly ChParamSpec[] = []): ChParamSpec[] {
  const seen = new Set(declared.map(p => p.name))
  const out: ChParamSpec[] = []
  let m: RegExpExecArray | null
  CH_CALL.lastIndex = 0
  code = stripComments(code)  // a chf("x") mentioned in a comment is not a slider
  while ((m = CH_CALL.exec(code)) !== null) {
    const [, typeChar, name] = m
    if (seen.has(name)) continue
    seen.add(name)
    // Same defaults as a fresh Houdini spare param: starts at 0, so the player
    // drags it up and watches the effect appear — that IS the lesson.
    out.push(typeChar === 'i'
      ? { name, label: name, min: 0, max: 10, default: 0, step: 1 }
      : { name, label: name, min: 0, max: 1, default: 0, step: 0.01 })
  }
  return out
}

// Does the code read the playback clock? (Drives the Time scrub/play control.)
export function referencesTime(code: string): boolean {
  return /@(Time|Frame)\b/.test(code)
}

// ─── Exercise channels, named by the player ──────────────────────────────────
// An exercise may describe the slider it wants (range, starting value), but the
// name is the player's: whatever they type in chf("...") is the slider. The
// first float channel in the code takes the first spec's range, the second the
// second, and so on; ramps likewise. Checks still read values under the spec's
// name, through `aliases`, so they never depend on what the player typed.

const CHRAMP_CALL = /\bchramp\s*\(\s*["']([A-Za-z_][A-Za-z0-9_]*)["']\s*,/g

export interface CodeChannels {
  /** Sliders to show, named as in the code. */
  params: ChParamSpec[]
  /** Ramp stops keyed by the names used in the code. */
  ramps: Record<string, { pos: number; value: number }[]>
  /** Spec name → the name the player used for it. */
  aliases: Record<string, string>
}

export function channelsFromCode(
  code: string,
  specs: readonly ChParamSpec[] = [],
  rampSpecs: readonly ChRampSpec[] = [],
): CodeChannels {
  const params: ChParamSpec[] = []
  const aliases: Record<string, string> = {}
  let floatIdx = 0
  for (const p of detectChannelParams(code)) {
    const spec = p.step === 1 ? undefined : specs[floatIdx++]
    if (spec) aliases[spec.name] = p.name
    params.push(spec ? { ...spec, name: p.name, label: p.name } : p)
  }
  const ramps: CodeChannels['ramps'] = {}
  let m: RegExpExecArray | null
  let rampIdx = 0
  CHRAMP_CALL.lastIndex = 0
  const bare = stripComments(code)
  while ((m = CHRAMP_CALL.exec(bare)) !== null) {
    const name = m[1]
    if (name in ramps) continue
    const spec = rampSpecs[rampIdx++]
    if (!spec) continue
    ramps[name] = spec.stops
    aliases[spec.name] = name
  }
  return { params, ramps, aliases }
}

/** Slider values for a run: the player's value, or the slider's starting value. */
export function channelValues(ch: CodeChannels, values: Record<string, number>): Record<string, number> {
  return Object.fromEntries(ch.params.map(p => [p.name, values[p.name] ?? p.default]))
}

/** The same values, also under each spec's name, for the checks. */
export function valuesForChecks(ch: CodeChannels, values: Record<string, number>): Record<string, number> {
  const out = channelValues(ch, values)
  for (const [spec, used] of Object.entries(ch.aliases)) if (used in out) out[spec] = out[used]
  return out
}
