import { CircleCheck } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Button } from '@/components/ui/button'
import { MixedText } from '@/components/ui/mixed-text'
import type { Feedback } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

interface ResultBarProps {
  /** Null before the answer. Render the bar then, too: a screen reader reads a live region only when it was there before its text. */
  correct: boolean | null
  /** The Accepted Answer, shown after a wrong answer. */
  accepted?: ReactNode
  /** What stands in front of it, when it is not a whole answer. */
  acceptedLabel?: ReactNode
  /** For an answer that is neither correct nor wrong (`correct` is false then): what the bar says in place of the Accepted Answer. */
  neutral?: string
  /** The answer that the learner opened (`correct` is false then): not a mistake, so the bar is not red. */
  shown?: ReactNode
  /** A line below the result. */
  note?: string
  /** What goes on: the Next button, or a link. A picture of the bar has none, and is no live region. */
  children?: ReactNode
}

/** The result of an answer: green with "Correct", red with the Accepted Answer, or blue when it is neither, and the button that goes on. */
export function ResultBar({ correct, accepted, acceptedLabel = 'Accepted Answer', neutral, shown, note, children }: ResultBarProps) {
  const answered = correct !== null
  return (
    <div className={cn(answered && 'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg px-4.5 py-4', correct ? 'bg-correct-tint' : neutral ? 'bg-slot' : shown ? 'bg-panel' : answered && 'bg-wrong-tint')}>
      {correct && <CircleCheck aria-hidden="true" className="text-correct-edge size-8 shrink-0" />}
      <div role={children ? 'status' : undefined} className={cn(answered && 'min-w-0 text-xl leading-snug font-extrabold', answered && (note ? 'flex-[1_1_12rem]' : 'flex-[1_1_8rem]'))}>
        {correct && 'Correct'}
        {neutral}
        {shown && (
          <>
            Answer: <span className="text-2xl">{shown}</span>
          </>
        )}
        {correct === false && !neutral && !shown && (
          <span className="text-wrong [&_rt]:text-wrong [&_[data-slot=badge]]:text-wrong [&_[data-slot=badge]]:bg-card">
            {acceptedLabel}: <span className="text-2xl">{accepted}</span>
          </span>
        )}
        {note && <span className="text-ink-soft text-15 block leading-normal font-normal"> <MixedText text={note} /></span>}
      </div>
      {answered && children}
    </div>
  )
}

interface AnswerResultProps {
  feedback: Feedback | null
  proceed: () => void
  ref: Ref<HTMLDivElement>
  nextRef: Ref<HTMLButtonElement>
  /** The result stands below 4 choices, not in the place of the text field. */
  belowChoices?: boolean
  accepted?: ReactNode
  acceptedLabel?: ReactNode
  /** The result of an answer that is neither correct nor wrong. */
  neutral?: string
  /** The answer, for a learner who opened it. */
  shown?: ReactNode
}

/** The result bar with Next. While the hidden text field of a Typed question has the focus, Enter means Next, so Next shows the focus ring. */
export function AnswerResult({ feedback, proceed, ref, nextRef, belowChoices, accepted, acceptedLabel, neutral, shown }: AnswerResultProps) {
  return (
    <div ref={ref} className={cn(belowChoices && feedback && 'mt-4.5')}>
      <ResultBar correct={feedback?.correct ?? null} accepted={accepted} acceptedLabel={acceptedLabel} neutral={feedback?.neutral ? neutral : undefined} shown={feedback?.shown ? shown : undefined} note={feedback?.note}>
        <Button
          ref={nextRef}
          type="button"
          size="lg"
          className="outline-ring w-full min-w-30 text-lg outline-offset-2 group-has-[input:focus]/answer:outline-3 md:w-auto"
          onClick={proceed}
        >
          Next
        </Button>
      </ResultBar>
    </div>
  )
}
