import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'

interface Props {
  title: string
  xp: number
  streak: number
  level: number
  /** Mobile only — opens the rail drawer. */
  onOpenRail: () => void
}

/**
 * Identity and running totals, shared by every view so they do not get
 * re-invented per screen. The page's own heading stays in the page.
 */
export function TopBar({ title, xp, streak, level, onOpenRail }: Props) {
  const { t, lang, toggleLang } = useLang()

  return (
    <header className="flex flex-wrap items-center gap-3 px-5 sm:px-8 py-3 border-b border-vex-border-soft flex-shrink-0">
      <button
        onClick={onOpenRail}
        aria-label={t('rail.label')}
        className="tap-target lg:hidden text-vex-muted hover:text-vex-text transition-colors"
      >
        <Icon name="☰" size={18} />
      </button>

      <h1 className="text-[17px] font-semibold text-vex-text tracking-tight">{title}</h1>

      <div className="flex-grow" />

      <div className="flex items-center gap-2 text-[13px] text-vex-muted">
        <span className="font-mono text-vex-text">{xp.toLocaleString('fr-FR')}</span> XP
        <span className="text-vex-muted-4">·</span>
        <span className="inline-flex items-center gap-1.5">
          <Icon name="🔥" size={13} className="text-vex-orange" />
          <span className="font-mono text-vex-text">{streak}</span>
        </span>
        <span className="text-vex-muted-4">·</span>
        <span>{t('app.level')} <span className="font-mono text-vex-text">{level}</span></span>
      </div>

      <div className="flex items-center rounded border border-vex-border overflow-hidden" role="group" aria-label="Langue">
        <button
          onClick={() => lang !== 'fr' && toggleLang()}
          aria-pressed={lang === 'fr'}
          className={`tap-target px-2.5 py-1 text-xs transition-colors ${
            lang === 'fr' ? 'bg-vex-orange text-black font-semibold' : 'text-vex-muted hover:text-vex-text'
          }`}
        >
          FR
        </button>
        <button
          onClick={() => lang !== 'en' && toggleLang()}
          aria-pressed={lang === 'en'}
          className={`tap-target px-2.5 py-1 text-xs transition-colors ${
            lang === 'en' ? 'bg-vex-orange text-black font-semibold' : 'text-vex-muted hover:text-vex-text'
          }`}
        >
          EN
        </button>
      </div>
    </header>
  )
}
