import { Fragment, useEffect, type ReactNode } from 'react'

// Shared pieces for the lesson screens: one way to set code inside prose, one
// way to colour VEX, one primary button.

const CODE_PILL = 'font-mono text-[0.9em] bg-[#2A2627] text-vex-text rounded-sm px-1.5 py-px'

/** `code` and **bold** inside a line of prose. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`') && p.endsWith('`')) return <code key={i} className={CODE_PILL}>{p.slice(1, -1)}</code>
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i} className="font-semibold text-vex-text">{p.slice(2, -2)}</strong>
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

const CODE_TOKEN = /(`[^`]+`|@?[A-Za-z_]\w*\([^)]*\)|@\w+|\{\})/g

/**
 * Prose whose code needs no backticks: calls like chf("amp"), attributes like
 * @Cd and {} are picked out and set in the mono. Used by the step lessons.
 */
export function AutoCode({ text, pill = true }: { text: string; pill?: boolean }) {
  const parts = text.split(CODE_TOKEN)
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null
        if (i % 2 === 1) {
          const code = p.replace(/`/g, '')
          return pill
            ? <code key={i} className={CODE_PILL}>{code}</code>
            : <code key={i} className="font-mono text-[0.92em] text-vex-text-secondary">{code}</code>
        }
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

/** Paragraphs and "- " bullets from a body string. */
export function RichBody({ text, className = '' }: { text: string; className?: string }) {
  const blocks = text.split(/\n{2,}/)
  return (
    <div className={`flex flex-col gap-3.5 ${className}`}>
      {blocks.map((block, i) => {
        const lines = block.split('\n')
        if (lines.every(l => l.startsWith('- '))) {
          return (
            <ul key={i} className="flex flex-col gap-1.5">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2.5">
                  <span className="mt-[0.6em] w-1 h-1 rounded-full bg-vex-muted-2 flex-shrink-0" />
                  <span><Rich text={l.slice(2)} /></span>
                </li>
              ))}
            </ul>
          )
        }
        return <p key={i} className="m-0 text-pretty">{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}<Rich text={l} /></Fragment>)}</p>
      })}
    </div>
  )
}

/**
 * A heading in capitals, with its code left alone: VEX is case-sensitive, so
 * SET() would be a different (and nonexistent) function. Code is set in the
 * mono, whose round parentheses also read better than the display face's.
 */
export function CapsTitle({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(`[^`]+`|@?\w+\(\)|@\w+|\{\})/g)
  return (
    <h1 className={`m-0 font-extrabold leading-[1.08] tracking-[-0.01em] text-balance ${className}`}>
      {parts.map((p, i) => {
        if (!p) return null
        const isCode = /^(`[^`]+`|@?\w+\(\)|@\w+|\{\})$/.test(p)
        if (isCode) {
          return <span key={i} className="font-mono font-semibold tracking-normal text-[0.86em]">{p.replace(/`/g, '')}</span>
        }
        return <Fragment key={i}>{p.toUpperCase()}</Fragment>
      })}
    </h1>
  )
}

// Houdini's VEX editor palette, by role (rounded, not copied to the digit).
const SYN = {
  plain: '#C2C4C9',
  string: '#7FAE7E',
  comment: '#7E8188',
  fn: '#8E8EC8',
  type: '#96D2EA',
  keyword: '#6A9CC4',
  number: '#EBBE55',
  variable: '#C895CC',
}
const TYPES = new Set(['int', 'float', 'vector', 'vector2', 'vector4', 'matrix', 'matrix2', 'matrix3', 'string', 'void', 'dict'])
const KEYWORDS = new Set(['if', 'else', 'for', 'foreach', 'while', 'do', 'return', 'break', 'continue', 'export', 'const', 'function'])

/** One line of VEX in Houdini's editor colours. */
export function VexLine({ line }: { line: string }) {
  if (line.trimStart().startsWith('//')) return <span style={{ color: SYN.comment }}>{line}</span>
  const parts = line.split(/(\/\/.*$|"[^"]*"|[a-z0-9]?@\w+|\b\d*\.?\d+\b|\b[A-Za-z_]\w*\b)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null
        const c =
          p.startsWith('//') ? SYN.comment
          : p.startsWith('"') ? SYN.string
          : /^[a-z0-9]?@\w+$/.test(p) ? SYN.variable
          : /^\.?\d/.test(p) ? SYN.number
          : TYPES.has(p) ? SYN.type
          : KEYWORDS.has(p) ? SYN.keyword
          // A name followed by "(" is a call: the next piece starts with it.
          : /^[A-Za-z_]\w*$/.test(p) && /^\s*\(/.test(parts[i + 1] ?? '') ? SYN.fn
          : null
        return c ? <span key={i} style={{ color: c }}>{p}</span> : <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

export function VexBlock({ code, className = '' }: { code: string; className?: string }) {
  return (
    <pre className={`m-0 bg-[#1B1919] rounded px-6 py-5 font-mono text-[15px] 2xl:text-[16px] leading-[1.8] text-[#C2C4C9] overflow-x-auto ${className}`}>
      {code.split('\n').map((l, i) => <div key={i}><VexLine line={l} /></div>)}
    </pre>
  )
}

/** The lesson's eyebrow: what kind of step this is, in the accent. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-[12px] font-bold tracking-[0.14em] text-vex-orange mb-3.5">{children}</div>
}

/** White button, dark label: the one action on the screen. Enter triggers it. */
export function PrimaryButton({
  label,
  onClick,
  disabled = false,
  enterKey = false,
  hint,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  enterKey?: boolean
  hint?: ReactNode
}) {
  useEffect(() => {
    if (!enterKey || disabled) return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(el.tagName) || el.isContentEditable)) return
      if (e.key === 'Enter') { e.preventDefault(); onClick() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enterKey, disabled, onClick])

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        onClick={onClick}
        disabled={disabled}
        className="inline-flex items-center gap-2.5 min-h-[48px] px-[26px] rounded bg-vex-text text-vex-bg text-[14px] font-extrabold tracking-[0.08em] hover:opacity-90 active:translate-y-px transition-[opacity,transform] disabled:opacity-35 disabled:cursor-not-allowed disabled:active:translate-y-0"
      >
        {label}
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      </button>
      {hint}
    </div>
  )
}
