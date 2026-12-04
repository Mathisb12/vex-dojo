import type { ChParamSpec } from '../exercises/types'
import { useLang } from '../i18n/LanguageContext'

export interface TimeControl {
  value: number
  playing: boolean
  onScrub: (v: number) => void
  onTogglePlay: () => void
}

interface Props {
  params: ChParamSpec[]
  values: Record<string, number>
  onChange: (name: string, value: number) => void
  // Shown when some sliders were auto-created from ch()/chf() calls the player
  // typed — bridges to how real Houdini does it (a button, not magic).
  hint?: string
  // Scrub + play control, shown when the code reads @Time/@Frame.
  time?: TimeControl | null
}

// Live "spare parameters" for the wrangle: declared per-exercise sliders,
// sliders auto-spawned from ch()/chf() calls in the player's code, and the
// playback clock — dragging any of them re-runs the VEX immediately.
export function ChannelSliders({ params, values, onChange, hint, time }: Props) {
  const { t } = useLang()
  if (params.length === 0 && !time) return null

  // Each row: the name on the left and the value on the right, on one line,
  // with the slider full width underneath. Nothing sits beside the slider, so
  // nothing can push the panel wider than it is.
  return (
    <div className="flex flex-col gap-4 bg-vex-panel/95 border border-vex-border-soft rounded p-4 min-w-0">
      <span className="text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 uppercase">{t('chparams.title')}</span>

      {time && (
        <div className="flex flex-col gap-2 min-w-0">
          <div className="flex items-center gap-2.5">
            <button
              onClick={time.onTogglePlay}
              title={time.playing ? 'Pause' : 'Play'}
              aria-label={time.playing ? 'Pause' : 'Play'}
              className={`tap-target w-7 h-7 rounded flex items-center justify-center text-[11px] transition-colors ${
                time.playing ? 'bg-vex-orange-dark text-white' : 'bg-vex-panel-2 text-vex-muted hover:text-vex-text'
              }`}
            >
              {time.playing ? '❚❚' : '▶'}
            </button>
            <span className="text-[14px] font-medium text-vex-text">@Time</span>
            <span className="text-[12px] text-vex-muted-2">{t('chparams.seconds')}</span>
            <span className="ml-auto font-mono text-[13px] text-vex-text tabular-nums">{time.value.toFixed(2)}</span>
          </div>
          <Range min={0} max={10} step={0.05} value={time.value} onChange={time.onScrub} />
        </div>
      )}

      {params.map(p => {
        const value = values[p.name] ?? p.default
        return (
          <div key={p.name} className="flex flex-col gap-2 min-w-0">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="text-[14px] font-medium text-vex-text truncate">{p.label}</span>
              {p.label !== p.name && <span className="font-mono text-[12px] text-vex-muted-2 truncate">"{p.name}"</span>}
              <span className="ml-auto pl-2 font-mono text-[13px] text-vex-text tabular-nums flex-shrink-0">{value.toFixed(2)}</span>
            </div>
            <Range
              min={p.min}
              max={p.max}
              step={p.step ?? (p.max - p.min) / 100}
              value={value}
              onChange={v => onChange(p.name, v)}
            />
          </div>
        )
      })}

      {hint && <div className="text-[10px] text-vex-muted-3 leading-snug">{hint}</div>}
    </div>
  )
}

/** A thin track, filled up to the thumb, in the accent. */
function Range({ min, max, step, value, onChange }: { min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={e => onChange(parseFloat(e.target.value))}
      className="vex-range w-full"
      style={{ '--pct': `${Math.min(100, Math.max(0, pct))}%` } as React.CSSProperties}
    />
  )
}
