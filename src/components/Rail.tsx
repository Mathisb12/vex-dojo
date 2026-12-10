import type { ReactNode } from 'react'
import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'
import { LogoMark } from './Logo'

export type Destination = 'path' | 'review' | 'playground' | 'codex'

interface Props {
  active: Destination
  dueCount: number
  onGo: (d: Destination) => void
  onReset: () => void
  /** Mobile drawer only — closes the overlay; invisible at lg+. */
  onClose: () => void
}

// Drawn here rather than taken from the icon set: each one has to say what
// the destination is at 20px, and review in particular is a stack of cards
// (things coming back), not a refresh arrow.
const GLYPHS: Record<Destination, ReactNode> = {
  path: (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" />
    </svg>
  ),
  review: (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
      <rect x="7" y="3" width="13" height="15" rx="2" />
      <path d="M4 7v12a2 2 0 0 0 2 2h10" strokeLinecap="round" />
    </svg>
  ),
  playground: (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3v6l-5 9a3 3 0 0 0 2.6 4.5h10.8A3 3 0 0 0 20 18l-5-9V3" /><path d="M8 3h8" />
    </svg>
  ),
  codex: (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2.5z" /><path d="M8 7h7" />
    </svg>
  ),
}

const ITEMS: { id: Destination; label: string }[] = [
  { id: 'path', label: 'rail.path' },
  { id: 'review', label: 'rail.review' },
  { id: 'playground', label: 'rail.playground' },
  { id: 'codex', label: 'rail.codex' },
]

/**
 * Four destinations, each with its name under it — a row of bare glyphs makes
 * people guess. The active one sits in a red pill, the way Houdini marks the
 * current tab.
 */
export function Rail({ active, dueCount, onGo, onReset, onClose }: Props) {
  const { t, lang, toggleLang } = useLang()

  return (
    <nav
      aria-label={t('rail.label')}
      className="w-[88px] 2xl:w-[100px] h-full flex-shrink-0 bg-vex-editor-2 border-r border-vex-border-faint flex flex-col items-center pt-5 pb-3 gap-1"
    >
      <button
        onClick={onClose}
        aria-label={t('sidebar.hide')}
        className="tap-target lg:hidden self-end mr-2 -mt-2 mb-1 text-vex-muted-2 hover:text-vex-text transition-colors"
      >
        <Icon name="✕" size={15} />
      </button>

      <button
        onClick={() => onGo('path')}
        className="flex flex-col items-center gap-[5px] mb-6 text-vex-text"
        aria-label="VEX Dojo"
      >
        <LogoMark size={30} className="2xl:w-[36px] 2xl:h-[36px]" />
        <span className="text-[11px] font-bold tracking-[0.28em] leading-[1.2] text-center pl-[0.28em]">
          VEX<br />DOJO
        </span>
      </button>

      {ITEMS.map(item => {
        const on = active === item.id
        return (
          <button
            key={item.id}
            onClick={() => onGo(item.id)}
            aria-current={on ? 'page' : undefined}
            className={`group w-[72px] 2xl:w-[84px] pt-2 pb-[7px] rounded flex flex-col items-center gap-1.5 transition-colors ${
              on ? 'text-vex-text' : 'text-vex-muted hover:bg-vex-panel-2 hover:text-vex-text'
            }`}
          >
            <span
              className={`relative w-11 h-8 2xl:w-12 2xl:h-9 rounded flex items-center justify-center ${
                on ? 'bg-vex-orange-dark' : ''
              }`}
            >
              {GLYPHS[item.id]}
              {item.id === 'review' && dueCount > 0 && (
                <span className="absolute -top-[3px] right-0 min-w-[18px] h-4 px-1 rounded-sm bg-[#E5303F] text-white font-mono text-[11px] font-semibold leading-4 text-center">
                  {dueCount > 99 ? '99+' : dueCount}
                </span>
              )}
            </span>
            <span className="text-[10px] 2xl:text-[11px] font-normal leading-none">{t(item.label as Parameters<typeof t>[0])}</span>
          </button>
        )
      })}

      <div className="flex-grow" />

      <div className="flex rounded overflow-hidden border border-vex-border-soft mb-1" role="group" aria-label={t('a11y.language')}>
        {(['fr', 'en'] as const).map(l => (
          <button
            key={l}
            onClick={() => lang !== l && toggleLang()}
            aria-pressed={lang === l}
            className={`tap-target px-2 py-1 text-[11px] font-semibold uppercase transition-colors ${
              lang === l ? 'bg-vex-text text-vex-bg' : 'text-vex-muted-2 hover:text-vex-text'
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      <button
        onClick={onReset}
        className="tap-target w-full min-h-[36px] text-[10px] text-vex-muted-2 hover:text-vex-red transition-colors"
      >
        {t('rail.reset')}
      </button>
    </nav>
  )
}
