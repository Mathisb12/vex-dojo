// Boss records live apart from the course progress: a boss is optional, so it
// must not count as an exercise, unlock a lesson or come back in review.
const STORE = 'vex-dojo-bosses'

export interface BossRecord { best: number; clean: boolean }
export type BossRecords = Record<string, BossRecord>

export function loadBossRecords(): BossRecords {
  try { return JSON.parse(localStorage.getItem(STORE) ?? '{}') ?? {} } catch { return {} }
}

export function saveBossWin(id: string, time: number, clean: boolean): BossRecords {
  const all = loadBossRecords()
  const prev = all[id]
  const next = { ...all, [id]: { best: prev ? Math.min(prev.best, time) : time, clean: clean || !!prev?.clean } }
  try { localStorage.setItem(STORE, JSON.stringify(next)) } catch { /* ignore */ }
  return next
}

export function clearBossRecords() {
  try { localStorage.removeItem(STORE) } catch { /* ignore */ }
}

export const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
