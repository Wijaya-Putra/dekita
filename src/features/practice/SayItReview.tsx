import Link from 'next/link'
import { MixedText } from '@/components/ui/mixed-text'
import { StackedCell, StackedRow, StackedTable } from '@/components/ui/stacked-table'
import { sentenceName, type LogEntry } from '@/engine'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'
import { SayItSentence } from '@/features/practice/SayItSentence'
import { cn } from '@/lib/utils'

/** What a neutral result is called, here and in the result bar. */
export const DIFFERENT = 'Different grammar'
export const UNKNOWN = "We can't check this one"

/** The Say It questions of one list on the score screen: each with its replies, what was wrong, and the real sentence (issue #217). */
export function SayItReview({ label, groups, completed = false }: { label: string; groups: LogEntry[][]; completed?: boolean }) {
  const sentence = `The ${sentenceName(groups.flat().map(({ sayIt }) => sayIt?.source))}`
  const columns = [{ name: 'Question' }, { name: 'Your answer', className: 'md:w-[31%]' }, { name: sentence, className: 'md:w-[29%]' }, { name: completed ? 'Attempts' : 'Learn the pattern', className: 'md:w-[16%]' }]
  return (
    <StackedTable label={label} columns={columns}>
      {groups.map((attempts) => {
        const last = attempts.at(-1)!
        return (
          <StackedRow key={last.id}>
            <StackedCell header>
              <span className="text-17 block font-medium">{last.question}</span>
              {' '}
              {last.sayIt && <span className="text-muted-foreground text-15 block">in {last.sayIt.style} Japanese</span>}
            </StackedCell>
            <StackedCell label="Your answer">
              <Replies attempts={attempts} />
            </StackedCell>
            <StackedCell label={sentence} className="max-md:pt-2">
              <span lang="ja" className="text-17 block leading-[1.9] font-medium">
                {/* A session that was saved before issue #217 has the sentence without its furigana. */}
                {last.sayIt ? <SayItSentence ja={last.sayIt.ja} /> : last.answer[0]}
              </span>
              {last.sayIt?.source === 'ai' && <span className="text-ink-soft block text-sm"> Written by AI</span>}
            </StackedCell>
            {completed ? (
              <StackedCell>
                {attempts.length}
                <span className="text-muted-foreground text-sm font-medium md:hidden"> {attempts.length === 1 ? 'attempt' : 'attempts'}</span>
              </StackedCell>
            ) : (
              <StackedCell label="Learn the pattern">
                {last.page && (
                  <Link href={last.page.href} className="underline underline-offset-4">
                    <MixedText text={last.page.name} />
                  </Link>
                )}
              </StackedCell>
            )}
          </StackedRow>
        )
      })}
    </StackedTable>
  )
}

/** Every reply to a question, in order; the same reply twice in a row stands there once. */
function Replies({ attempts }: { attempts: LogEntry[] }) {
  const replies = attempts.filter(({ response, outcome }, i) => i === 0 || response !== attempts[i - 1].response || outcome !== attempts[i - 1].outcome)
  return (
    <ul className="space-y-2">
      {replies.map((entry, i) => (
        <li key={i}>
          <Reply entry={entry} />
        </li>
      ))}
    </ul>
  )
}

function Reply({ entry: { response, outcome, grade } }: { entry: LogEntry }) {
  if (outcome === 'shown') return <span className="text-ink-soft text-17 font-medium">Answer shown</span>
  const marked = grade?.marked
  const neutral = outcome === 'neutral'
  const unknown = neutral && grade?.result !== 'different'
  // The note of the result says "the real sentence below", and here it stands beside the reply.
  const note = unknown ? 'The site does not know this way to say it. It can still be correct.' : grade?.note
  return (
    <>
      <span lang="ja" className={cn('text-17', outcome === 'correct' ? 'text-correct font-semibold' : neutral ? 'font-medium' : 'text-wrong font-medium')}>
        {marked ? <MarkedAnswer start={marked.start} marked={marked.wrong} end={marked.end} tone="wrong" /> : response}
      </span>
      {note && (
        <span className="text-ink-soft block text-sm">
          {' '}
          {neutral && <strong className="font-bold">{unknown ? UNKNOWN : DIFFERENT}. </strong>}
          <MixedText text={note} />
        </span>
      )}
    </>
  )
}
