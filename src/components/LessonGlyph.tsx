import type { ReactNode } from 'react'
import { Icon } from './Icon'

// A glyph has to say what the lesson is about, the way a Houdini shelf tool
// does. Where a generic icon cannot (a tube does not mean "vector"), the
// lesson gets its own drawing; everything else falls back to the icon set.
const DRAWN: Record<string, (dim: boolean) => ReactNode> = {
  // A wrangle node: input on top, output below.
  intro: dim => (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="3.5" r="2" fill={dim ? '#5C3C3E' : '#9E8384'} />
      <rect x="4" y="7" width="16" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 12h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="20.5" r="2" fill="currentColor" />
    </svg>
  ),
  // Houdini's axis triad: three components, three colours.
  'vector-intro': dim => (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" opacity={dim ? 0.35 : 1}>
      <path d="M9 17 L22 17" stroke="#FF453A" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M19 14 L22.5 17 L19 20" fill="none" stroke="#FF453A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 17 L9 4" stroke="#32D74B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M6 7 L9 3.5 L12 7" fill="none" stroke="#32D74B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 17 L3.5 22.5" stroke="#0A84FF" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="9" cy="17" r="1.8" fill="#fff" />
    </svg>
  ),
  // A slider.
  params: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12h18" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <path d="M3 12h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="15" cy="12" r="3.5" fill="currentColor" />
    </svg>
  ),
}

// Lessons whose subject is best said in code.
const TYPED: Record<string, string> = {
  variables: '1.0',
  attributes: '@P',
  arithmetic: '+=',
  'fit-remap': 'fit',
  'attr-creation': 'f@',
}

export function LessonGlyph({ lessonId, icon, dim = false }: { lessonId: string; icon: string; dim?: boolean }) {
  const drawn = DRAWN[lessonId]
  if (drawn) return <>{drawn(dim)}</>
  const typed = TYPED[lessonId]
  if (typed) return <span className="font-mono text-[13px] font-semibold">{typed}</span>
  return <Icon name={icon} size={19} />
}
