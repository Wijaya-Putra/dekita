import { X } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ResultBar } from '@/features/practice/ResultBar'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

// What the three question screens share: a question about a Word, a Particle Question and a JLPT Drill question.

type Engine = ReturnType<typeof useQuizEngine>

const REPORT_URL = 'https://github.com/Wijaya-Putra/jp-verb-quiz/issues/new'

/** What opens over the page, such as the sound settings: its keys are its own, not the quiz's. */
export const OVERLAYS = '[role=dialog], [role=menu], [role=listbox]'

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
  const done = `${session.masteredCount} of ${session.totalQuestions} done`
  return (
    <div className="flex items-center gap-3.5">
      <Button variant="ghost" className="-ml-3 size-11 px-0" onClick={onEnd} aria-label="End session" title="End session">
        <X className="size-5.5" strokeWidth={2.5} />
      </Button>
      <Progress value={(session.masteredCount / session.totalQuestions) * 100} className="flex-1" aria-label="Progress" aria-valuetext={done} />
      <span className="text-muted-foreground text-15 shrink-0 tabular-nums">{done}</span>
    </div>
  )
}

/** With automatic next, a right answer shows no result bar, so this says it to a screen reader. The count makes each text new. */
function LastAnswer({ engine: { options, session, feedback } }: { engine: Engine }) {
  if (!options.flags.go_to_next_question) return null
  return (
    <p role="status" aria-label="Last answer" className="sr-only">
      {!feedback && session?.log.at(-1)?.correct && `Correct. ${session.masteredCount} of ${session.totalQuestions} done.`}
    </p>
  )
}

/** The blank in a sentence; after the answer it holds the missing part. */
export function Gap({ children }: { children: ReactNode }) {
  return (
    <span className="text-blue-ink border-blue-ink mx-1 inline-block min-w-[1.7em] border-b-3 text-center leading-[1.3] font-extrabold" {...(!children && { role: 'img', 'aria-label': 'blank', lang: 'en' })}>
      {children || '\u00a0'}
    </span>
  )
}

interface AnswerResultProps {
  engine: Engine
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
