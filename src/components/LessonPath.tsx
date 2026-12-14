import { Fragment, useMemo } from 'react'
import { useLang } from '../i18n/LanguageContext'
import type { Lesson, Module } from '../exercises/types'
import { isBossOpen, isLessonComplete, isModuleLocked, isLessonLocked } from '../exercises/locks'
import { BOSSES, type Boss } from '../challenge/bosses'
import { formatTime, loadBossRecords, type BossRecord } from '../challenge/records'
import { CODEX } from '../codex/entries'
import { RECIPES } from '../playground/recipes'
import { LessonGlyph } from './LessonGlyph'

type RowState = 'locked' | 'done' | 'started' | 'available'

interface Row {
  lesson: Lesson
  moduleId: string
  done: number
  total: number
  state: RowState
}

interface Section {
  id: string
  title: string
  rows: Row[]
  done: number
}

const Chevron = ({ className = '' }: { className?: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="m9 18 6-6-6-6" />
  </svg>
)

const Lock = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
  </svg>
)

const BossGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 21.5 12 12 21.5 2.5 12z" fill="currentColor" /></svg>
)

/** A boss in the path: same line as a lesson, but optional, so it shows a time instead of a count. */
function BossRow({ boss, open, record, onSelect }: { boss: Boss; open: boolean; record?: BossRecord; onSelect: (b: Boss) => void }) {
  const { t, lang } = useLang()
  const inner = (
    <>
      <span className={`w-12 h-12 rounded flex items-center justify-center flex-shrink-0 ${open ? 'bg-[#2A2627] text-vex-orange' : 'bg-vex-panel text-vex-muted-4'}`}>
        <BossGlyph />
      </span>
      <span className="flex-1 min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span className={`text-[17px] 2xl:text-[18px] ${open ? 'font-semibold' : 'font-medium text-vex-muted-2'}`}>{boss.title[lang]}</span>
        <span className="text-[14px] text-vex-muted-2">{boss.final ? t('boss.final') : t('boss.label')} · {t('boss.optional')}</span>
      </span>
      {!open ? <span className="text-vex-muted-4"><Lock /></span>
        : record ? <span className="text-[15px] text-vex-green whitespace-nowrap">{t('boss.beaten')} · <span className="font-mono">{formatTime(record.best)}</span></span>
        : <Chevron className="text-vex-muted-2" />}
    </>
  )
  return open ? (
    <button onClick={() => onSelect(boss)} className="flex items-center gap-5 px-4 py-3.5 rounded text-left transition-colors hover:bg-vex-panel-2">{inner}</button>
  ) : (
    <div className="flex items-center gap-5 px-4 py-3.5">{inner}</div>
  )
}

/**
 * Home. One number is allowed to be big, and it is your progress. Under it,
 * the one lesson to pick up, then every lesson as a line — glyph, name,
 * count — because a line can be read at a glance and a grid of fake
 * thumbnails could not.
 */
export function LessonPath({
  modules,
  completedIds,
  onSelectLesson,
  onSelectBoss,
  onOpenPlayground,
  onOpenCodex,
  onStartReview,
  dueCount,
  dueConcepts,
}: {
  modules: Module[]
  completedIds: Set<string>
  onSelectLesson: (lesson: Lesson, moduleId: string) => void
  onSelectBoss: (boss: Boss) => void
  onOpenPlayground: () => void
  onOpenCodex: () => void
  onStartReview: () => void
  dueCount: number
  dueConcepts: string[]
}) {
  const { t, lang } = useLang()
  const bossRecords = loadBossRecords()
  const openBosses = useMemo(() => new Set(BOSSES.filter(b => isBossOpen(modules, b, completedIds)).map(b => b.id)), [modules, completedIds])
  // The furthest boss reached and not beaten yet: the only one worth pointing at.
  const nextBoss = [...BOSSES].reverse().find(b => openBosses.has(b.id) && !bossRecords[b.id])

  const { sections, doneAll, totalAll, current } = useMemo(() => {
    const sections: Section[] = []
    let doneAll = 0
    let totalAll = 0
    let started: Row | null = null
    let available: Row | null = null

    for (const tier of [1, 2] as const) {
      const tierModules = modules.filter(m => m.tier === tier)
      tierModules.forEach((mod, modIdx) => {
        const moduleLocked = isModuleLocked(tierModules, modIdx, completedIds)
        const rows: Row[] = mod.lessons.map((lesson, lessonIdx) => {
          const locked = moduleLocked || isLessonLocked(mod, lessonIdx, completedIds)
          const done = lesson.exercises.filter(e => completedIds.has(e.id)).length
          const total = lesson.exercises.length
          doneAll += done
          totalAll += total
          const state: RowState = locked
            ? 'locked'
            : isLessonComplete(lesson, completedIds) ? 'done'
            : done > 0 ? 'started' : 'available'
          const row = { lesson, moduleId: mod.id, done, total, state }
          if (state === 'started' && !started) started = row
          if (state === 'available' && !available) available = row
          return row
        })
        sections.push({ id: mod.id, title: mod.title, rows, done: rows.reduce((n, r) => n + r.done, 0) })
      })
    }
    return { sections, doneAll, totalAll, current: (started ?? available) as Row | null }
  }, [modules, completedIds])

  const pct = totalAll ? (doneAll / totalAll) * 100 : 0
  // Chapters after the one in progress are shown, but out of focus: you see
  // what is coming without it competing with what to do now.
  const currentIdx = current ? sections.findIndex(sec => sec.id === current.moduleId) : sections.length
  const isAhead = (i: number) => i > currentIdx && sections[i].done === 0

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[1040px] px-6 sm:px-12 pt-14 sm:pt-20 pb-28">

        {/* The one number allowed to be big */}
        <div className="text-[13px] font-bold tracking-[0.14em] text-vex-muted-2 mb-4">{t('home.progress')}</div>
        <div className="flex items-baseline gap-4 mb-5">
          <span className="text-[72px] 2xl:text-[88px] font-extrabold tracking-[-0.045em] leading-[0.9]">{doneAll}</span>
          <span className="text-[26px] 2xl:text-[30px] font-semibold text-vex-muted-2 tracking-[-0.02em]">/ {totalAll} {t('home.exercises')}</span>
        </div>
        <div className="h-1 rounded-sm bg-vex-orange-dim max-w-[520px] mb-16">
          <div className="h-full rounded-sm bg-vex-text transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>

        {/* The lesson to pick up: title and what it is about, on one line */}
        {current ? (
          <div className="bg-vex-surface rounded px-7 sm:px-9 py-8 sm:py-9 mb-3">
            <div className="text-[13px] font-bold tracking-[0.14em] text-vex-orange mb-4">
              {current.state === 'started' ? t('home.current') : t('home.next')}
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex-[999_1_340px] min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
                  <span className="text-[32px] 2xl:text-[38px] font-extrabold tracking-[-0.02em] leading-[1.1] uppercase">{current.lesson.title}</span>
                  <span className="text-[17px] text-vex-muted">{current.lesson.description}</span>
                </div>
                <div className="flex items-center gap-4 mt-6">
                  <div className="w-52 h-1 rounded-sm bg-vex-border">
                    <div className="h-full rounded-sm bg-vex-text" style={{ width: `${(current.done / current.total) * 100}%` }} />
                  </div>
                  <span className="font-mono text-[14px] text-vex-muted whitespace-nowrap">{current.done} / {current.total}</span>
                </div>
              </div>
              <button
                onClick={() => onSelectLesson(current.lesson, current.moduleId)}
                className="inline-flex items-center gap-3 min-h-[54px] px-8 rounded bg-vex-text text-vex-bg text-[15px] font-extrabold tracking-[0.08em] hover:opacity-90 active:translate-y-px transition-[opacity,transform]"
              >
                {current.state === 'started' ? t('home.resume') : t('home.start')}
                <Chevron />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-vex-surface rounded px-8 py-6 mb-3 text-[16px] text-vex-muted">{t('home.allDone')}</div>
        )}

        {nextBoss && (
          <button
            onClick={() => onSelectBoss(nextBoss)}
            className="w-full flex flex-wrap items-center gap-x-4 gap-y-2 px-7 sm:px-9 py-5 rounded bg-vex-surface hover:bg-vex-panel-2 transition-colors text-left mb-3"
          >
            <span className="text-vex-orange -ml-1"><BossGlyph /></span>
            <span className="text-[17px] font-bold">{nextBoss.title[lang]}</span>
            <span className="text-[15px] text-vex-muted-2">{t('boss.open')} · {t('boss.optional')}</span>
            <span className="flex-grow" />
            <Chevron className="text-vex-muted-2" />
          </button>
        )}

        {dueCount > 0 ? (
          <button
            onClick={onStartReview}
            className="w-full flex flex-wrap items-center gap-x-4 gap-y-2 px-7 sm:px-9 py-5 rounded bg-vex-surface hover:bg-vex-panel-2 transition-colors text-left mb-20"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#E5303F] flex-shrink-0" />
            <span className="text-[17px] font-bold">
              {dueCount} {dueCount === 1 ? t('review.dueOne') : t('review.due')}
            </span>
            {dueConcepts.length > 0 && (
              <span className="text-[15px] text-vex-muted-2">{dueConcepts.slice(0, 3).join(' · ')}</span>
            )}
            <span className="flex-grow" />
            <Chevron className="text-vex-muted-2" />
          </button>
        ) : (
          <div className="mb-20" />
        )}

        {sections.map((sec, secIdx) => {
          const ahead = isAhead(secIdx)
          return (
            <section key={sec.id} className="mb-16">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-5">
                <h2 className={`text-[22px] 2xl:text-[26px] font-extrabold tracking-[0.06em] leading-tight uppercase ${ahead ? 'text-vex-muted' : ''}`}>{sec.title}</h2>
                {ahead && <span className="text-[14px] text-vex-muted-2">{t('home.later')}</span>}
              </div>
              <div
                className={`flex flex-col gap-1.5 -mx-4 ${ahead ? 'blur-[3px] opacity-50 select-none pointer-events-none' : ''}`}
                aria-hidden={ahead || undefined}
              >
                {sec.rows.map((row, rowIdx) => {
                  const locked = ahead || row.state === 'locked'
                  const live = row.state === 'started'
                  const inner = (
                    <>
                      <span
                        className={`w-12 h-12 rounded flex items-center justify-center flex-shrink-0 ${
                          locked ? 'bg-vex-panel text-vex-muted-2' : live ? 'bg-[#332E2F] text-vex-text' : 'bg-[#2A2627] text-vex-text'
                        }`}
                      >
                        <LessonGlyph lessonId={row.lesson.id} icon={row.lesson.icon} dim={locked} />
                      </span>
                      <span className={`flex-1 min-w-0 text-[17px] 2xl:text-[18px] ${live ? 'font-bold' : 'font-semibold'} ${locked ? 'text-vex-muted-2 !font-medium' : ''}`}>
                        {row.lesson.title}
                      </span>
                      {locked ? (
                        <span className="text-vex-muted-4"><Lock /></span>
                      ) : (
                        <span className={`font-mono text-[15px] whitespace-nowrap ${live ? 'text-vex-text' : 'text-vex-muted-2'}`}>
                          {row.done} / {row.total}
                        </span>
                      )}
                    </>
                  )
                  const isLast = rowIdx === sec.rows.length - 1
                  const bosses = BOSSES.filter(b => b.moduleId === sec.id && (b.afterLesson ? b.afterLesson === row.lesson.id : isLast))
                  const line = locked ? (
                    <div className="flex items-center gap-5 px-4 py-3.5">{inner}</div>
                  ) : (
                    <button
                      onClick={() => onSelectLesson(row.lesson, row.moduleId)}
                      className={`flex items-center gap-5 px-4 py-3.5 rounded text-left transition-colors hover:bg-vex-panel-2 ${live ? 'bg-vex-surface' : ''}`}
                    >
                      {inner}
                    </button>
                  )
                  return (
                    <Fragment key={row.lesson.id}>
                      {line}
                      {bosses.map(b => (
                        <BossRow key={b.id} boss={b} open={!ahead && openBosses.has(b.id)} record={bossRecords[b.id]} onSelect={onSelectBoss} />
                      ))}
                    </Fragment>
                  )
                })}
              </div>
            </section>
          )
        })}

        {/* The two doors that are never locked */}
        <h2 className="text-[22px] 2xl:text-[26px] font-extrabold tracking-[0.06em] leading-tight mb-5">{t('explore.title').toUpperCase()}</h2>
        <div className="flex flex-col gap-1.5 -mx-4">
          {[
            { key: 'codex', onClick: onOpenCodex, name: t('rail.codex'), note: `${CODEX.length} ${t('home.codexShort')}`, glyph: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2.5z" /><path d="M8 7h7" /></svg>
            ) },
            { key: 'playground', onClick: onOpenPlayground, name: t('rail.playground'), note: `${RECIPES.length} ${t('home.playgroundShort')}`, glyph: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 3v6l-5 9a3 3 0 0 0 2.6 4.5h10.8A3 3 0 0 0 20 18l-5-9V3" /><path d="M8 3h8" /></svg>
            ) },
          ].map(d => (
            <button key={d.key} onClick={d.onClick} className="flex items-center gap-5 px-4 py-3.5 rounded text-left hover:bg-vex-panel-2 transition-colors">
              <span className="w-12 h-12 rounded bg-[#2A2627] flex items-center justify-center flex-shrink-0">{d.glyph}</span>
              <span className="flex-1 min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[17px] 2xl:text-[18px] font-semibold">{d.name}</span>
                <span className="text-[15px] text-vex-muted-2">{d.note}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
