import type { LearnCard } from '../exercises/types'
import { useLang } from '../i18n/LanguageContext'
import { WrangleParamDiagram } from './WrangleParamDiagram'
import { RampDiagram } from './RampDiagram'
import { CapsTitle, Eyebrow, PrimaryButton, Rich, RichBody, VexBlock } from './LessonText'

const VISUAL_COMPONENTS: Partial<Record<NonNullable<LearnCard['visual']>, () => JSX.Element>> = {
  'wrangle-params': WrangleParamDiagram,
  ramp: RampDiagram,
}

interface Props {
  card: LearnCard
  onContinue: () => void
  current: number
  total: number
}

/**
 * A lesson card: one column, nothing beside it. Title in capitals, the body,
 * the code that shows it, the key points as short lines, and one line on
 * where it turns up in production.
 */
export function LearnCardView({ card, onContinue, current, total }: Props) {
  const { t } = useLang()
  const Diagram = card.visual ? VISUAL_COMPONENTS[card.visual] : undefined

  return (
    <div className="max-w-[680px] 2xl:max-w-[760px] mx-auto pt-8 sm:pt-14 pb-12 flex flex-col animate-[slideIn_0.3s_ease-out]">
      <Eyebrow>{t('lesson.theory')} · {current} / {total}</Eyebrow>
      <CapsTitle text={card.title} className="text-[30px] sm:text-[38px] 2xl:text-[44px] mb-7" />

      <RichBody text={card.body} className="text-[17px] 2xl:text-[19px] leading-[1.6] text-vex-text-secondary mb-9" />

      {card.codeExample && <VexBlock code={card.codeExample} className="mb-8" />}

      {Diagram && (
        <div className="bg-vex-surface rounded p-3 mb-8">
          <Diagram />
        </div>
      )}

      {card.keyPoints && card.keyPoints.length > 0 && (
        <ul className="mb-8 bg-vex-surface rounded overflow-hidden">
          {card.keyPoints.map((pt, i) => (
            <li key={i} className={`flex items-start gap-3.5 px-5 py-3.5 text-[15px] leading-[1.5] ${i > 0 ? 'border-t border-vex-border-soft' : ''}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#32D74B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-[3px] flex-shrink-0"><path d="M20 6 9 17l-5-5" /></svg>
              <span className="text-vex-text"><Rich text={pt} /></span>
            </li>
          ))}
        </ul>
      )}

      {card.inProduction && (
        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-4 sm:items-baseline mb-10">
          <span className="text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 flex-shrink-0">{t('lesson.inProd')}</span>
          <span className="text-[15px] leading-[1.55] text-vex-muted"><Rich text={card.inProduction} /></span>
        </div>
      )}

      <PrimaryButton
        label={t('lesson.continue')}
        onClick={onContinue}
        enterKey
        hint={<span className="hidden sm:inline font-mono text-[12px] text-vex-muted-2">{t('lesson.enter')}</span>}
      />
    </div>
  )
}
