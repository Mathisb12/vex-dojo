import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'
import { LogoMark } from './Logo'

interface Props {
  /** Mobile only — opens the rail drawer. */
  onOpenRail: () => void
}

/**
 * Phones only. On a wide screen the rail already carries the name and the
 * destinations, and each page has its own heading, so a bar on top would
 * only repeat them. XP, streak and level are gone: they taught nothing and
 * held the top of every screen.
 */
export function TopBar({ onOpenRail }: Props) {
  const { t } = useLang()

  return (
    <header className="lg:hidden flex items-center gap-3 px-5 py-3 border-b border-vex-border-faint flex-shrink-0">
      <button
        onClick={onOpenRail}
        aria-label={t('rail.label')}
        className="tap-target text-vex-muted hover:text-vex-text transition-colors"
      >
        <Icon name="☰" size={18} />
      </button>
      <LogoMark size={22} className="text-vex-text" />
      <span className="text-[12px] font-bold tracking-[0.28em]">VEX DOJO</span>
    </header>
  )
}
