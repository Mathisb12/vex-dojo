import { useMemo, useState } from 'react'
import { useLang } from '../i18n/LanguageContext'
import { CODEX, CODEX_CATEGORIES, codexHaystack, type CodexCat, type CodexFn } from './entries'
import { AutoCode, Eyebrow, VexBlock } from '../components/LessonText'

/** Highlights the matched run of characters so a search result explains itself. */
function Mark({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>
  const i = text.toLowerCase().indexOf(q)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-vex-orange/30 text-vex-text rounded-sm px-0.5">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

// One label style for the whole page, the lessons' eyebrow in grey.
const LABEL = 'text-[11px] font-bold tracking-[0.14em] uppercase text-vex-muted-2'

// Two faces only: Inter Tight for everything you read, the mono for code.
function FnCard({ fn, q, onJump }: { fn: CodexFn; q: string; onJump: (name: string) => void }) {
  const { t } = useLang()
  return (
    <div id={`codex-${fn.name}`} className="bg-vex-surface rounded p-5 flex flex-col gap-3 scroll-mt-28">
      <div className="flex items-baseline gap-3 flex-wrap">
        <code className="font-mono font-semibold text-[16px] text-vex-text">
          <Mark text={fn.name} q={q} />
        </code>
        {!fn.run && (
          <span title={t('codex.refOnlyHint')} className="text-[12px] text-vex-muted-2 bg-vex-button rounded-sm px-2 py-0.5">
            {t('codex.refOnly')}
          </span>
        )}
      </div>

      <code className="font-mono text-[13px] text-vex-muted-2 break-all -mt-1">{fn.sig}</code>

      <p className="m-0 text-[15px] leading-[1.55] text-vex-text-secondary text-pretty"><AutoCode text={fn.fr} pill={false} /></p>

      <div className="flex flex-col gap-1">
        <span className={LABEL}>{t('codex.when')}</span>
        <p className="m-0 text-[15px] leading-[1.55] text-vex-muted text-pretty"><AutoCode text={fn.when} pill={false} /></p>
      </div>

      {fn.ex && <VexBlock code={fn.ex} className="!text-[13px] !px-4 !py-3" />}

      {fn.see && fn.see.length > 0 && (
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className={LABEL}>{t('codex.seeAlso')}</span>
          {fn.see.map(s => (
            <button
              key={s}
              onClick={() => onJump(s)}
              className="font-mono text-[13px] text-vex-text-secondary hover:text-vex-text underline decoration-vex-muted-4 underline-offset-4 hover:decoration-vex-text"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * The Codex — a VEX reference in French, which does not exist anywhere else.
 * Signatures come from Houdini's own compiler dump rather than being retyped,
 * and each entry says plainly whether this site's sandbox can run it.
 */
export function Codex() {
  const { t } = useLang()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<CodexCat | 'all'>('all')

  const query = q.trim().toLowerCase()

  const results = useMemo(() => {
    let list = CODEX
    if (cat !== 'all') list = list.filter(f => f.cat === cat)
    if (query) list = list.filter(f => codexHaystack(f).includes(query))
    return list
  }, [query, cat])

  // Searching across everything is more useful than staying inside a category,
  // so typing a query that the current category cannot satisfy widens it.
  const grouped = useMemo(() => {
    const by = new Map<CodexCat, CodexFn[]>()
    for (const f of results) {
      const arr = by.get(f.cat) ?? []
      arr.push(f)
      by.set(f.cat, arr)
    }
    return CODEX_CATEGORIES.filter(c => by.has(c.id)).map(c => ({ cat: c, fns: by.get(c.id)! }))
  }, [results])

  const jump = (name: string) => {
    setCat('all')
    setQ('')
    // Let the full list render before scrolling to the target.
    requestAnimationFrame(() => {
      document.getElementById(`codex-${name}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  const runnable = CODEX.filter(f => f.run).length

  const chip = (active: boolean) =>
    `px-3 py-1.5 rounded-sm text-[14px] transition-colors ${active ? 'bg-vex-button text-vex-text' : 'text-vex-muted hover:text-vex-text'}`

  return (
    <div className="flex-1 overflow-y-auto px-5 sm:px-10">
      <div className="max-w-[960px] mx-auto pt-12 sm:pt-16 pb-16 flex flex-col gap-8">
        <div>
          <Eyebrow>{t('codex.eyebrow')}</Eyebrow>
          <h1 className="m-0 mb-4 text-[36px] sm:text-[48px] font-extrabold leading-[1.05] tracking-[-0.01em] uppercase">{t('codex.title')}</h1>
          <p className="m-0 text-[17px] leading-[1.55] text-vex-muted max-w-[62ch] text-pretty">{t('codex.subtitle')}</p>
        </div>

        <div className="flex flex-col gap-3 sticky top-0 bg-vex-bg/95 backdrop-blur-sm py-4 -my-2 z-10">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder={t('codex.search')}
            aria-label={t('codex.search')}
            spellCheck={false}
            className="w-full bg-vex-surface rounded px-4 py-3 text-[16px] text-vex-text placeholder:text-vex-muted-2 focus:outline-none focus:shadow-[inset_0_0_0_1px_#5A5354]"
          />
          <div className="flex gap-1 flex-wrap">
            <button onClick={() => setCat('all')} className={chip(cat === 'all')}>
              {t('codex.all')} <span className="text-vex-muted-2">{CODEX.length}</span>
            </button>
            {CODEX_CATEGORIES.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)} className={chip(cat === c.id)}>{c.label}</button>
            ))}
          </div>
        </div>

        {results.length === 0 ? (
          <p className="m-0 text-[15px] text-vex-muted py-8 text-center">{t('codex.noResults')}</p>
        ) : (
          grouped.map(({ cat: c, fns }) => (
            <section key={c.id} className="flex flex-col gap-4">
              <div className="flex items-baseline gap-4 flex-wrap">
                <h2 className="m-0 text-[22px] font-extrabold uppercase tracking-[0.01em]">{c.label}</h2>
                <span className="text-[14px] text-vex-muted-2">{c.blurb}</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {fns.map(f => <FnCard key={f.name} fn={f} q={query} onJump={jump} />)}
              </div>
            </section>
          ))
        )}

        <p className="m-0 text-[13px] leading-[1.55] text-vex-muted-2 text-pretty">
          {t('codex.footnote')} · {runnable}/{CODEX.length} {t('codex.runnableCount')}
        </p>
      </div>
    </div>
  )
}
