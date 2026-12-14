// One boss: a single wrangle that needs what its part of the course taught,
// with no hint and no solution to peek at. The lesson's own code step runs it.
import { useEffect, useMemo, useState } from 'react'
import { CodeQuestion } from '../components/CodeQuestion'
import { useLang } from '../i18n/LanguageContext'
import { bossExercise, type Boss } from './bosses'
import { formatTime, loadBossRecords, saveBossWin } from './records'

type Won = { time: number; clean: boolean; newBest: boolean; best: number }

export function BossPlayer({ boss, backLabel, continueLabel, onBack }: {
  boss: Boss
  backLabel: string
  continueLabel: string
  onBack: () => void
}) {
  const { t, lang } = useLang()
  const exercise = useMemo(() => bossExercise(boss, lang), [boss, lang])
  const [start, setStart] = useState(() => Date.now())
  const [now, setNow] = useState(start)
  const [won, setWon] = useState<Won | null>(null)

  useEffect(() => {
    if (won) return
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [won])

  const handleWin = (clean: boolean) => {
    const time = Math.round((Date.now() - start) / 1000)
    const prev = loadBossRecords()[boss.id]
    const best = saveBossWin(boss.id, time, clean)[boss.id].best
    setWon({ time, clean, best, newBest: !prev || time < prev.best })
  }

  const replay = () => { const s = Date.now(); setStart(s); setNow(s); setWon(null) }

  const kicker = boss.final ? t('boss.final') : t('boss.label')

  if (won) {
    const cell = 'bg-vex-surface px-6 py-5'
    const label = 'text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 mb-2 uppercase'
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[880px] px-6 sm:px-10 py-16 sm:py-24">
          <div className="text-[13px] font-bold tracking-[0.14em] text-vex-orange mb-5 uppercase">{kicker} · {t('boss.beaten')}</div>
          <h1 className="text-[44px] sm:text-[76px] font-extrabold tracking-[-0.045em] leading-[0.95] uppercase mb-8">{boss.title[lang]}</h1>
          <div className="grid sm:grid-cols-3 gap-px bg-vex-border-soft rounded overflow-hidden mb-10">
            <div className={cell}>
              <div className={label}>{t('boss.time')}</div>
              <div className="font-mono text-[28px]">{formatTime(won.time)}</div>
            </div>
            <div className={cell}>
              <div className={label}>{t('boss.best')}</div>
              <div className="font-mono text-[28px]">{formatTime(won.best)}</div>
              {won.newBest && <div className="text-[13px] text-vex-green mt-1">{t('boss.newBest')}</div>}
            </div>
            <div className={`${cell} flex items-center text-[16px] text-vex-text-secondary`}>
              {won.clean ? t('boss.clean') : t('boss.notClean')}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-3 min-h-[54px] px-8 rounded bg-vex-text text-vex-bg text-[15px] font-extrabold tracking-[0.08em] uppercase hover:opacity-90 active:translate-y-px transition-[opacity,transform]"
            >
              {continueLabel} <span aria-hidden="true">›</span>
            </button>
            <button
              onClick={replay}
              className="inline-flex items-center min-h-[54px] px-6 rounded border border-vex-border text-[14px] font-bold tracking-[0.08em] uppercase text-vex-text-secondary hover:text-vex-text"
            >
              {t('boss.replay')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-6 px-5 sm:px-8 py-4 flex-shrink-0">
        <button onClick={onBack} className="tap-target text-vex-muted hover:text-vex-text transition-colors text-[15px] font-medium flex-shrink-0">
          {backLabel}
        </button>
        <span className="flex-1 min-w-0 text-center truncate text-[13px] font-bold tracking-[0.1em] uppercase">
          <span className="text-vex-orange">{kicker}</span> · {boss.title[lang]}
        </span>
        <span className="font-mono text-sm text-vex-muted tabular-nums flex-shrink-0">{formatTime((now - start) / 1000)}</span>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
        <CodeQuestion key={boss.id} exercise={exercise} icon="◆" noSolution onComplete={(_xp, clean) => handleWin(clean)} />
      </div>
    </div>
  )
}
