import { X } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { doneCount } from '@/engine'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

// What the four question screens share: a question about a Word, a Particle Question, a JLPT Drill question and a Say It question.

type Engine = ReturnType<typeof useQuizEngine>

const REPORT_URL = 'https://github.com/Wijaya-Putra/dekita/issues/new'

interface QuestionScreenProps {
  engine: Engine
  ref: Ref<HTMLElement>
  /** Room for a passage beside its question. */
  wide?: boolean
  /** Shown in front of "Report a problem". */
  note?: ReactNode
  /** A report names the exact question: its subject, and what the learner sees, line by line. */
  report: { subject: string; lines: string[] }
  children: ReactNode
}

/** The page of one question: the progress and End session above it, and "Report a problem" below it. */
export function QuestionScreen({ engine, ref, wide, note, report: { subject, lines }, children }: QuestionScreenProps) {
  const newIssue = new URLSearchParams({ title: `Problem with ${subject}`, body: [...lines, '', 'What is wrong:'].join('\n') })
  return (
    <main ref={ref} className={cn('mx-auto w-full px-4 pt-3 md:px-6 md:pt-6', wide ? 'max-w-page' : 'max-w-quiz')}>
      <QuizHeader session={engine.session!} onEnd={engine.endSession} />
      <LastAnswer engine={engine} />
      {children}
      <div className="text-muted-foreground text-15 mt-6.5 flex flex-wrap gap-x-6 gap-y-2">
        {note}
        <a href={`${REPORT_URL}?${newIssue}`} target="_blank" rel="noreferrer" className="py-2 underline underline-offset-4">
          Report a problem
        </a>
      </div>
    </main>
  )
}

/** The End-session button, the progress bar and "3 of 10 done". */
function QuizHeader({ session, onEnd }: { session: NonNullable<Engine['session']>; onEnd: () => void }) {
  const done = `${doneCount(session)} of ${session.totalQuestions} done`
  return (
    <div className="flex items-center gap-3.5">
      <Button variant="ghost" className="-ml-3 size-11 px-0" onClick={onEnd} aria-label="End session" title="End session">
        <X className="size-5.5" strokeWidth={2.5} />
      </Button>
      <Progress value={(doneCount(session) / session.totalQuestions) * 100} className="flex-1" aria-label="Progress" aria-valuetext={done} />
      <span className="text-muted-foreground text-15 shrink-0 tabular-nums">{done}</span>
    </div>
  )
}

/** With automatic next, a right answer shows no result bar, so this says it to a screen reader. The count makes each text new. */
function LastAnswer({ engine: { options, session, feedback, sayItQuestion } }: { engine: Engine }) {
  // Say It always shows its result.
  if (sayItQuestion || !options.flags.go_to_next_question) return null
  return (
    <p role="status" aria-label="Last answer" className="sr-only">
      {!feedback && session?.log.at(-1)?.outcome === 'correct' && `Correct. ${doneCount(session)} of ${session.totalQuestions} done.`}
    </p>
  )
}
