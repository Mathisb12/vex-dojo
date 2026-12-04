import { useState, useMemo, useEffect } from 'react'
import type { MCQExercise } from '../exercises/types'
import { useLang } from '../i18n/LanguageContext'
import { Eyebrow, PrimaryButton, Rich } from './LessonText'

interface Props {
  exercise: MCQExercise
  icon: string
  onComplete: (xp: number, clean: boolean) => void
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// A choice that is a line of code is set as code; a sentence stays a sentence.
const looksLikeCode = (s: string) =>
  !/\s/.test(s.trim()) || (/[;{}()@=\[\]]/.test(s) && !/\s[a-zà-ÿ]{4,}\s/i.test(s.replace(/`[^`]*`/g, '')))

const Check = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
)

/**
 * A question: one column, the choices as lines with their key (1–4). A wrong
 * pick stays marked so you can see what you chose; the right one turns green
 * and the reason sits directly under the choices.
 */
export function MCQQuestion({ exercise, onComplete }: Props) {
  const { t } = useLang()
  const [wrong, setWrong] = useState<Set<number>>(new Set())
  const [answered, setAnswered] = useState(false)
  const [lastWrong, setLastWrong] = useState<number | null>(null)
  const [shake, setShake] = useState(false)

  // Shuffle choice order once per exercise so the correct answer isn't always first
  const choices = useMemo(() => shuffle(exercise.choices), [exercise.id])
  // Any wrong pick before the right one means this was not recalled cleanly,
  // which sends the item back to the bottom review box.
  const missed = wrong.size > 0

  const handleSelect = (idx: number) => {
    if (answered || wrong.has(idx)) return
    if (choices[idx].correct) {
      setAnswered(true)
    } else {
      setWrong(prev => new Set(prev).add(idx))
      setLastWrong(idx)
      setShake(true)
      setTimeout(() => setShake(false), 450)
    }
  }

  // Number keys pick a choice.
  useEffect(() => {
    if (answered) return
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= choices.length) handleSelect(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const handleContinue = () => onComplete(exercise.xp, !missed)

  return (
    <div className={`max-w-[760px] xl:max-w-[840px] 2xl:max-w-[940px] mx-auto pt-8 sm:pt-14 pb-12 flex flex-col ${shake ? 'animate-[shake_0.4s_ease]' : ''}`}>
      <Eyebrow>{t('lesson.question')}</Eyebrow>
      <h1 className="m-0 mb-7 text-[26px] sm:text-[34px] 2xl:text-[40px] font-bold leading-[1.25] tracking-[-0.015em] text-pretty">
        <Rich text={exercise.title} />
      </h1>

      <div className="flex flex-col gap-2 mb-6">
        {choices.map((choice, idx) => {
          const isRight = answered && choice.correct
          const isWrong = wrong.has(idx)
          const faded = answered && !isRight && !isWrong
          const shell = isRight
            ? 'bg-vex-green-dim shadow-[inset_0_0_0_1.5px_#32D74B]'
            : isWrong
              ? 'bg-vex-red-dim shadow-[inset_0_0_0_1.5px_#FF453A]'
              : answered
                ? 'bg-[#1B1919]'
                // A choice has to read as a thing you press: lifted off the
                // background and outlined, brighter again under the pointer.
                : 'bg-[#221F20] shadow-[inset_0_0_0_1px_#332E2F] hover:bg-[#2C2829] hover:shadow-[inset_0_0_0_1px_#5A5354] cursor-pointer'
          const key = isRight
            ? 'bg-vex-green text-vex-bg'
            : isWrong ? 'bg-vex-red text-vex-bg' : 'bg-[#332E2F] text-vex-text-secondary'
          // "{1, 1, 1} — the value fills all three": code, then a gloss.
          const [head, ...rest] = choice.text.split(' — ')
          const gloss = rest.join(' — ')
          const code = looksLikeCode(head)
          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={answered || isWrong}
              className={`w-full flex items-center gap-4 min-h-[66px] px-6 py-3.5 rounded text-left transition-[background-color,box-shadow] duration-150 disabled:cursor-default ${shell}`}
            >
              <span className={`w-[26px] h-[26px] rounded-sm font-mono text-[13px] font-semibold flex items-center justify-center flex-shrink-0 ${key}`}>
                {idx + 1}
              </span>
              <span className={`flex-1 min-w-0 text-[17px] 2xl:text-[18px] ${faded ? 'text-vex-muted-2' : 'text-vex-text'}`}>
                {code ? <span className="font-mono">{head.replace(/`/g, '')}</span> : <Rich text={head} />}
                {gloss && <span className={faded ? '' : 'text-vex-muted'}> — <Rich text={gloss} /></span>}
              </span>
              {isRight && <Check color="#32D74B" />}
              {isWrong && <span className="text-[13px] font-semibold text-[#FF7B85] flex-shrink-0">{t('lesson.yourPick')}</span>}
            </button>
          )
        })}
      </div>

      {/* While still answering: why the last pick was wrong, if the data says */}
      {!answered && lastWrong !== null && (
        <div className="flex gap-3.5 px-5 py-4 rounded bg-vex-surface mb-6 animate-[slideIn_0.25s_ease-out]">
          <span className="w-[3px] rounded-sm bg-vex-red flex-shrink-0" />
          <p className="m-0 text-[15px] leading-[1.6] text-vex-text-secondary">
            {choices[lastWrong]?.explanation ? <Rich text={choices[lastWrong].explanation!} /> : t('mcq.tryAgain')}
          </p>
        </div>
      )}

      {answered && (
        <>
          <div className="flex gap-3.5 px-5 py-4 rounded bg-vex-surface mb-9 animate-[slideIn_0.3s_ease-out]">
            <span className={`w-[3px] rounded-sm flex-shrink-0 ${missed ? 'bg-vex-red' : 'bg-vex-green'}`} />
            <p className="m-0 text-[15px] leading-[1.6] text-vex-text-secondary text-pretty">
              <Rich text={exercise.explanation} />
            </p>
          </div>
          <PrimaryButton
            label={t('lesson.continue')}
            onClick={handleContinue}
            enterKey
            hint={missed ? <span className="text-[13px] text-vex-muted-2">{t('lesson.comesBack')}</span> : undefined}
          />
        </>
      )}
    </div>
  )
}
