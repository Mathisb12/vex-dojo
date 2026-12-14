// Every boss on one page with nothing locked, at #defi. The course links each
// boss from its own place in the path; this page is for trying them directly.
import { useMemo, useState } from 'react'
import { getLocalizedCurriculum } from '../exercises/curriculum'
import { useLang } from '../i18n/LanguageContext'
import { BossPlayer } from './BossPlayer'
import { BOSSES, type Boss } from './bosses'
import { formatTime, loadBossRecords } from './records'

const TXT = {
  en: {
    kicker: 'BOSSES', title: 'Prove it.', lead: 'One boss at the end of each section, one halfway through the two long ones, and a final challenge. Each is a single wrangle that proves you understood.',
    rules: 'No hints, no solution. Each requirement is checked on the geometry.',
    covers: 'Covers', todo: 'Not beaten yet', beaten: 'Beaten', firstTry: 'first try', back: '← Bosses', all: 'All bosses',
    after: 'after', end: 'end of section', final: 'FINAL CHALLENGE', whole: 'The whole course',
  },
  fr: {
    kicker: 'LES BOSS', title: 'Prouve-le.', lead: 'Un boss à la fin de chaque section, un au milieu des deux plus longues, et un défi final. Chacun est un seul wrangle qui prouve que tu as compris.',
    rules: 'Pas d’indice, pas de solution. Chaque exigence est vérifiée sur la géométrie.',
    covers: 'Couvre', todo: 'Pas encore vaincu', beaten: 'Vaincu', firstTry: 'du premier coup', back: '← Les boss', all: 'Tous les boss',
    after: 'après', end: 'fin de section', final: 'DÉFI FINAL', whole: 'Tout le parcours',
  },
}

export function FinalChallenge() {
  const { lang, toggleLang } = useLang()
  const T = TXT[lang]
  const modules = useMemo(() => getLocalizedCurriculum(lang), [lang])
  const [active, setActive] = useState<Boss | null>(null)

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

  if (active) {
    return (
      <div className="h-screen bg-vex-bg text-vex-text flex flex-col">
        <BossPlayer key={active.id} boss={active} backLabel={T.back} continueLabel={T.all} onBack={() => setActive(null)} />
      </div>
    )
  }

  const records = loadBossRecords()
  return (
    <div className="min-h-screen bg-vex-bg text-vex-text">
      <div className="flex justify-end px-6 sm:px-10 pt-6">
        <button onClick={toggleLang} className="font-mono text-[12px] uppercase tracking-[0.1em] text-vex-muted hover:text-vex-text px-2 py-1 border border-vex-border-soft rounded">
          {lang === 'fr' ? 'EN' : 'FR'}
        </button>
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
                <button onClick={() => setActive(b)} className={`w-full text-left bg-vex-surface hover:bg-[#252122] px-6 sm:px-8 py-6 flex items-center gap-6 transition-colors ${b.final ? 'border-l-2 border-vex-orange py-8' : ''}`}>
                  <span className="font-mono text-[14px] text-vex-muted-2 w-6 flex-shrink-0">{b.final ? '◆' : String(i + 1).padStart(2, '0')}</span>
                  <span className="flex-1 min-w-0">
                    <span className={`block text-[12px] font-bold tracking-[0.14em] mb-1.5 ${b.final ? 'text-vex-orange' : 'text-vex-muted-2'}`}>{placeOf(b)}</span>
                    <span className="block text-[22px] font-extrabold tracking-[-0.01em] uppercase leading-tight">{b.title[lang]}</span>
                    <span className="block text-[14px] text-vex-muted mt-1.5">{T.covers} : {coversOf(b)}</span>
                  </span>
                  <span className={`text-[13px] text-right flex-shrink-0 ${rec ? 'text-vex-green' : 'text-vex-muted-2'}`}>
                    {rec ? <>{T.beaten} · <span className="font-mono">{formatTime(rec.best)}</span>{rec.clean && <span className="block text-vex-muted">{T.firstTry}</span>}</> : T.todo}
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
