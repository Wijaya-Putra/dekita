import { CircleCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ResultBarProps {
  /** Null before the answer. Render the bar then, too: a screen reader reads a live region only when it was there before its text. */
  correct: boolean | null
  /** The Accepted Answer, shown after a wrong answer. */
  accepted: ReactNode
  /** What goes on: the Next button, or a link. */
  children: ReactNode
}

/** The result of an answer: green with "Correct", or red with the Accepted Answer, and the button that goes on. */
export function ResultBar({ correct, accepted, children }: ResultBarProps) {
  const answered = correct !== null
  return (
    <div className={cn(answered && 'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg px-4.5 py-4', correct ? 'bg-correct-tint' : answered && 'bg-wrong-tint')}>
      {correct && <CircleCheck aria-hidden="true" className="text-correct-edge size-8 shrink-0" />}
      <div role="status" className={cn(answered && 'min-w-0 flex-[1_1_13.75rem] text-xl leading-snug font-extrabold')}>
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
