import { AnswerList } from '@/features/practice/AnswerList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import type { LogEntry } from '@/engine'

type Engine = ReturnType<typeof useQuizEngine>
type Group = LogEntry[]

export function ScoreScreen(engine: Engine) {
  const { history, session } = engine
  if (!session) return null

  const completedNaturally = session.queue.length === 0
  const completedGroups = history.filter((g) => g[g.length - 1].correct)
  const incompleteGroups = history.filter((g) => !g[g.length - 1].correct)
  const attemptedCount = history.length
  const totalAttempts = session.log.length

  const title = getPerformanceTitle(attemptedCount, completedNaturally, totalAttempts, session.totalQuestions)

  // A returned test paper: the score in red pen at the top, each answer marked below.
  return (
    <main className="mx-auto max-w-2xl space-y-8 p-4 md:p-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {attemptedCount > 0 && (
          <>
            <p className="text-destructive text-6xl font-semibold tabular-nums">
              <span className="sr-only">Score: </span>
              {completedGroups.length}/{attemptedCount}
            </p>
            <p className="text-muted-foreground text-sm">{totalAttempts} attempts in total</p>
          </>
        )}
      </div>

      {attemptedCount === 0 ? (
        <p className="text-muted-foreground text-center">No questions were attempted.</p>
      ) : (
        <div className="space-y-8">
          <GroupSection title="Completed" groups={completedGroups} correct />
          <GroupSection title="Not completed" groups={incompleteGroups} correct={false} />
        </div>
      )}

      <div className="text-center">
        <Button onClick={engine.backToStart}>Back to Start</Button>
      </div>
    </main>
  )
}

/** Titles the session by how it actually went: quit early, or how many retries it took relative to the question count. */
function getPerformanceTitle(attemptedCount: number, completedNaturally: boolean, totalAttempts: number, totalQuestions: number): string {
  if (attemptedCount === 0) return 'Session ended'
  if (!completedNaturally) return 'Session ended early'

  const retryRate = totalAttempts / totalQuestions
  if (retryRate <= 1) return 'Perfect run — no retries needed!'
  if (retryRate <= 1.2) return 'Excellent work!'
  if (retryRate <= 1.5) return 'Great work — session complete!'
  if (retryRate <= 2) return 'Good effort — keep practicing!'
  return 'Session complete — lots of retries, keep at it!'
}

function GroupSection({ title, groups, correct }: { title: string; groups: Group[]; correct: boolean }) {
  if (groups.length === 0) return null

  return (
    <section className="space-y-2">
      <h2 className="flex items-center gap-2 font-semibold">
        {title}
        <Badge variant="secondary">{groups.length}</Badge>
      </h2>
      <ul className="divide-y border-y">
        {groups.map((attempts) => {
          const last = attempts[attempts.length - 1]
          return (
            <li key={last.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="jp-text truncate text-lg" dangerouslySetInnerHTML={{ __html: last.givenWordHtml }} />
                <p className="text-muted-foreground truncate text-xs">{last.question}</p>
              </div>
              <div className="jp-text shrink-0 text-right text-sm">
                <span className="text-blue-ink">{last.response}</span>
                {!correct && (
                  <span className="text-destructive [&_[data-slot=badge]]:text-destructive block">
                    <span className="sr-only">Correct answer: </span>
                    <AnswerList answers={last.answer} />
                  </span>
                )}
              </div>
              {attempts.length > 1 && (
                <Badge variant="secondary" className="shrink-0 text-xs">
                  {attempts.length}x
                </Badge>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
