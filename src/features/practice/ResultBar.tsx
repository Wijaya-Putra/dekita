import { CircleCheck } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Button } from '@/components/ui/button'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

interface ResultBarProps {
  /** Null before the answer. Render the bar then, too: a screen reader reads a live region only when it was there before its text. */
  correct: boolean | null
  /** The Accepted Answer, shown after a wrong answer. */
  accepted: ReactNode
  /** What goes on: the Next button, or a link. A picture of the bar has none, and is no live region. */
  children?: ReactNode
}

/** The result of an answer: green with "Correct", or red with the Accepted Answer, and the button that goes on. */
export function ResultBar({ correct, accepted, children }: ResultBarProps) {
  const answered = correct !== null
  return (
    <div className={cn(answered && 'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg px-4.5 py-4', correct ? 'bg-correct-tint' : answered && 'bg-wrong-tint')}>
      {correct && <CircleCheck aria-hidden="true" className="text-correct-edge size-8 shrink-0" />}
      <div role={children ? 'status' : undefined} className={cn(answered && 'min-w-0 flex-[1_1_13.75rem] text-xl leading-snug font-extrabold')}>
        {correct && 'Correct'}
        {correct === false && (
          <span className="text-wrong [&_rt]:text-wrong [&_[data-slot=badge]]:text-wrong [&_[data-slot=badge]]:bg-card">
            Accepted Answer: <span className="text-2xl">{accepted}</span>
          </span>
        )}
      </div>
      {answered && children}
    </div>
  )
}

interface AnswerResultProps {
  engine: Pick<ReturnType<typeof useQuizEngine>, 'feedback' | 'proceed'>
  ref: Ref<HTMLDivElement>
  nextRef: Ref<HTMLButtonElement>
  /** The result stands below 4 choices, not in the place of the text field. */
  belowChoices: boolean
  accepted: ReactNode
}

/** The result bar with Next. While the hidden text field of a Typed question has the focus, Enter means Next, so Next shows the focus ring. */
export function AnswerResult({ engine: { feedback, proceed }, ref, nextRef, belowChoices, accepted }: AnswerResultProps) {
  return (
    <div ref={ref} className={cn(belowChoices && feedback && 'mt-4.5')}>
      <ResultBar correct={feedback?.correct ?? null} accepted={accepted}>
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
