import { useMemo } from 'react'
import { useLang } from '../i18n/LanguageContext'
import type { Lesson, Module } from '../exercises/types'
import { getAllExercises } from '../exercises/curriculum'
import { isLessonComplete, isModuleLocked, isLessonLocked } from '../exercises/locks'
import { LessonTile, type TileState } from './LessonTile'
import { Icon } from './Icon'

interface TileData {
  key: string
  icon: string
  title: string
  done: number
  total: number
  xp: number
  state: TileState
  seed: number
  onStart: () => void
}

interface ModuleBlock {
  id: string
  icon: string
  title: string
  done: number
  total: number
  locked: boolean
  tiles: TileData[]
}

interface ChapterBlock {
  tier: 1 | 2
  done: number
  total: number
  modules: ModuleBlock[]
}

/**
 * The path, as grids of tiles rather than one long timeline. Each lesson shows
 * what it produces before you open it, which a row of titles cannot do, and
 * the chapter is the only heading big enough to be a landmark.
 */
export function LessonPath({
  modules,
  completedIds,
  onSelectLesson,
  onOpenPlayground,
  onOpenCodex,
  onStartReview,
  dueCount,
}: {
  modules: Module[]
  completedIds: Set<string>
  onSelectLesson: (lesson: Lesson, moduleId: string) => void
  onOpenPlayground: () => void
  onOpenCodex: () => void
  onStartReview: () => void
  dueCount: number
}) {
  const { t } = useLang()

  const donePct = useMemo(() => {
    const all = getAllExercises()
    if (all.length === 0) return 0
    return Math.round((all.filter(e => completedIds.has(e.id)).length / all.length) * 100)
  }, [completedIds])

  const chapters = useMemo<ChapterBlock[]>(() => {
    let seed = 0
    const out: ChapterBlock[] = []
    for (const tier of [1, 2] as const) {
      const tierModules = modules.filter(m => m.tier === tier)
      if (tierModules.length === 0) continue

      const blocks: ModuleBlock[] = tierModules.map((mod, modIdx) => {
        const moduleLocked = isModuleLocked(tierModules, modIdx, completedIds)
        const tiles = mod.lessons.map((lesson, lessonIdx) => {
          const locked = moduleLocked || isLessonLocked(mod, lessonIdx, completedIds)
          const done = lesson.exercises.filter(e => completedIds.has(e.id)).length
          const complete = isLessonComplete(lesson, completedIds)
          seed += 1
          return {
            key: lesson.id,
            icon: lesson.icon,
            title: lesson.title,
            done,
            total: lesson.exercises.length,
            xp: lesson.exercises.reduce((s, e) => s + e.xp, 0),
            state: (locked ? 'locked' : complete ? 'done' : 'current') as TileState,
            seed,
            onStart: () => onSelectLesson(lesson, mod.id),
          }
        })
        return {
          id: mod.id,
          icon: mod.icon,
          title: mod.title,
          done: tiles.reduce((s, x) => s + x.done, 0),
          total: tiles.reduce((s, x) => s + x.total, 0),
          locked: moduleLocked,
          tiles,
        }
      })

      out.push({
        tier,
        done: blocks.reduce((s, b) => s + b.done, 0),
        total: blocks.reduce((s, b) => s + b.total, 0),
        modules: blocks,
      })
    }
    return out
  }, [modules, completedIds, onSelectLesson])

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Review sits on one line. The dialog on arrival has already made the
          ask, so repeating it as a banner spends a third of the first screen
          saying the same thing twice. */}
      {dueCount > 0 && (
        <div className="flex flex-wrap items-center gap-3 px-5 sm:px-8 py-2.5 bg-[#1d1512] border-b border-vex-border">
          <Icon name="🔁" size={16} className="text-vex-orange-light flex-shrink-0" />
          <span className="text-sm text-vex-text">
            <strong className="font-semibold">{dueCount}</strong> {dueCount === 1 ? t('review.dueOne') : t('review.due')}
          </span>
          <div className="flex-grow" />
          <button
            onClick={onStartReview}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded bg-vex-orange text-black text-xs font-semibold tracking-[0.06em] uppercase hover:bg-vex-orange-dark transition-colors"
          >
            {t('review.start')}
          </button>
        </div>
      )}

      <div className="px-5 sm:px-8 py-6 pb-16 max-w-[1240px]">
        <div className="flex flex-wrap items-baseline gap-3 mb-6">
          <h1 className="text-xl font-semibold text-vex-text tracking-tight">{t('path.title')}</h1>
          <span className="text-sm text-vex-muted">{t('path.subtitle')}</span>
          <div className="flex-grow" />
          <span className="font-mono text-sm text-vex-text">{donePct}%</span>
          <span className="text-xs text-vex-muted">{t('path.completed')}</span>
        </div>

        {chapters.map(ch => (
          <section key={ch.tier} className="mb-10">
            <div className="flex flex-wrap items-baseline gap-3 mb-5 pb-2.5 border-b border-vex-border-soft">
              <h2 className="text-lg font-semibold text-vex-text tracking-tight">
                {t(ch.tier === 1 ? 'tier.1.full' : 'tier.2.full')}
              </h2>
              <span className="font-mono text-sm text-vex-muted">{ch.done} / {ch.total}</span>
              <div className="w-24 h-[3px] rounded bg-vex-border-soft self-center">
                <div
                  className="h-full rounded bg-vex-orange"
                  style={{ width: `${ch.total ? (ch.done / ch.total) * 100 : 0}%` }}
                />
              </div>
            </div>

            {ch.modules.map(mod => (
              <div key={mod.id} className="mb-7">
                <div className="flex flex-wrap items-center gap-2.5 mb-3">
                  <Icon name={mod.icon} size={15} className={mod.locked ? 'text-vex-muted-4' : 'text-vex-orange'} />
                  <h3 className={`text-sm font-semibold ${mod.locked ? 'text-vex-muted' : 'text-vex-text'}`}>
                    {mod.title}
                  </h3>
                  <span className="font-mono text-xs text-vex-muted">{mod.done} / {mod.total}</span>
                </div>
                {/* 4 across on a wide screen, 3 on a laptop, 2 on a tablet,
                    1 on a phone — the tile never drops below a readable size. */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {mod.tiles.map(tile => (
                    <LessonTile {...tile} key={tile.key} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}

        {/* The two doors that are never locked. */}
        <h2 className="text-lg font-semibold text-vex-text tracking-tight mb-1">{t('explore.title')}</h2>
        <p className="text-sm text-vex-muted mb-4">{t('explore.never')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={onOpenCodex}
            className="text-left rounded border border-vex-border-soft bg-vex-surface p-5 hover:border-vex-muted-4 hover:-translate-y-0.5 transition-[transform,border-color] duration-150"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <Icon name="📕" size={17} className="text-vex-orange-light" />
              <span className="text-[15px] font-semibold text-vex-text">{t('codex.ctaTitle')}</span>
            </div>
            <p className="text-[13px] leading-relaxed text-vex-muted">{t('codex.ctaBody')}</p>
          </button>
          <button
            onClick={onOpenPlayground}
            className="text-left rounded border border-vex-border-soft bg-vex-surface p-5 hover:border-vex-muted-4 hover:-translate-y-0.5 transition-[transform,border-color] duration-150"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <Icon name="🧪" size={17} className="text-vex-orange-light" />
              <span className="text-[15px] font-semibold text-vex-text">{t('playground.cta.title')}</span>
            </div>
            <p className="text-[13px] leading-relaxed text-vex-muted">{t('playground.cta.body')}</p>
          </button>
        </div>
      </div>
    </div>
  )
}
