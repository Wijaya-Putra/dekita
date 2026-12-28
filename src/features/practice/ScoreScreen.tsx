import Link from 'next/link'
import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { RubyText } from '@/components/ui/ruby-text'
import { StackedCell, StackedRow, StackedTable } from '@/components/ui/stacked-table'
import { answerDiff, isJapanese, isSayItEntry, outcomeOf, sentenceName, type AnswerDiff, type LogEntry } from '@/engine'
import { JlptText } from '@/features/practice/JlptText'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'
import { SayItReview } from '@/features/practice/SayItReview'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

type Engine = ReturnType<typeof useQuizEngine>

/** The result of a session: the score, the questions to review, and the completed ones. */
export function ScoreScreen(engine: Engine) {
  const { history, session } = engine
  const headingRef = useRef<HTMLHeadingElement>(null)

  // The button that led here is gone. The heading gets the focus, not a button: an Enter key that is still down must not press it.
  useEffect(() => {
    window.scrollTo?.(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  if (!session) return null

  // A question that the session never got to is in none of the lists.
  const completed = history.filter((attempts) => outcomeOf(attempts) === 'completed')
  const notCounted = history.filter((attempts) => outcomeOf(attempts) === 'neutral')
  const different = notCounted.filter((attempts) => attempts.at(-1)!.grade?.result === 'different').length
  const neutral = notCounted.length
  const unchecked = neutral - different
  const toReview = history.filter((attempts) => outcomeOf(attempts) === 'missed')
  const sayIt = session.log.some(isSayItEntry)
  const asked = new Set(history.map(([{ id }]) => id))
  const notAsked = new Set(session.queue.map((spec) => spec.id).filter((id) => !asked.has(id))).size
  // A neutral answer is no attempt, and a question with only neutral answers is no part of the score.
  const attempts = session.log.filter((entry) => entry.outcome !== 'neutral').length
  const scored = history.length - neutral
  const score = `${completed.length} of ${scored}`

  return (
    <main className="mx-auto w-full max-w-page px-4 pt-5 pb-12 md:px-6 md:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <div>
          {/* Not a control, so it shows no focus ring. */}
          <h1 ref={headingRef} tabIndex={-1} className="text-34 leading-[1.3] font-black text-balance outline-none">
            {getPerformanceTitle(history.length, session.queue.length === 0, attempts, session.totalQuestions - neutral, session.log.some((entry) => entry.outcome === 'neutral'))}
          </h1>
          {history.length === 0 ? (
            <p className="text-muted-foreground mt-1 text-xl">No questions were attempted.</p>
          ) : (
            <>
              {scored > 0 && (
                <p className="mt-1 text-xl">
                  <strong className="text-44 mr-1.5 leading-[1.2] font-black tabular-nums">{score}</strong> completed, in {count(attempts, 'attempt')}
                </p>
              )}
              {different > 0 && (
                <p className="text-muted-foreground mt-1">
                  {count(different, scored > 0 ? 'other sentence' : 'sentence')} had different grammar. {different === 1 ? 'It does' : 'They do'} not count.
                </p>
              )}
              {unchecked > 0 && (
                <p className="text-muted-foreground mt-1">
                  The site could not check {count(unchecked, scored > 0 ? 'other sentence' : 'sentence')}. {unchecked === 1 ? 'It does' : 'They do'} not count.
                </p>
              )}
              {notAsked > 0 && <p className="text-muted-foreground mt-1">You did not get to the other {notAsked === 1 ? 'question' : `${notAsked} questions`}.</p>}
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-3.5">
          {toReview.length > 0 && (
            <Button size="lg" onClick={engine.practiseAgain}>
              {toReview.length === 1 ? 'Practise this one again' : `Practise these ${toReview.length} again`}
            </Button>
          )}
          <Button size="lg" variant={toReview.length > 0 ? 'outline' : 'default'} onClick={engine.backToStart}>
            New session
          </Button>
        </div>
      </div>
      {scored > 0 && (
        <Progress
          value={(completed.length / scored) * 100}
          aria-label="Score"
          aria-valuetext={`${score} completed`}
          className="mt-5.5 h-3.5 [&_[data-slot=progress-indicator]]:bg-correct-edge"
        />
      )}
      {toReview.length > 0 &&
        (sayIt ? (
          <Section title="To review" size={toReview.length} note={toReview.flat().some(({ grade }) => grade?.marked) ? `The highlights show the mistake and the pattern of the ${sentenceName(toReview.flat().map(({ sayIt }) => sayIt?.source))}` : undefined}>
            <SayItReview label="To review" groups={toReview} />
          </Section>
        ) : (
          <ToReview entries={toReview.map((attempts) => attempts.at(-1)!)} />
        ))}
      {notCounted.length > 0 && (
        <Section title="Not counted" size={notCounted.length}>
          <SayItReview label="Not counted" groups={notCounted} />
        </Section>
      )}
      {completed.length > 0 &&
        (sayIt ? (
          <Section title="Completed" size={completed.length}>
            <SayItReview label="Completed" groups={completed} completed />
          </Section>
        ) : (
          <Completed groups={completed} />
        ))}
    </main>
  )
}

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`

/** Titles the session by how it actually went: quit early, or how many retries it took relative to the question count. */
function getPerformanceTitle(attemptedCount: number, completedNaturally: boolean, totalAttempts: number, totalQuestions: number, hasNeutral: boolean): string {
  if (attemptedCount === 0) return 'Session ended'
  if (!completedNaturally) return 'Session ended early'

  if (totalQuestions === 0) return 'Session complete'

  const retryRate = totalAttempts / totalQuestions
  // Neutral results are no part of the rate, so the title must not say that all went right.
  if (retryRate <= 1 && hasNeutral) return 'Session complete'
  if (retryRate <= 1) return 'Perfect run — no retries needed!'
  if (retryRate <= 1.2) return 'Excellent work!'
  if (retryRate <= 1.5) return 'Great work — session complete!'
  if (retryRate <= 2) return 'Good effort — keep practising!'
  return 'Session complete — lots of retries, keep at it!'
}

function Section({ title, size, note, children }: { title: string; size: number; note?: string; children: ReactNode }) {
  return (
    <section className="mt-11">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-xl leading-[1.4] font-extrabold">
          {title} <span className="text-muted-foreground text-15 ml-1 font-medium">{size}</span>
        </h2>
        {note && <p className="text-muted-foreground text-sm">{note}</p>}
      </div>
      {children}
    </section>
  )
}

/** Where the two answers differ; null for a session that was saved before the log kept both spellings. */
const diffOf = ({ response, answerKanji, answerKana }: LogEntry) => (answerKanji?.length && answerKana?.length ? answerDiff(response, answerKanji, answerKana) : null)

function ToReview({ entries }: { entries: LogEntry[] }) {
  const pages = entries.flatMap(({ page }) => page ?? [])
  const learn = pages.some(({ href }) => href.startsWith('/particles/')) ? 'Learn the Particle' : 'Learn the Form'
  const answers = pages.length > 0 ? 'md:w-[22%]' : 'md:w-[30%]'
  const columns = [{ name: 'Question' }, { name: 'Your answer', className: answers }, { name: 'Accepted Answer', className: answers }]
  return (
    <Section title="To review" size={entries.length} note={entries.some(diffOf) ? 'The highlight shows where the answers differ' : undefined}>
      <StackedTable label="To review" columns={pages.length > 0 ? [...columns, { name: learn, className: 'md:w-[18%]' }] : columns}>
        {entries.map((entry) => {
          const diff = diffOf(entry)
          return (
            <StackedRow key={entry.id}>
              <StackedCell header>
                <Question entry={entry} />
              </StackedCell>
              <StackedCell label="Your answer">
                <span className={cn(entry.outcome === 'shown' ? 'text-ink-soft' : 'text-wrong', 'font-medium', sizeOf(entry))}>
                  {entry.outcome === 'shown' ? 'Answer shown' : diff ? <MarkedAnswer start={diff.start} marked={diff.wrong} end={diff.end} tone="wrong" /> : <Answer text={entry.response} />}
                </span>
              </StackedCell>
              <StackedCell label="Accepted Answer">
                <AcceptedAnswers entry={entry} diff={diff} />
              </StackedCell>
              {pages.length > 0 &&
                (entry.page ? (
                  <StackedCell label={learn}>
                    <Link href={entry.page.href} lang={isJapanese(entry.page.name) ? 'ja' : undefined} className="underline underline-offset-4">
                      {entry.page.name}
                    </Link>
                  </StackedCell>
                ) : (
                  <StackedCell />
                ))}
            </StackedRow>
          )
        })}
      </StackedTable>
    </Section>
  )
}

function Completed({ groups }: { groups: LogEntry[][] }) {
  return (
    <Section title="Completed" size={groups.length}>
      <StackedTable label="Completed" columns={[{ name: 'Question' }, { name: 'Your answer', className: 'md:w-[44%]' }, { name: 'Attempts', className: 'md:w-[18%]' }]}>
        {groups.map((attempts) => {
          const last = attempts.at(-1)!
          return (
            <StackedRow key={last.id}>
              <StackedCell header>
                <Question entry={last} />
              </StackedCell>
              <StackedCell>
                <span className={cn('text-correct font-semibold', sizeOf(last))}>
                  <Answer text={last.response} />
                </span>
              </StackedCell>
              <StackedCell>
                {attempts.length}
                <span className="text-muted-foreground text-sm font-medium md:hidden"> {attempts.length === 1 ? 'attempt' : 'attempts'}</span>
              </StackedCell>
            </StackedRow>
          )
        })}
      </StackedTable>
    </Section>
  )
}

/** The text size of both answers: a whole sentence, such as a choice of a Reading question, is smaller than a Word. */
const sizeOf = ({ response, answer }: LogEntry) => ([response, ...answer].some((text) => text.length > 18) ? 'text-17' : 'text-xl')

const Answer = ({ text }: { text: string }) => <span lang={isJapanese(text) ? 'ja' : undefined}>{text}</span>

/** Every Accepted Answer. First the closest one, marked, in the spelling that the learner used; a kana spelling has the kanji one next to it. Then the others, as the session shows them. */
function AcceptedAnswers({ entry, diff }: { entry: LogEntry; diff: AnswerDiff | null }) {
  const { answer, answerKanji = [], answerKana = [] } = entry
  const closest = diff && diff.start + diff.missing + diff.end
  const index = diff ? answerKanji.findIndex((kanji, i) => closest === kanji || closest === answerKana[i]) : -1
  const others = [...new Set(answer)].filter((text) => text !== closest && text !== answer[index])
  const several = others.length > (diff ? 0 : 1)
  const List = several ? 'ul' : 'span'
  const Item = several ? 'li' : 'span'
  return (
    <List className={cn('text-correct font-semibold', sizeOf(entry), several && 'inline-block align-top md:block')}>
      {diff && (
        <Item>
          <MarkedAnswer start={diff.start} marked={diff.missing} end={diff.end} tone="correct" />
          {answer[index] && answer[index] !== closest && (
            <>
              {' '}
              <span lang="ja" className="text-ink-soft text-17 inline-block font-medium">
                {answer[index]}
              </span>
            </>
          )}
        </Item>
      )}
      {others.map((text) => (
        <Item key={text}>
          <Answer text={text} />
        </Item>
      ))}
    </List>
  )
}

/** The question: a Word and the Form to change it to, or a sentence and its translation or type. */
function Question({ entry: { id, givenWordHtml, question, stem } }: { entry: LogEntry }) {
  // The ID of a question about a Word is "<Word>::<from>::<to>". A Particle Question has two parts, a JLPT question one.
  const isWord = id.split('::').length === 3
  if (isWord) {
    return (
      <>
        <span lang="ja" className="text-19 font-medium">
          <RubyText text={givenWordHtml} />
        </span>{' '}
        <span className="text-muted-foreground text-15">{question}</span>
      </>
    )
  }
  return (
    <>
      {stem ? (
        <span lang="ja" className="text-17 block font-medium">
          <JlptText parts={stem} />
        </span>
      ) : (
        <span lang="ja" className="text-17 block font-medium" dangerouslySetInnerHTML={{ __html: givenWordHtml }} />
      )}
      <span className="text-muted-foreground text-15 block">{question}</span>
    </>
  )
}
