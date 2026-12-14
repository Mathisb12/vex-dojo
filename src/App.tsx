import { useState, useMemo, lazy, Suspense } from 'react'
import { MCQQuestion } from './components/MCQQuestion'
import { FillBlankQuestion } from './components/FillBlankQuestion'
import { CodeQuestion } from './components/CodeQuestion'
import { LearnCardView } from './components/LearnCardView'
import { LessonPath } from './components/LessonPath'
import { KIND_BADGE_STYLE } from './components/KindBadge'
import { FooterCredits } from './components/FooterCredits'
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
import { BossPlayer } from './challenge/BossPlayer'
import { clearBossRecords } from './challenge/records'
import type { Boss } from './challenge/bosses'

// Fetched when first opened: the home page and lessons never need them.
const Playground = lazy(() => import('./playground/Playground').then(m => ({ default: m.Playground })))
const Codex = lazy(() => import('./codex/Codex').then(m => ({ default: m.Codex })))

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
      {/* Where you came from, and where you are. Nothing else. */}
      <div className="flex items-center gap-6 px-5 sm:px-8 py-4 flex-shrink-0">
        <button onClick={onBack} className="tap-target inline-flex items-center gap-2 text-vex-muted hover:text-vex-text transition-colors text-[15px] font-medium flex-shrink-0">
          {t('app.back')}
        </button>
        <div className="flex-1 flex gap-1 max-w-[520px] mx-auto" aria-hidden="true">
          {allSteps.length <= 24 ? allSteps.map((s, i) => (
            <span
              key={i}
              className={`flex-1 h-[3px] rounded-sm transition-colors ${
                i < stepIdx ? 'bg-vex-text' : i === stepIdx ? 'bg-vex-muted-4' : 'bg-vex-orange-dim'
              }`}
              title={s.kind}
            />
          )) : (
            <span className="flex-1 h-[3px] rounded-sm bg-vex-orange-dim">
              <span className="block h-full rounded-sm bg-vex-text transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </span>
          )}
        </div>
        <span className="font-mono text-sm text-vex-muted flex-shrink-0">{stepIdx + 1} / {allSteps.length}</span>
      </div>

      {celebrating && (
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
          <div className="w-16 h-16 rounded-full bg-vex-green flex items-center justify-center animate-pop">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#141313" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
          </div>
        </div>
      )}

      {/* A code step owns the whole area: the viewport is its floor. */}
      {step?.kind === 'exercise' && step.exercise.kind === 'code' ? (
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
          <CodeQuestion key={step.exercise.id} exercise={step.exercise} icon={lesson.icon} onComplete={handleExerciseComplete} />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-5 sm:px-8">
          {step?.kind === 'learn' && (
            <LearnCardView
              key={step.card.id}
              card={step.card}
              onContinue={handleLearnContinue}
              current={step.learnIdx + 1}
              total={totalLearn}
            />
          )}
          {step?.kind === 'exercise' && step.exercise.kind === 'mcq' && (
            <MCQQuestion key={step.exercise.id} exercise={step.exercise} icon={lesson.icon} onComplete={handleExerciseComplete} />
          )}
          {step?.kind === 'exercise' && step.exercise.kind === 'fill' && (
            <FillBlankQuestion key={step.exercise.id} exercise={step.exercise} icon={lesson.icon} onComplete={handleExerciseComplete} />
          )}
        </div>
      )}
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

  const [activeBoss, setActiveBoss] = useState<Boss | null>(null)

  const closeSidebar = () => { setSidebarOpen(false); setDesktopCollapsed(true) }
  const openSidebar = () => { setSidebarOpen(true); setDesktopCollapsed(false) }
  // Items whose review date has come round. Recomputed when progress changes —
  // finishing a review pushes those items out to a later box, so the badge
  // empties as you work through it.
  // An exercise removed from the course keeps its record: it can never be
  // reviewed again, so it must not be counted.
  const dueCount = useMemo(() => {
    const known = new Set(getLocalizedCurriculum('en').flatMap(m => m.lessons.flatMap(l => l.exercises.map(e => e.id))))
    return dueIds(state.records).filter(id => known.has(id)).length
  }, [state.records])

  // Which rail item is lit. A lesson or a review session still belongs to the
  // path, so the rail does not go blank while you work.
  const destination: Destination =
    codexOpen ? 'codex' : playgroundOpen ? 'playground' : reviewLesson ? 'review' : 'path'

  const handleGo = (d: Destination) => {
    if (d === 'codex') handleOpenCodex()
    else if (d === 'playground') handleOpenPlayground()
    else if (d === 'review') handleStartReview()
    else {
      setActiveLesson(null); setReviewLesson(null); setActiveBoss(null)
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
    !activeLesson && !activeBoss && !reviewLesson && !playgroundOpen && !codexOpen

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
    setActiveBoss(null)
    setPlaygroundOpen(false)
    setCodexOpen(false)
    setReviewLesson(null)
    setSidebarOpen(false)
  }

  const handleOpenPlayground = () => {
    setPlaygroundOpen(true)
    setCodexOpen(false)
    setActiveLesson(null)
    setActiveBoss(null)
    setReviewLesson(null)
    setSidebarOpen(false)
  }

  const handleOpenCodex = () => {
    setCodexOpen(true)
    setPlaygroundOpen(false)
    setActiveLesson(null)
    setActiveBoss(null)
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
    setActiveBoss(null)
    setPlaygroundOpen(false)
    setSidebarOpen(false)
  }

  const handleReset = () => {
    if (window.confirm(t('app.resetConfirm'))) {
      resetProgress()
      clearBossRecords()
      setActiveLesson(null)
      setActiveBoss(null)
      setSidebarOpen(false)
    }
  }

  return (
    <div
      className="flex h-screen overflow-hidden text-vex-text bg-vex-bg"
    >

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
        <TopBar onOpenRail={openSidebar} />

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
          ) : activeBoss ? (
            <BossPlayer
              key={activeBoss.id}
              boss={activeBoss}
              backLabel={t('app.back')}
              continueLabel={t('boss.continue')}
              onBack={() => setActiveBoss(null)}
            />
          ) : codexOpen ? (
            <Suspense fallback={null}><Codex /></Suspense>
          ) : playgroundOpen ? (
            <Suspense fallback={null}><Playground /></Suspense>
          ) : (
            <LessonPath
              modules={curriculum}
              completedIds={state.completedExercises}
              onSelectLesson={handleSelectLesson}
              onSelectBoss={setActiveBoss}
              onOpenPlayground={handleOpenPlayground}
              onOpenCodex={handleOpenCodex}
              onStartReview={handleStartReview}
              dueCount={dueCount}
              dueConcepts={dueConcepts(curriculum, state.records)}
            />
          )}
        </div>
      </main>
    </div>
  )
}

// Every boss on one page, nothing locked: open the site with #defi.
const FinalChallenge = lazy(() => import('./challenge/FinalChallenge').then(m => ({ default: m.FinalChallenge })))

export default function App() {
  const [challenge] = useState(() => typeof location !== 'undefined' && location.hash === '#defi')
  return (
    <LanguageProvider>
      {challenge ? <Suspense fallback={null}><FinalChallenge /></Suspense> : <AppInner />}
    </LanguageProvider>
  )
}
