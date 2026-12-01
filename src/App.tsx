import { useState, useMemo } from 'react'
import { MCQQuestion } from './components/MCQQuestion'
import { FillBlankQuestion } from './components/FillBlankQuestion'
import { CodeQuestion } from './components/CodeQuestion'
import { LearnCardView } from './components/LearnCardView'
import { LessonPath } from './components/LessonPath'
import { KIND_BADGE_STYLE } from './components/KindBadge'
import { GrainOverlay } from './components/GrainOverlay'
import { FooterCredits } from './components/FooterCredits'
import { Playground } from './playground/Playground'
import { Codex } from './codex/Codex'
import { buildReviewLesson, dueIds, dueConcepts } from './exercises/review'
import { ReviewPrompt } from './components/ReviewPrompt'
import { useProgress } from './hooks/useProgress'
import { getLocalizedCurriculum, getTotalXP } from './exercises/curriculum'
import type { Exercise, Lesson, LearnCard, Module } from './exercises/types'
import { isModuleComplete, isModuleLocked, isLessonLocked } from './exercises/locks'
import { LanguageProvider, useLang } from './i18n/LanguageContext'
import { Icon } from './components/Icon'
import { Rail, type Destination } from './components/Rail'
import { TopBar } from './components/TopBar'

// ─── XP Display ──────────────────────────────────────────────────────────────

function XPBar({ xp, total }: { xp: number; total: number }) {
  const { t } = useLang()
  const pct = Math.min((xp / total) * 100, 100)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-vex-orange font-bold inline-flex items-center gap-1"><Icon name="⚡" size={13} /> {xp} XP</span>
        <span className="text-vex-muted">{total} {t('app.totalXp')}</span>
      </div>
      <div className="bg-vex-surface border border-vex-border rounded-full h-2">
        <div
          className="h-full bg-vex-orange rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

// ─── Lesson Player ────────────────────────────────────────────────────────────

type LessonStep =
  | { kind: 'learn'; card: LearnCard; learnIdx: number }
  | { kind: 'exercise'; exercise: Exercise; exIdx: number }

function buildSteps(lesson: Lesson): LessonStep[] {
  const steps: LessonStep[] = []
  // All learn cards first (always shown, they're quick to skip)
  ;(lesson.learnCards ?? []).forEach((card, i) => {
    steps.push({ kind: 'learn', card, learnIdx: i })
  })
  // Then exercises — start at first uncompleted
  lesson.exercises.forEach((ex, i) => {
    steps.push({ kind: 'exercise', exercise: ex, exIdx: i })
  })
  return steps
}

function LessonPlayer({
  lesson,
  moduleTitle,
  completedIds,
  streak,
  onComplete,
  onBack,
}: {
  lesson: Lesson
  moduleTitle: string
  completedIds: Set<string>
  streak: number
  onComplete: (exerciseId: string, xp: number, clean: boolean) => void
  onBack: () => void
}) {
  const { t } = useLang()
  // Depend on the whole lesson object, not just its id — getLocalizedCurriculum
  // builds a fresh object on every language toggle, and we want that re-render
  // to immediately re-localize the exercise currently on screen, not just the
  // chrome around it (which already updates live since it reads t() directly).
  const allSteps = useMemo(() => buildSteps(lesson), [lesson])

  // Start at first uncompleted exercise (skip already-done learn cards)
  const firstExerciseStep = allSteps.findIndex(
    s => s.kind === 'exercise' && !completedIds.has(s.exercise.id)
  )

  const [stepIdx, setStepIdx] = useState(
    completedIds.has(lesson.exercises[0]?.id ?? '') ? Math.max(firstExerciseStep, 0) : 0
  )
  const [celebrating, setCelebrating] = useState(false)

  const step = allSteps[stepIdx]
  const totalLearn = lesson.learnCards?.length ?? 0
  const totalEx = lesson.exercises.length

  const progress = stepIdx / Math.max(allSteps.length - 1, 1) * 100

  const advance = () => {
    if (stepIdx < allSteps.length - 1) {
      setStepIdx(i => i + 1)
    } else {
      setCelebrating(true)
      setTimeout(() => { setCelebrating(false); onBack() }, 1500)
    }
  }

  const handleLearnContinue = () => advance()

  const handleExerciseComplete = (xp: number, clean: boolean) => {
    if (step?.kind !== 'exercise') return
    onComplete(step.exercise.id, xp, clean)
    setCelebrating(true)
    setTimeout(() => {
      setCelebrating(false)
      advance()
    }, 800)
  }

  const stepLabel = step?.kind === 'learn'
    ? `${t('code.theory')} ${step.learnIdx + 1}/${totalLearn}`
    : step?.kind === 'exercise'
      ? `${t('code.exercise')} ${step.exIdx + 1}/${totalEx}`
      : ''

  const breadcrumbKind = step?.kind === 'learn'
    ? t(KIND_BADGE_STYLE.learn.labelKey)
    : step?.kind === 'exercise'
      ? t(KIND_BADGE_STYLE[step.exercise.kind].labelKey)
      : ''

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-vex-border">
        <button onClick={onBack} className="tap-target text-vex-muted hover:text-vex-text transition-colors text-sm flex-shrink-0">
          {t('app.back')}
        </button>
        <span className="w-8 h-8 rounded-lg border border-vex-orange/30 bg-vex-orange/10 text-vex-orange flex items-center justify-center text-sm flex-shrink-0">
          <Icon name={lesson.icon} size={16} />
        </span>
        <div className="min-w-0">
          <div className="text-vex-text font-semibold text-sm truncate">{lesson.title}</div>
          <div className="text-vex-muted text-xs truncate">{moduleTitle} · {breadcrumbKind}</div>
        </div>
        {streak > 0 && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full border border-vex-orange/30 bg-vex-orange/10 text-vex-orange text-xs font-semibold flex-shrink-0">
            <Icon name="🔥" size={13} /> {streak}
          </span>
        )}
        <div className="flex items-center gap-2 ml-auto sm:w-44 flex-shrink-0">
          <span className="text-vex-muted text-xs font-mono whitespace-nowrap hidden md:inline">{t('lesson.progressLabel')}</span>
          <div className="hidden sm:block flex-1 bg-vex-surface rounded-full h-2 border border-vex-border">
            <div
              className="h-full bg-vex-orange rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-vex-muted text-xs whitespace-nowrap font-mono">{stepLabel}</span>
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {celebrating && (
          <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
            <div className="text-6xl animate-pop">
              <Icon name={stepIdx < allSteps.length - 1 ? '🔥' : '🎉'} size={15} />
            </div>
          </div>
        )}
        <div className="max-w-4xl mx-auto">
          {step?.kind === 'learn' && (
            <LearnCardView
              key={step.card.id}
              card={step.card}
              onContinue={handleLearnContinue}
              current={step.learnIdx + 1}
              total={totalLearn}
            />
          )}
          {step?.kind === 'exercise' && (
            step.exercise.kind === 'mcq' ? (
              <MCQQuestion key={step.exercise.id} exercise={step.exercise} icon={lesson.icon} onComplete={handleExerciseComplete} />
            ) : step.exercise.kind === 'fill' ? (
              <FillBlankQuestion key={step.exercise.id} exercise={step.exercise} icon={lesson.icon} onComplete={handleExerciseComplete} />
            ) : (
              <CodeQuestion key={step.exercise.id} exercise={step.exercise} icon={lesson.icon} onComplete={handleExerciseComplete} />
            )
          )}
        </div>
      </div>
    </div>
  )
}

// ─── App Root ─────────────────────────────────────────────────────────────────

const TITLE_KEY = {
  path: 'rail.path',
  review: 'review.title',
  playground: 'playground.open',
  codex: 'codex.open',
} as const

function AppInner() {
  const { state, completeExercise, resetProgress, markReviewPrompted } = useProgress()
  const { lang, t } = useLang()
  const [activeLesson, setActiveLesson] = useState<{ lesson: Lesson; moduleId: string } | null>(null)
  // Mobile: the sidebar is an overlay drawer under lg (sidebarOpen).
  // Desktop: the static column can be hidden too (desktopCollapsed). The ✕
  // in the sidebar does both; the ☰ header brings it back.
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [desktopCollapsed, setDesktopCollapsed] = useState(false)
  // The sandbox replaces the path view; picking a lesson leaves it.
  const [playgroundOpen, setPlaygroundOpen] = useState(false)
  // The reference is never gated — looking something up is not a reward.
  const [codexOpen, setCodexOpen] = useState(false)
  // A review run in progress, frozen at the moment it was started.
  const [reviewLesson, setReviewLesson] = useState<Lesson | null>(null)

  const closeSidebar = () => { setSidebarOpen(false); setDesktopCollapsed(true) }
  const openSidebar = () => { setSidebarOpen(true); setDesktopCollapsed(false) }
  // Items whose review date has come round. Recomputed when progress changes —
  // finishing a review pushes those items out to a later box, so the badge
  // empties as you work through it.
  const dueCount = useMemo(() => dueIds(state.records).length, [state.records])

  // Which rail item is lit. A lesson or a review session still belongs to the
  // path, so the rail does not go blank while you work.
  const destination: Destination =
    codexOpen ? 'codex' : playgroundOpen ? 'playground' : reviewLesson ? 'review' : 'path'

  const handleGo = (d: Destination) => {
    if (d === 'codex') handleOpenCodex()
    else if (d === 'playground') handleOpenPlayground()
    else if (d === 'review') handleStartReview()
    else {
      setActiveLesson(null); setReviewLesson(null)
      setPlaygroundOpen(false); setCodexOpen(false); setSidebarOpen(false)
    }
  }

  // Asked on arrival when something is due, and only once a day. Skipping is
  // a real option — nagging on every reload would just train people to click
  // it away without reading.
  const [promptDismissed, setPromptDismissed] = useState(false)
  const showReviewPrompt =
    dueCount > 0 &&
    !promptDismissed &&
    state.reviewPromptedOn !== new Date().toDateString() &&
    !activeLesson && !reviewLesson && !playgroundOpen && !codexOpen

  const totalXP = useMemo(() => getTotalXP(), [])
  const curriculum = useMemo(() => getLocalizedCurriculum(lang), [lang])
  // Cosmetic only — derived from XP, never persisted, purely for the sidebar's level pill.
  const level = useMemo(() => 1 + Math.floor(state.xp / 200), [state.xp])

  // Keep the active lesson in sync with the current language
  const activeLessonLocalized = useMemo(() => {
    if (!activeLesson) return null
    for (const mod of curriculum) {
      if (mod.id !== activeLesson.moduleId) continue
      const lesson = mod.lessons.find(l => l.id === activeLesson.lesson.id)
      if (lesson) return { lesson, moduleId: mod.id }
    }
    return activeLesson
  }, [activeLesson, curriculum])

  const activeModuleTitle = useMemo(() => {
    if (!activeLessonLocalized) return ''
    return curriculum.find(m => m.id === activeLessonLocalized.moduleId)?.title ?? ''
  }, [activeLessonLocalized, curriculum])

  const handleSelectLesson = (lesson: Lesson, moduleId: string) => {
    setActiveLesson({ lesson, moduleId })
    setPlaygroundOpen(false)
    setCodexOpen(false)
    setReviewLesson(null)
    setSidebarOpen(false)
  }

  const handleOpenPlayground = () => {
    setPlaygroundOpen(true)
    setCodexOpen(false)
    setActiveLesson(null)
    setReviewLesson(null)
    setSidebarOpen(false)
  }

  const handleOpenCodex = () => {
    setCodexOpen(true)
    setPlaygroundOpen(false)
    setActiveLesson(null)
    setReviewLesson(null)
    setSidebarOpen(false)
  }

  const handleCompleteExercise = (exerciseId: string, xp: number, clean = true) => {
    completeExercise(exerciseId, xp, clean)
  }

  // Built once when the session starts, not on every answer — otherwise the
  // list would shrink under the learner's feet as each item is graded.
  const handleSkipReview = () => {
    setPromptDismissed(true)
    markReviewPrompted()
  }

  const handleStartReview = () => {
    setPromptDismissed(true)
    markReviewPrompted()
    setCodexOpen(false)
    const lesson = buildReviewLesson(curriculum, state.records, t('review.title'), t('review.subtitle'))
    if (!lesson) return
    setReviewLesson(lesson)
    setActiveLesson(null)
    setPlaygroundOpen(false)
    setSidebarOpen(false)
  }

  const handleReset = () => {
    if (window.confirm(t('app.resetConfirm'))) {
      resetProgress()
      setActiveLesson(null)
      setSidebarOpen(false)
    }
  }

  return (
    <div
      className="flex h-screen overflow-hidden text-vex-text"
      style={{ background: 'radial-gradient(130% 100% at 82% -15%, #141b27 0%, #0d1117 52%)' }}
    >
      <GrainOverlay />

      {/* Mobile backdrop — tap anywhere outside the drawer to close it */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* The rail: overlay drawer under lg, a static column at lg+ */}
      <div
        className={`fixed inset-y-0 left-0 z-40 flex transition-transform duration-200 lg:static lg:z-auto lg:transition-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <Rail
          active={destination}
          dueCount={dueCount}
          onGo={handleGo}
          onReset={handleReset}
          onClose={closeSidebar}
        />
      </div>

      <main className="flex-1 overflow-hidden flex flex-col min-w-0">
        <TopBar
          title={t(TITLE_KEY[destination])}
          xp={state.xp}
          streak={state.streak}
          level={level}
          onOpenRail={openSidebar}
        />

        {showReviewPrompt && (
          <ReviewPrompt
            dueCount={dueCount}
            concepts={dueConcepts(curriculum, state.records)}
            onStart={handleStartReview}
            onSkip={handleSkipReview}
          />
        )}

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {reviewLesson ? (
            <LessonPlayer
              lesson={reviewLesson}
              moduleTitle={t('review.eyebrow')}
              completedIds={new Set()}
              streak={state.streak}
              onComplete={handleCompleteExercise}
              onBack={() => setReviewLesson(null)}
            />
          ) : activeLessonLocalized ? (
            <LessonPlayer
              lesson={activeLessonLocalized.lesson}
              moduleTitle={activeModuleTitle}
              completedIds={state.completedExercises}
              streak={state.streak}
              onComplete={handleCompleteExercise}
              onBack={() => setActiveLesson(null)}
            />
          ) : codexOpen ? (
            <Codex />
          ) : playgroundOpen ? (
            <Playground />
          ) : (
            <LessonPath
              modules={curriculum}
              completedIds={state.completedExercises}
              onSelectLesson={handleSelectLesson}
              onOpenPlayground={handleOpenPlayground}
              onOpenCodex={handleOpenCodex}
              onStartReview={handleStartReview}
              dueCount={dueCount}
            />
          )}
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  )
}
