import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { VexEditor as Editor } from '../editor/VexEditor'
import { PointCloudViewer } from '../visualization/lazy'
import { runVex, makeDefaultPoints, type PointAttrs } from '../interpreter/evaluator'
import { channelsFromCode, channelValues, referencesTime, stripComments, valuesForChecks } from '../interpreter/channels'
import type { CodeExercise } from '../exercises/types'
import { useLang } from '../i18n/LanguageContext'
import { CARET_OPTIONS, registerVexEditorFeatures } from './vexMonacoLanguage'
import { Eyebrow, PrimaryButton, Rich, RichBody } from './LessonText'
import { ChannelSliders } from './ChannelSliders'

interface Props {
  exercise: CodeExercise
  icon: string
  onComplete: (xp: number, clean: boolean) => void
  /** A boss has no solution to peek at. */
  noSolution?: boolean
}

export function CodeQuestion({ exercise, icon, onComplete, noSolution }: Props) {
  const { t } = useLang()
  const placeholder = t('code.placeholder')
  const [promptHead, ...promptRest] = exercise.prompt.split(/\n{2,}/)
  const promptBody = promptRest.join('\n\n')
  // "Fix this broken code" exercises open with the starter already loaded —
  // running it as-is (and watching checks fail) is part of the lesson.
  const initialCode = exercise.startWithStarter ? exercise.starterCode : placeholder
  const [code, setCode] = useState(initialCode)
  const [points, setPoints] = useState<PointAttrs[]>(() => makeDefaultPoints(exercise.pointCount, exercise.pointShape))
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [checks, setChecks] = useState<boolean[]>([])
  const [ran, setRan] = useState(false)
  const [allPass, setAllPass] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  // A run that failed its checks, or peeking at the solution, means this
  // was not solved cleanly — the item drops back to the bottom review box.
  const [missed, setMissed] = useState(false)
  const [hintUsed, setHintUsed] = useState(false)
  const [isPending, setIsPending] = useState(false)
  // Values the player has dragged to, by slider name. A slider not in here
  // sits at its starting value.
  const [chValues, setChValues] = useState<Record<string, number>>({})
  const basePoints = useRef(makeDefaultPoints(exercise.pointCount, exercise.pointShape))

  // Houdini's "spare parameters", automated: any ch()/chf()/chi() the player
  // types spawns a live slider, named as they named it, and @Time/@Frame
  // spawns the playback control. Nothing appears before the code asks for it.
  const channels = useMemo(
    () => channelsFromCode(code, exercise.chParams ?? [], exercise.chRamps ?? []),
    [code, exercise.chParams, exercise.chRamps],
  )
  const allParams = channels.params
  const usesTime = useMemo(() => referencesTime(code), [code])
  const [timeVal, setTimeVal] = useState(0)
  const [playing, setPlaying] = useState(false)
  // Effects with other deps read the clock through a ref so a scrub between
  // debounces can't hand them a stale value.
  const timeRef = useRef(0)
  const setTime = (v: number) => { timeRef.current = v; setTimeVal(v) }

  // Auto-run on code change (debounced)
  const runTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (runTimer.current) clearTimeout(runTimer.current)
    setIsPending(true)
    runTimer.current = setTimeout(() => { runCode(code, chValues); setIsPending(false) }, 600)
    return () => { if (runTimer.current) clearTimeout(runTimer.current) }
  }, [code])

  // Auto-run on slider change — snappier debounce than code typing, since a
  // slider drag is already a "final" value the player wants to see live.
  const chTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (chTimer.current) clearTimeout(chTimer.current)
    chTimer.current = setTimeout(() => { runCode(code, chValues) }, 80)
    return () => { if (chTimer.current) clearTimeout(chTimer.current) }
  }, [chValues])

  // Playback loop — ~12fps is plenty for a teaching preview and keeps the
  // interpreter re-runs cheap.
  useEffect(() => {
    if (!playing || !usesTime) return
    const id = setInterval(() => {
      setTimeVal(t => {
        const next = t + 0.08 >= 10 ? 0 : +(t + 0.08).toFixed(2)
        timeRef.current = next
        return next
      })
    }, 80)
    return () => clearInterval(id)
  }, [playing, usesTime])

  // Scrubbing or playback re-runs immediately (each tick is a final value).
  useEffect(() => { runCode(code, chValues) }, [timeVal])

  // Reset base points when exercise changes
  useEffect(() => {
    basePoints.current = makeDefaultPoints(exercise.pointCount, exercise.pointShape)
    setCode(initialCode)
    setChValues({})
    setPlaying(false)
    setTime(0)
    setRan(false)
    setAllPass(false)
    setShowSolution(false)
    setHintUsed(false)
  }, [exercise.id])

  const runCode = useCallback((src: string, chVals: Record<string, number>) => {
    // Deep copy base points
    const pts = basePoints.current.map(p => ({
      ...p,
      P: { ...p.P },
      Cd: { ...p.Cd },
      N: { ...p.N },
    }))
    const ch = channelsFromCode(src, exercise.chParams ?? [], exercise.chRamps ?? [])
    const result = runVex(src, pts, channelValues(ch, chVals), ch.ramps, { Time: timeRef.current })
    setPoints(result.points)
    setOutput(result.output)
    setError(result.error)
    setRan(true)

    if (!result.error) {
      const checkResults = exercise.checks.map(c => {
        // Checks read the code without its comments: a % or a chf() that is
        // only mentioned in a comment does not count.
        try { return c.test(result.points, result.output, stripComments(src), valuesForChecks(ch, chVals)) }
        catch { return false }
      })
      setChecks(checkResults)
      const pass = checkResults.every(Boolean)
      setAllPass(pass)
      return pass
    }
    return false
  }, [exercise])

  // Only a deliberate Run counts against the learner. runCode itself also fires
  // on a debounce while they type, and half-written code is not a wrong answer.
  const handleRun = () => {
    const pass = runCode(code, chValues)
    if (!pass) setMissed(true)
  }

  const handleHint = () => {
    setCode(exercise.starterCode)
    setHintUsed(true)
  }

  const handleSolution = () => {
    setCode(exercise.solutionCode)
    setShowSolution(true)
  }

  const resetAll = () => {
    setCode(initialCode)
    setChValues({})
    setRan(false)
    setAllPass(false)
    setShowSolution(false)
    setHintUsed(false)
  }

  // The panel covers the left 480px from lg up; the viewer centres the
  // object in what is left.
  const [wide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)

  const ghost = 'inline-flex items-center justify-center min-h-[40px] px-3.5 rounded bg-vex-button text-[13px] font-medium text-vex-text-secondary hover:text-vex-text hover:bg-vex-button-hover transition-colors'

  // The viewport is the ground and the wrangle floats on it, the way a DCC
  // works: nothing sits half-empty beside the result. Under lg the two stack.
  return (
    <div className="flex flex-col lg:block lg:relative lg:h-full">
      <div className="relative h-[340px] lg:absolute lg:inset-0 lg:h-auto">
        <PointCloudViewer points={points} fill showSurface={exercise.showSurface} shiftX={wide ? 480 : 0} />
        {isPending && <span className="absolute top-3 right-4 w-1.5 h-1.5 rounded-full bg-vex-green animate-pulse-fast" />}
      </div>

      {/* One panel: the ask, the code, the checks */}
      <div className="relative lg:absolute lg:left-4 lg:top-4 lg:max-h-[calc(100%-2rem)] lg:w-[460px] bg-vex-panel/95 lg:border border-vex-border-soft lg:rounded flex flex-col overflow-y-auto">
        <div className="px-6 pt-6 pb-4">
          <Eyebrow>{t('lesson.code')}</Eyebrow>
          {/* The first paragraph is the ask; any lists or notes after it read as body text. */}
          <p className="m-0 text-[17px] font-semibold leading-[1.45] text-pretty"><Rich text={promptHead} /></p>
          {promptBody && <RichBody text={promptBody} className="mt-3 text-[15px] leading-[1.5] text-vex-text-secondary" />}
        </div>

        <div className="mx-4 rounded overflow-hidden border border-vex-border-soft flex-shrink-0">
          <Editor
            height="240px"
            defaultLanguage="vex"
            value={code}
            onChange={v => setCode(v ?? '')}
            beforeMount={registerVexEditorFeatures}
            theme="vex-houdini"
            options={{
              ...CARET_OPTIONS,
              fontSize: 13,
              fontFamily: 'IBM Plex Mono, ui-monospace, monospace',
              minimap: { enabled: false },
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              padding: { top: 10, bottom: 10 },
              tabSize: 4,
              quickSuggestions: { other: true, comments: false, strings: false },
              fixedOverflowWidgets: true,
            }}
          />
        </div>

        {error && (
          <div className="mx-4 mt-2 rounded bg-vex-red-dim px-3 py-2 text-[#FF7B85] text-xs font-mono">{error}</div>
        )}
        {output && (
          <div className="mx-4 mt-2 rounded bg-vex-editor px-3 py-2 text-vex-muted text-xs font-mono whitespace-pre max-h-20 overflow-y-auto">{output}</div>
        )}

        {/* The checks: label on the left, state on the right */}
        <div className="px-6 pt-3">
          {exercise.checks.map((check, i) => {
            const passed = ran && !error ? checks[i] : undefined
            return (
              <div key={i} className="flex items-center gap-3 py-[11px] border-t border-vex-border-soft first:border-t-0">
                <span className={`flex-1 text-[14px] ${passed === undefined ? 'text-vex-muted-2' : 'text-vex-muted'}`}><Rich text={check.description} /></span>
                {passed === true ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#32D74B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="ok"><path d="M20 6 9 17l-5-5" /></svg>
                ) : passed === false ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF453A" strokeWidth="2.8" strokeLinecap="round" role="img" aria-label="échec"><path d="M18 6 6 18M6 6l12 12" /></svg>
                ) : (
                  <span className="w-[15px] h-[15px] rounded-full border-2 border-vex-border" aria-hidden="true" />
                )}
              </div>
            )
          })}
        </div>

        {allPass ? (
          <div className="px-6 pt-4 pb-6 flex flex-col gap-4 animate-[slideIn_0.3s_ease-out]">
            <div className="flex gap-3.5 px-4 py-3.5 rounded bg-vex-surface">
              <span className={`w-[3px] rounded-sm flex-shrink-0 ${showSolution || missed ? 'bg-vex-red' : 'bg-vex-green'}`} />
              <div className="min-w-0">
                <div className="text-[13px] font-bold mb-1">{showSolution ? t('code.solutionApplied').replace(/\s*—\s*$/, '') : t('code.allPass')}</div>
                <p className="m-0 text-[14px] leading-[1.6] text-vex-text-secondary text-pretty"><Rich text={exercise.explanation} /></p>
              </div>
            </div>
            <PrimaryButton
              label={t('lesson.continue')}
              onClick={() => onComplete(showSolution ? Math.floor(exercise.xp / 2) : exercise.xp, !missed && !showSolution)}
            />
          </div>
        ) : (
          <div className="px-6 pt-4 pb-6 flex flex-wrap items-center gap-2">
            <button
              onClick={handleRun}
              className="inline-flex items-center justify-center min-h-[46px] px-6 rounded bg-vex-text text-vex-bg text-[14px] font-extrabold tracking-[0.08em] hover:opacity-90 active:translate-y-px transition-[opacity,transform]"
            >
              {t('lesson.check')}
            </button>
            {!hintUsed && !showSolution && !exercise.startWithStarter && (
              <button onClick={handleHint} className={ghost}>{t('code.showHint')}</button>
            )}
            {!showSolution && !noSolution && <button onClick={handleSolution} className={ghost}>{t('common.showSolution')}</button>}
            <button onClick={resetAll} className={`${ghost} ml-auto`}>{t('common.reset')}</button>
          </div>
        )}
      </div>

      {/* Sliders float on the right, like a parameter pane */}
      {(allParams.length > 0 || usesTime) && (
        <div className="relative lg:absolute lg:right-4 lg:top-4 lg:w-[300px] lg:max-h-[calc(100%-2rem)] overflow-y-auto overflow-x-hidden">
          <ChannelSliders
            params={allParams}
            values={channelValues(channels, chValues)}
            onChange={(name, value) => setChValues(v => ({ ...v, [name]: value }))}
            hint={allParams.length > 0 ? t('chparams.houdiniNote') : undefined}
            time={usesTime ? {
              value: timeVal,
              playing,
              onScrub: (v) => { setPlaying(false); setTime(v) },
              onTogglePlay: () => setPlaying(p => !p),
            } : null}
          />
        </div>
      )}
    </div>
  )
}
