import { Icon } from './Icon'
import { useLang } from '../i18n/LanguageContext'

export type TileState = 'done' | 'current' | 'locked'

interface Props {
  icon: string
  title: string
  done: number
  total: number
  xp: number
  state: TileState
  /** Stable per-lesson number, so a lesson always gets the same thumbnail. */
  seed: number
  onStart: () => void
}

// The thumbnail stands in for the lesson's own 3D preview until those are
// rendered and cached. It is derived from the lesson's position so it never
// changes under the learner, and the two gradients read as a lit point cloud
// rather than as decoration.
function thumbStyle(seed: number, state: TileState, started: boolean): React.CSSProperties {
  if (state === 'locked') return { background: '#191512' }
  // A chosen band, not a modulo over the whole wheel: a hue sweep lands in
  // violet sooner or later, and a purple gradient is the signature of a
  // generated palette. Ambers and teals read as a lit viewport instead.
  const HUES = [28, 186, 42, 200, 14, 168, 36, 210]
  const hue = HUES[seed % HUES.length]
  const x = 32 + ((seed * 29) % 36)
  const y = 34 + ((seed * 17) % 24)
  // Only the lesson actually under way gets the accent tint; an untouched
  // one keeps its own hue, so the eye finds the single place to resume.
  const tint = started
    ? 'rgba(209,71,47,0.44)'
    : `hsla(${hue}, 38%, 62%, 0.30)`
  return {
    backgroundImage:
      `radial-gradient(circle at ${x}% ${y}%, ${tint} 0%, rgba(20,17,15,0) 63%),` +
      `repeating-radial-gradient(circle at ${x}% ${y}%, rgba(239,231,218,0.075) 0 1px, transparent 1px 9px)`,
  }
}

/**
 * One lesson, as a tile. The thumbnail does work the title cannot: you see
 * what the lesson produces before you open it. A locked tile stays readable —
 * it is still something the learner is deciding to work towards.
 */
export function LessonTile({ icon, title, done, total, xp, state, seed, onStart }: Props) {
  const { t } = useLang()
  // Four readings, not three: a lesson can be locked, finished, under way, or
  // simply available. Treating "available" as "finished" was showing TERMINE
  // on a lesson at 0/6.
  const locked = state === 'locked'
  const complete = state === 'done'
  const started = state === 'current' && done > 0

  const shell = locked
    ? 'bg-vex-panel border-vex-border-faint'
    : started
      ? 'bg-[#241c17] border-[#3a2a22] hover:border-vex-orange/60'
      : 'bg-vex-surface border-vex-border-soft hover:border-vex-muted-4'

  const Tag = locked ? 'div' : 'button'

  return (
    <Tag
      {...(locked ? {} : { onClick: onStart, type: 'button' as const })}
      className={`group text-left rounded border ${shell} overflow-hidden transition-[transform,border-color] duration-150 ${
        locked ? '' : 'hover:-translate-y-0.5'
      }`}
    >
      <div className="h-[124px] overflow-hidden relative">
        <div
          style={thumbStyle(seed, state, started)}
          className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {locked ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Icon name="🔒" size={20} className="text-vex-muted-4" />
          </div>
        ) : (complete || started) && (
          <span
            className={`absolute top-2.5 left-3 text-[11px] tracking-[0.1em] uppercase rounded px-2 py-1 ${
              started
                ? 'bg-vex-orange text-black font-semibold'
                : 'bg-black/70 text-vex-blue-light'
            }`}
          >
            {started ? t('tile.current') : t('tile.done')}
          </span>
        )}
        <Icon
          name={icon}
          size={15}
          className="absolute bottom-2.5 right-3 text-vex-text/55"
        />
      </div>

      <div className="px-3.5 py-3 border-t border-vex-border-soft">
        <div className={`text-sm font-semibold leading-snug mb-1 ${locked ? 'text-vex-muted' : 'text-vex-text'}`}>
          {title}
        </div>
        {started && (
          <div className="h-[3px] rounded bg-vex-orange-dim mb-2">
            <div className="h-full rounded bg-vex-orange" style={{ width: `${(done / total) * 100}%` }} />
          </div>
        )}
        <div className="text-xs font-mono text-vex-muted">
          {done}/{total} · {xp} XP
        </div>
      </div>
    </Tag>
  )
}
