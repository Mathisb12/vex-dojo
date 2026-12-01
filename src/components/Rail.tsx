import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'

export type Destination = 'path' | 'review' | 'playground' | 'codex'

interface Props {
  active: Destination
  dueCount: number
  onGo: (d: Destination) => void
  onReset: () => void
  /** Mobile drawer only — closes the overlay; invisible at lg+. */
  onClose: () => void
}

const ITEMS: { id: Destination; icon: string; label: string }[] = [
  { id: 'path', icon: '⚡', label: 'rail.path' },
  { id: 'review', icon: '🔁', label: 'rail.review' },
  { id: 'playground', icon: '🧪', label: 'rail.playground' },
  { id: 'codex', icon: '📕', label: 'rail.codex' },
]

/**
 * Four destinations, nothing else. The lesson tree used to live here, but
 * lessons are tiles on the page now, so the rail can be narrow and the content
 * gets the width back.
 */
export function Rail({ active, dueCount, onGo, onReset, onClose }: Props) {
  const { t } = useLang()

  return (
    <nav
      aria-label={t('rail.label')}
      className="w-[92px] flex-shrink-0 bg-vex-editor-2 border-r border-vex-border-soft flex flex-col items-center px-3 py-3.5 gap-1"
    >
      <div className="w-full flex items-center justify-between mb-3">
        <span className="w-[34px] h-[34px] rounded bg-vex-orange flex items-center justify-center text-black font-mono text-[15px] font-medium">
          @
        </span>
        {/* The drawer's own close control; the rail is always visible at lg+. */}
        <button
          onClick={onClose}
          aria-label={t('sidebar.hide')}
          className="tap-target lg:hidden text-vex-muted hover:text-vex-text transition-colors"
        >
          <Icon name="✕" size={15} />
        </button>
      </div>

      {ITEMS.map(item => {
        const on = active === item.id
        return (
          <button
            key={item.id}
            onClick={() => onGo(item.id)}
            aria-current={on ? 'page' : undefined}
            className={`relative w-full min-h-[56px] rounded flex flex-col items-center justify-center gap-1.5 transition-colors ${
              on ? 'bg-vex-surface text-vex-text' : 'text-vex-muted hover:bg-vex-surface/60 hover:text-vex-text'
            }`}
          >
            <Icon name={item.icon} size={18} className={on ? 'text-vex-orange' : ''} />
            <span className="text-[11px] leading-none">{t(item.label as Parameters<typeof t>[0])}</span>
            {item.id === 'review' && dueCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-3 w-[7px] h-[7px] rounded-full bg-vex-orange"
              />
            )}
          </button>
        )
      })}

      <div className="flex-grow" />

      <button
        onClick={onReset}
        className="tap-target w-full min-h-[44px] rounded text-[11px] text-vex-muted hover:text-vex-red transition-colors"
      >
        {t('rail.reset')}
      </button>
    </nav>
  )
}
