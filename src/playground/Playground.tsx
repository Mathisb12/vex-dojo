import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { VexEditor as Editor } from '../editor/VexEditor'
import { PointCloudViewer } from '../visualization/lazy'
import { runVex, makeDefaultPoints, type PointAttrs } from '../interpreter/evaluator'
import { detectChannelParams, referencesTime } from '../interpreter/channels'
import { CARET_OPTIONS, registerVexEditorFeatures } from '../components/vexMonacoLanguage'
import { ChannelSliders } from '../components/ChannelSliders'
import type { PointShape } from '../exercises/types'
import { useLang } from '../i18n/LanguageContext'
import type { UIKey } from '../i18n/ui'
import { RECIPES } from './recipes'
import { Eyebrow } from '../components/LessonText'

const SHAPES: PointShape[] = ['sphere', 'grid', 'random']
const SHAPE_LABEL: Record<PointShape, UIKey> = {
  sphere: 'playground.shape.sphere',
  grid: 'playground.shape.grid',
  random: 'playground.shape.random',
}
const COUNTS = [150, 300, 600, 900]

// Free-form sandbox: no checks, no right answer. Laid out like the code
// exercise: the Houdini viewport is the page, the wrangle floats on it. The
// recipes are one menu, not a wall of cards; functions live in the Codex.
export function Playground() {
  const { t, lang } = useLang()

  const [code, setCode] = useState(RECIPES[0].code)
  const [shape, setShape] = useState<PointShape>(RECIPES[0].shape)
  const [count, setCount] = useState(RECIPES[0].count)
  const [surface, setSurface] = useState(!!RECIPES[0].surface)
  const [activeRecipe, setActiveRecipe] = useState<string | null>(RECIPES[0].id)

  const [points, setPoints] = useState<PointAttrs[]>(() => makeDefaultPoints(RECIPES[0].count, RECIPES[0].shape))
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState('')

  const [chValues, setChValues] = useState<Record<string, number>>({})
  const [timeVal, setTimeVal] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timeRef = useRef(0)

  const [menuOpen, setMenuOpen] = useState(false)
  // The panel covers the left 480px from lg up; the viewer centres the
  // object in what is left.
  const [wide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)

  // Sliders spawn from whatever ch()/chf() the code contains, exactly like the
  // exercises — so a recipe using chf("displace") just works.
  const autoParams = useMemo(() => detectChannelParams(code), [code])
  const usesTime = useMemo(() => referencesTime(code), [code])

  const basePoints = useRef(makeDefaultPoints(count, shape))
  useEffect(() => { basePoints.current = makeDefaultPoints(count, shape) }, [count, shape])

  const runCode = useCallback((src: string, chVals: Record<string, number>) => {
    const pts = basePoints.current.map(p => ({ ...p, P: { ...p.P }, Cd: { ...p.Cd }, N: { ...p.N } }))
    const result = runVex(src, pts, chVals, {}, { Time: timeRef.current })
    setError(result.error)
    setOutput(result.output)
    if (!result.error) setPoints(result.points)
  }, [])

  // Debounced re-run on every input that can change the result.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => runCode(code, chValues), 300)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [code, chValues, shape, count, runCode])

  useEffect(() => {
    if (!playing || !usesTime) return
    const id = setInterval(() => {
      setTimeVal(prev => {
        const next = prev + 0.08 >= 10 ? 0 : +(prev + 0.08).toFixed(2)
        timeRef.current = next
        return next
      })
    }, 80)
    return () => clearInterval(id)
  }, [playing, usesTime])

  useEffect(() => { runCode(code, chValues) }, [timeVal])

  const loadRecipe = (id: string) => {
    const r = RECIPES.find(x => x.id === id)
    if (!r) return
    setActiveRecipe(r.id)
    setShape(r.shape)
    setCount(r.count)
    setSurface(!!r.surface)
    setChValues({})
    setPlaying(false)
    timeRef.current = 0
    setTimeVal(0)
    basePoints.current = makeDefaultPoints(r.count, r.shape)
    setCode(r.code)
  }

  const recipe = RECIPES.find(r => r.id === activeRecipe)

  // Plain words, the active one white: no outlined pills.
  const opt = (active: boolean) =>
    `px-2 py-1 rounded-sm text-[13px] transition-colors ${active ? 'bg-vex-button text-vex-text' : 'text-vex-muted-2 hover:text-vex-text'}`

  return (
    <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden flex flex-col lg:block lg:relative">
      <div className="relative h-[360px] lg:absolute lg:inset-0 lg:h-auto flex-shrink-0">
        <PointCloudViewer points={points} fill showSurface={surface} shiftX={wide ? 480 : 0} />
      </div>

      {/* The wrangle: which recipe, its code, and nothing else */}
      <div className="relative lg:absolute lg:left-4 lg:top-4 lg:max-h-[calc(100%-2rem)] lg:w-[460px] bg-vex-panel/95 lg:border border-vex-border-soft lg:rounded flex flex-col">
        <div className="px-6 pt-6 pb-4 relative">
          <Eyebrow>{t('playground.eyebrow')}</Eyebrow>
          <button
            onClick={() => setMenuOpen(o => !o)}
            aria-expanded={menuOpen}
            aria-label={t('playground.recipe')}
            className="w-full flex items-center gap-3 text-left group"
          >
            <span className="text-[22px] font-extrabold uppercase tracking-[0.01em] leading-tight text-vex-text">
              {recipe ? recipe.title[lang] : t('playground.recipe')}
            </span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`ml-auto flex-shrink-0 text-vex-muted-2 group-hover:text-vex-text transition-transform ${menuOpen ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
          </button>
          {recipe && !menuOpen && (
            <p className="m-0 mt-2 text-[14px] leading-[1.5] text-vex-muted text-pretty">{recipe.blurb[lang]}</p>
          )}
          {menuOpen && (
            <ul className="mt-3 flex flex-col">
              {RECIPES.map(r => (
                <li key={r.id}>
                  <button
                    onClick={() => { loadRecipe(r.id); setMenuOpen(false) }}
                    className={`w-full text-left px-3 py-2 rounded-sm text-[15px] transition-colors ${
                      r.id === activeRecipe ? 'bg-vex-button text-vex-text' : 'text-vex-text-secondary hover:bg-vex-panel-2 hover:text-vex-text'
                    }`}
                  >
                    {r.title[lang]}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mx-4 mb-4 rounded overflow-hidden flex-shrink-0">
          <Editor
            height="320px"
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
          <div className="mx-4 mb-4 flex gap-3 px-4 py-3 rounded bg-vex-red-dim">
            <span className="w-[3px] rounded-sm bg-vex-red flex-shrink-0" />
            <span className="font-mono text-[13px] text-[#FF7B85] break-words">{error}</span>
          </div>
        )}
        {output && (
          <div className="mx-4 mb-4 px-4 py-3 rounded bg-[#1B1919] font-mono text-[13px] text-vex-muted whitespace-pre max-h-28 overflow-y-auto">
            {output}
          </div>
        )}
      </div>

      {/* The scene: what the code runs on, then its sliders */}
      <div className="relative lg:absolute lg:right-4 lg:top-4 lg:w-[300px] lg:max-h-[calc(100%-2rem)] overflow-y-auto overflow-x-hidden flex flex-col gap-3 p-4 lg:p-0">
        <div className="bg-vex-panel/95 border border-vex-border-soft rounded p-4 flex flex-col gap-3">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="w-16 text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 uppercase">{t('playground.shape')}</span>
            {SHAPES.map(sh => (
              <button key={sh} onClick={() => setShape(sh)} className={opt(shape === sh)}>
                {t(SHAPE_LABEL[sh])}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            <span className="w-16 text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 uppercase">{t('playground.points')}</span>
            {COUNTS.map(c => (
              <button key={c} onClick={() => setCount(c)} className={`${opt(count === c)} font-mono`}>
                {c}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2.5 text-[13px] text-vex-text-secondary cursor-pointer select-none">
            <input type="checkbox" checked={surface} onChange={() => setSurface(v => !v)} className="accent-vex-orange w-4 h-4" />
            {t('playground.surface')}
          </label>
        </div>

        {(autoParams.length > 0 || usesTime) && (
          <ChannelSliders
            params={autoParams}
            values={chValues}
            onChange={(name, value) => setChValues(v => ({ ...v, [name]: value }))}
            time={usesTime ? {
              value: timeVal,
              playing,
              onScrub: v => { setPlaying(false); timeRef.current = v; setTimeVal(v) },
              onTogglePlay: () => setPlaying(p => !p),
            } : null}
          />
        )}
      </div>
    </div>
  )
}
