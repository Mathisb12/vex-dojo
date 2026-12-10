// PROTOTYPE — one boss per section, reachable only at #defi (nothing links to it).
// Each boss is a single wrangle that needs everything its section taught,
// with no hint and no solution to peek at. The lesson's own code step runs it.
import { useEffect, useMemo, useState } from 'react'
import { CodeQuestion } from '../components/CodeQuestion'
import { getLocalizedCurriculum } from '../exercises/curriculum'
import { useLang } from '../i18n/LanguageContext'
import { BOSSES, bossExercise, type Boss } from './bosses'

const STORE = 'vex-dojo-bosses'
type Record_ = { best: number; clean: boolean }
type Phase = { kind: 'list' } | { kind: 'boss'; idx: number; start: number } | { kind: 'won'; idx: number; time: number; clean: boolean; best: boolean }

const TXT = {
  en: {
    kicker: 'BOSSES', title: 'Prove it.', lead: 'One boss at the end of each section, one halfway through the two long ones, and a final challenge. Each is a single wrangle that proves you understood.',
    rules: 'No hints, no solution. Each requirement is checked on the geometry.',
    covers: 'Covers', todo: 'Not beaten yet', beaten: 'Beaten', firstTry: 'first try', sections: 'Sections', boss: 'BOSS',
    won: 'BOSS BEATEN', time: 'Time', bestTime: 'Best', newBest: 'New best time', next: 'NEXT BOSS', all: 'ALL SECTIONS',
    note: 'Prototype: not linked from the course yet.', cleanYes: 'First try', cleanNo: 'After a few tries',
    after: 'after', end: 'end of section', final: 'FINAL CHALLENGE', whole: 'The whole course',
  },
  fr: {
    kicker: 'LES BOSS', title: 'Prouve-le.', lead: 'Un boss à la fin de chaque section, un au milieu des deux plus longues, et un défi final. Chacun est un seul wrangle qui prouve que tu as compris.',
    rules: 'Pas d’indice, pas de solution. Chaque exigence est vérifiée sur la géométrie.',
    covers: 'Couvre', todo: 'Pas encore vaincu', beaten: 'Vaincu', firstTry: 'du premier coup', sections: 'Sections', boss: 'BOSS',
    won: 'BOSS VAINCU', time: 'Temps', bestTime: 'Record', newBest: 'Nouveau record', next: 'BOSS SUIVANT', all: 'TOUTES LES SECTIONS',
    note: 'Prototype : pas encore relié au parcours.', cleanYes: 'Du premier coup', cleanNo: 'Après quelques essais',
    after: 'après', end: 'fin de section', final: 'DÉFI FINAL', whole: 'Tout le parcours',
  },
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const load = (): Record<string, Record_> => { try { return JSON.parse(localStorage.getItem(STORE) ?? '{}') } catch { return {} } }

export function FinalChallenge() {
  const { lang, toggleLang } = useLang()
  const T = TXT[lang]
  const modules = useMemo(() => getLocalizedCurriculum(lang), [lang])
  const [phase, setPhase] = useState<Phase>({ kind: 'list' })
  const [records, setRecords] = useState(load)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (phase.kind !== 'boss') return
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [phase.kind])

  const sectionOf = (b: Boss) => modules.find(m => m.id === b.moduleId)
  /** Where the boss sits: "BASICS · AFTER VECTORS", "BASICS · END OF SECTION", "FINAL CHALLENGE". */
  const placeOf = (b: Boss) => {
    if (b.final) return T.final
    const sec = sectionOf(b)
    const after = b.afterLesson && sec?.lessons.find(l => l.id === b.afterLesson)
    return `${sec?.title ?? ''} · ${after ? `${T.after} « ${after.title} »` : T.end}`.toUpperCase()
  }
  /** The lessons a boss draws on: its section up to where it sits. */
  const coversOf = (b: Boss) => {
    if (b.final) return T.whole
    const lessons = sectionOf(b)?.lessons ?? []
    const stop = b.afterLesson ? lessons.findIndex(l => l.id === b.afterLesson) + 1 : lessons.length
    return lessons.slice(0, stop).map(l => l.title).join(' · ')
  }
  const open = (idx: number) => { setNow(Date.now()); setPhase({ kind: 'boss', idx, start: Date.now() }) }

  function win(idx: number, start: number, clean: boolean) {
    const time = Math.round((Date.now() - start) / 1000)
    const id = BOSSES[idx].id
    const prev = records[id]
    const best = !prev || time < prev.best
    const next = { ...records, [id]: { best: best ? time : prev.best, clean: clean || !!prev?.clean } }
    localStorage.setItem(STORE, JSON.stringify(next))
    setRecords(next)
    setPhase({ kind: 'won', idx, time, clean, best })
  }

  const langSwitch = (
    <button onClick={toggleLang} className="font-mono text-[12px] uppercase tracking-[0.1em] text-vex-muted hover:text-vex-text px-2 py-1 border border-vex-border-soft rounded">
      {lang === 'fr' ? 'EN' : 'FR'}
    </button>
  )
  const primary = 'inline-flex items-center gap-3 min-h-[54px] px-8 rounded bg-vex-text text-vex-bg text-[15px] font-extrabold tracking-[0.08em] hover:opacity-90 active:translate-y-px transition-[opacity,transform]'
  const ghost = 'inline-flex items-center min-h-[54px] px-6 rounded border border-vex-border text-[14px] font-bold tracking-[0.08em] text-vex-text-secondary hover:text-vex-text'

  if (phase.kind === 'boss') {
    const boss = BOSSES[phase.idx]
    const ex = bossExercise(boss, lang)
    return (
      <div className="h-screen bg-vex-bg text-vex-text flex flex-col">
        <div className="flex items-center gap-5 px-5 sm:px-8 h-14 flex-shrink-0 border-b border-vex-border-faint">
          <button onClick={() => setPhase({ kind: 'list' })} className="text-[14px] text-vex-muted hover:text-vex-text">← {T.sections}</button>
          <span className="text-[12px] font-bold tracking-[0.14em] text-vex-orange truncate">
            {boss.final ? T.final : `${T.boss} · ${placeOf(boss)}`}
          </span>
          <span className="ml-auto font-mono text-[18px] tabular-nums">{fmt((now - phase.start) / 1000)}</span>
          {langSwitch}
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
          <CodeQuestion key={`${boss.id}-${lang}`} exercise={ex} icon="◆" noSolution onComplete={(_xp, clean) => win(phase.idx, phase.start, clean)} />
        </div>
      </div>
    )
  }

  if (phase.kind === 'won') {
    const boss = BOSSES[phase.idx]
    const hasNext = phase.idx + 1 < BOSSES.length
    return (
      <div className="min-h-screen bg-vex-bg text-vex-text">
        <div className="mx-auto w-full max-w-[880px] px-6 sm:px-10 py-16 sm:py-24">
          <div className="text-[13px] font-bold tracking-[0.14em] text-vex-orange mb-5">{T.won} · {placeOf(boss)}</div>
          <h1 className="text-[56px] sm:text-[76px] font-extrabold tracking-[-0.045em] leading-[0.95] uppercase mb-8">{boss.title[lang]}</h1>
          <div className="grid sm:grid-cols-3 gap-px bg-vex-border-soft rounded overflow-hidden mb-10">
            <div className="bg-vex-surface px-6 py-5"><div className="text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 mb-2">{T.time.toUpperCase()}</div><div className="font-mono text-[28px]">{fmt(phase.time)}</div></div>
            <div className="bg-vex-surface px-6 py-5"><div className="text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 mb-2">{T.bestTime.toUpperCase()}</div><div className="font-mono text-[28px]">{fmt(records[boss.id]?.best ?? phase.time)}</div>{phase.best && <div className="text-[13px] text-vex-green mt-1">{T.newBest}</div>}</div>
            <div className="bg-vex-surface px-6 py-5 flex items-center text-[16px] text-vex-text-secondary">{phase.clean ? T.cleanYes : T.cleanNo}</div>
          </div>
          <div className="flex flex-wrap gap-3">
            {hasNext && <button onClick={() => open(phase.idx + 1)} className={primary}>{T.next} <span aria-hidden="true">›</span></button>}
            <button onClick={() => setPhase({ kind: 'list' })} className={hasNext ? ghost : primary}>{T.all}</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-vex-bg text-vex-text">
      <div className="flex justify-between items-center px-6 sm:px-10 pt-6">
        <span className="text-[12px] font-mono text-vex-muted-2">{T.note}</span>
        {langSwitch}
      </div>
      <main className="mx-auto w-full max-w-[960px] px-6 sm:px-10 py-14 sm:py-20">
        <div className="text-[13px] font-bold tracking-[0.14em] text-vex-orange mb-5">{T.kicker}</div>
        <h1 className="text-[64px] sm:text-[88px] font-extrabold tracking-[-0.045em] leading-[0.9] uppercase mb-6">{T.title}</h1>
        <p className="text-[19px] text-vex-muted max-w-[600px] mb-2">{T.lead}</p>
        <p className="text-[15px] text-vex-muted-2 max-w-[600px] mb-12">{T.rules}</p>
        <ol className="flex flex-col gap-px bg-vex-border-soft rounded overflow-hidden">
          {BOSSES.map((b, i) => {
            const rec = records[b.id]
            return (
              <li key={b.id} className={b.final ? 'bg-vex-bg pt-3' : ''}>
                <button onClick={() => open(i)} className={`w-full text-left bg-vex-surface hover:bg-[#252122] px-6 sm:px-8 py-6 flex items-center gap-6 transition-colors ${b.final ? 'border-l-2 border-vex-orange py-8' : ''}`}>
                  <span className="font-mono text-[14px] text-vex-muted-2 w-6 flex-shrink-0">{b.final ? '◆' : String(i + 1).padStart(2, '0')}</span>
                  <span className="flex-1 min-w-0">
                    <span className={`block text-[12px] font-bold tracking-[0.14em] mb-1.5 ${b.final ? 'text-vex-orange' : 'text-vex-muted-2'}`}>{placeOf(b)}</span>
                    <span className="block text-[22px] font-extrabold tracking-[-0.01em] uppercase leading-tight">{b.title[lang]}</span>
                    <span className="block text-[14px] text-vex-muted mt-1.5">{T.covers} : {coversOf(b)}</span>
                  </span>
                  <span className={`text-[13px] text-right flex-shrink-0 ${rec ? 'text-vex-green' : 'text-vex-muted-2'}`}>
                    {rec ? <>{T.beaten} · <span className="font-mono">{fmt(rec.best)}</span>{rec.clean && <span className="block text-vex-muted">{T.firstTry}</span>}</> : T.todo}
                  </span>
                  <span aria-hidden="true" className="text-vex-muted text-[20px]">›</span>
                </button>
              </li>
            )
          })}
        </ol>
      </main>
    </div>
  )
}
