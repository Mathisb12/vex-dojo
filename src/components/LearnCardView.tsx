import type { LearnCard } from '../exercises/types'
import { useLang } from '../i18n/LanguageContext'
import { WrangleParamDiagram } from './WrangleParamDiagram'
import { RampDiagram } from './RampDiagram'
import { DistanceDiagram } from './DistanceDiagram'
import { AutoCode, CapsTitle, Eyebrow, PrimaryButton, Rich, RichBody, VexBlock, VexLine } from './LessonText'

const VISUAL_COMPONENTS: Partial<Record<NonNullable<LearnCard['visual']>, () => JSX.Element>> = {
  'wrangle-params': WrangleParamDiagram,
  ramp: RampDiagram,
  distance: DistanceDiagram,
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
export function LearnCardView(props: Props) {
  return props.card.lead !== undefined ? <StepView {...props} /> : <LongCardView {...props} />
}

/**
 * One idea per screen: the title says it, one or two sentences explain it,
 * a few lines of code show it right and wrong.
 */
function StepView({ card, onContinue, current, total }: Props) {
  const { t } = useLang()
  const Diagram = card.visual ? VISUAL_COMPONENTS[card.visual] : undefined

  return (
    <div className="max-w-[760px] xl:max-w-[840px] 2xl:max-w-[940px] mx-auto pt-10 sm:pt-20 pb-12 flex flex-col animate-[slideIn_0.3s_ease-out]">
      <Eyebrow>{t('lesson.theory')} · {current} / {total}</Eyebrow>
      <CapsTitle text={card.title} className="text-[30px] sm:text-[38px] 2xl:text-[44px] mb-5" />

      <p className="m-0 text-[18px] 2xl:text-[20px] leading-[1.55] text-vex-text-secondary text-pretty mb-9 max-w-[60ch]">
        <AutoCode text={card.lead ?? ''} />
      </p>

      {card.codeExample && <VexBlock code={card.codeExample} className="mb-9" />}

      {card.rules && card.rules.length > 0 && (
        <ul className="mb-9 bg-[#1B1919] rounded overflow-hidden">
          {card.rules.map((r, i) => (
            <li
              key={i}
              className={`flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-1 px-5 min-h-[52px] py-2.5 ${i > 0 ? 'border-t border-[#292626]' : ''}`}
            >
              <RuleMark ok={r.ok} />
              <code
                className={`font-mono text-[15px] whitespace-pre flex-shrink-0 ${
                  r.ok === false ? 'line-through decoration-vex-red/60 decoration-[1.5px] opacity-80' : ''
                }`}
              >
                <VexLine line={r.code} />
              </code>
              <span className="w-full sm:w-auto sm:ml-auto pl-8 sm:pl-4 sm:text-right text-[14px] leading-[1.4] text-vex-muted">
                <AutoCode text={r.note} pill={false} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {Diagram && (
        <div className="bg-vex-surface rounded p-3 mb-9">
          <Diagram />
        </div>
      )}

      {card.inProduction && (
        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-4 sm:items-baseline mb-10">
          <span className="text-[12px] font-bold tracking-[0.14em] text-vex-muted-2 flex-shrink-0">{t('lesson.inProd')}</span>
          <span className="text-[15px] leading-[1.55] text-vex-muted"><AutoCode text={card.inProduction} pill={false} /></span>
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

function RuleMark({ ok }: { ok?: boolean }) {
  if (ok === true) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#32D74B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-label="✓" className="flex-shrink-0"><path d="M20 6 9 17l-5-5" /></svg>
    )
  }
  if (ok === false) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF453A" strokeWidth="2.8" strokeLinecap="round" aria-label="✗" className="flex-shrink-0"><path d="M18 6 6 18M6 6l12 12" /></svg>
    )
  }
  return <span className="w-4 flex-shrink-0 flex justify-center" aria-hidden="true"><span className="w-1 h-1 rounded-full bg-vex-muted-2" /></span>
}

function LongCardView({ card, onContinue, current, total }: Props) {
  const { t } = useLang()
  const Diagram = card.visual ? VISUAL_COMPONENTS[card.visual] : undefined

  return (
    <div className="max-w-[760px] xl:max-w-[840px] 2xl:max-w-[940px] mx-auto pt-8 sm:pt-14 pb-12 flex flex-col animate-[slideIn_0.3s_ease-out]">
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
