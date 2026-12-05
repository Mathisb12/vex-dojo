import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { PATHS, seoTitle } from '../seo/staticPage'
import { UI_STRINGS, type Lang, type UIKey } from './ui'

const STORAGE_KEY = 'vex-dojo-lang'

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  toggleLang: () => void
  t: (key: UIKey) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

// The site has one address per language (/ and /fr/). A link to /fr/ always
// opens in French; / opens in the saved choice, else English, and the address
// then follows the language.
const onSitePage = () =>
  typeof location !== 'undefined' && location.protocol.startsWith('http') &&
  (location.pathname === '/' || /^\/fr\/?$/.test(location.pathname))

function loadLang(): Lang {
  if (onSitePage() && location.pathname.startsWith('/fr')) return 'fr'
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'en' || stored === 'fr') return stored
  } catch { /* ignore */ }
  return 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang)

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try { localStorage.setItem(STORAGE_KEY, next) } catch { /* ignore */ }
  }, [])

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'fr' : 'en')
  }, [lang, setLang])

  // Keep the address, <html lang> and the tab title in step with the language.
  useEffect(() => {
    document.documentElement.lang = lang
    if (!onSitePage()) return
    document.title = seoTitle(lang)
    if (location.pathname !== PATHS[lang]) history.replaceState(history.state, '', PATHS[lang] + location.search + location.hash)
  }, [lang])

  const t = useCallback((key: UIKey) => UI_STRINGS[lang][key] ?? UI_STRINGS.en[key] ?? key, [lang])

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, setLang, toggleLang, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used within LanguageProvider')
  return ctx
}
