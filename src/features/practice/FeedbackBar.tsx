import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function FeedbackBar({ correct, children, className }: { correct: boolean; children?: ReactNode; className?: string }) {
  return (
    // role="alert": the bar is inserted after an answer, and not every screen reader announces an inserted role="status".
    <div role="alert" className={cn('flex flex-wrap items-baseline gap-x-2 rounded-md px-4 py-2.5 font-semibold', correct ? 'bg-correct-tint text-correct' : 'bg-wrong-tint text-wrong', className)}>
      {correct && <span>Correct</span>}
      {children && <span>{children}</span>}
    </div>
  )
}
