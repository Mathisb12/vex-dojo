import { useMemo } from 'react'
import { useLang } from '../i18n/LanguageContext'
import type { Lesson, Module } from '../exercises/types'
import { isLessonComplete, isModuleLocked, isLessonLocked } from '../exercises/locks'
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
  onOpenPlayground,
  onOpenCodex,
  onStartReview,
  dueCount,
  dueConcepts,
}: {
  modules: Module[]
  completedIds: Set<string>
  onSelectLesson: (lesson: Lesson, moduleId: string) => void
  onOpenPlayground: () => void
  onOpenCodex: () => void
  onStartReview: () => void
  dueCount: number
  dueConcepts: string[]
}) {
  const { t } = useLang()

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
        sections.push({ id: mod.id, title: mod.title, rows })
      })
    }
    return { sections, doneAll, totalAll, current: (started ?? available) as Row | null }
  }, [modules, completedIds])

  const pct = totalAll ? (doneAll / totalAll) * 100 : 0

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-6 sm:px-14 pt-12 pb-20 max-w-[920px]">

        {/* The one number allowed to be big */}
        <div className="text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 mb-3">{t('home.progress')}</div>
        <div className="flex items-baseline gap-3 mb-4">
          <span className="text-[64px] font-extrabold tracking-[-0.045em] leading-[0.9]">{doneAll}</span>
          <span className="text-2xl font-semibold text-vex-muted-2 tracking-[-0.02em]">/ {totalAll} {t('home.exercises')}</span>
        </div>
        <div className="h-[3px] rounded-sm bg-vex-orange-dim max-w-[440px] mb-12">
          <div className="h-full rounded-sm bg-vex-text transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>

        {/* The lesson to pick up: title and what it is about, on one line */}
        {current ? (
          <div className="bg-vex-surface rounded px-6 py-6 mb-2">
            <div className="text-[12px] font-bold tracking-[0.14em] text-vex-orange mb-3">
              {current.state === 'started' ? t('home.current') : t('home.next')}
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex-[999_1_320px] min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                  <span className="text-[28px] font-extrabold tracking-[-0.02em] leading-[1.1] uppercase">{current.lesson.title}</span>
                  <span className="text-[15px] text-vex-muted">{current.lesson.description}</span>
                </div>
                <div className="flex items-center gap-3 mt-4">
                  <div className="w-40 h-[3px] rounded-sm bg-vex-border">
                    <div className="h-full rounded-sm bg-vex-text" style={{ width: `${(current.done / current.total) * 100}%` }} />
                  </div>
                  <span className="font-mono text-[13px] text-vex-muted">{current.done} / {current.total}</span>
                </div>
              </div>
              <button
                onClick={() => onSelectLesson(current.lesson, current.moduleId)}
                className="inline-flex items-center gap-2.5 min-h-[46px] px-[22px] rounded bg-vex-text text-vex-bg text-[14px] font-extrabold tracking-[0.08em] hover:opacity-90 active:translate-y-px transition-[opacity,transform]"
              >
                {current.state === 'started' ? t('home.resume') : t('home.start')}
                <Chevron />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-vex-surface rounded px-6 py-5 mb-2 text-[15px] text-vex-muted">{t('home.allDone')}</div>
        )}

        {dueCount > 0 ? (
          <button
            onClick={onStartReview}
            className="w-full flex flex-wrap items-center gap-x-3.5 gap-y-2 px-6 py-4 rounded bg-vex-surface hover:bg-vex-panel-2 transition-colors text-left mb-14"
          >
            <span className="w-2 h-2 rounded-full bg-[#E5303F] flex-shrink-0" />
            <span className="text-[15px] font-bold">
              {dueCount} {dueCount === 1 ? t('review.dueOne') : t('review.due')}
            </span>
            {dueConcepts.length > 0 && (
              <span className="text-sm text-vex-muted-2">{dueConcepts.slice(0, 3).join(' · ')}</span>
            )}
            <span className="flex-grow" />
            <Chevron className="text-vex-muted-2" />
          </button>
        ) : (
          <div className="mb-14" />
        )}

        {sections.map(sec => (
          <section key={sec.id} className="mb-12">
            <h2 className="text-xl font-extrabold tracking-[0.06em] leading-tight uppercase mb-3">{sec.title}</h2>
            <div className="flex flex-col gap-0.5 -mx-3">
              {sec.rows.map(row => {
                const locked = row.state === 'locked'
                const live = row.state === 'started'
                const inner = (
                  <>
                    <span
                      className={`w-10 h-10 rounded flex items-center justify-center flex-shrink-0 ${
                        locked ? 'bg-vex-panel text-vex-muted-2' : live ? 'bg-[#240A0C] text-vex-text' : 'bg-[#1C0809] text-vex-text'
                      }`}
                    >
                      <LessonGlyph lessonId={row.lesson.id} icon={row.lesson.icon} dim={locked} />
                    </span>
                    <span className={`flex-1 min-w-0 text-base ${live ? 'font-bold' : 'font-semibold'} ${locked ? 'text-vex-muted-2 !font-medium' : ''}`}>
                      {row.lesson.title}
                    </span>
                    {locked ? (
                      <span className="text-vex-muted-4"><Lock /></span>
                    ) : (
                      <span className={`font-mono text-sm ${live ? 'text-vex-text' : 'text-vex-muted-2'}`}>
                        {row.done} / {row.total}
                      </span>
                    )}
                  </>
                )
                return locked ? (
                  <div key={row.lesson.id} className="flex items-center gap-4 p-3">{inner}</div>
                ) : (
                  <button
                    key={row.lesson.id}
                    onClick={() => onSelectLesson(row.lesson, row.moduleId)}
                    className={`flex items-center gap-4 p-3 rounded text-left transition-colors hover:bg-vex-panel-2 ${live ? 'bg-vex-surface' : ''}`}
                  >
                    {inner}
                  </button>
                )
              })}
            </div>
          </section>
        ))}

        {/* The two doors that are never locked */}
        <h2 className="text-xl font-extrabold tracking-[0.06em] leading-tight mb-3">{t('explore.title').toUpperCase()}</h2>
        <div className="flex flex-col gap-0.5 -mx-3">
          {[
            { key: 'codex', onClick: onOpenCodex, name: t('rail.codex'), note: `${CODEX.length} ${t('home.codexShort')}`, glyph: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2.5z" /><path d="M8 7h7" /></svg>
            ) },
            { key: 'playground', onClick: onOpenPlayground, name: t('rail.playground'), note: `${RECIPES.length} ${t('home.playgroundShort')}`, glyph: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 3v6l-5 9a3 3 0 0 0 2.6 4.5h10.8A3 3 0 0 0 20 18l-5-9V3" /><path d="M8 3h8" /></svg>
            ) },
          ].map(d => (
            <button key={d.key} onClick={d.onClick} className="flex items-center gap-4 p-3 rounded text-left hover:bg-vex-panel-2 transition-colors">
              <span className="w-10 h-10 rounded bg-[#1C0809] flex items-center justify-center flex-shrink-0">{d.glyph}</span>
              <span className="flex-1 min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-base font-semibold">{d.name}</span>
                <span className="text-sm text-vex-muted-2">{d.note}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
