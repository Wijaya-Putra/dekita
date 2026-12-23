import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { JlptQuestion, JlptStemPart } from '@/engine'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { FeedbackBar } from '@/features/practice/FeedbackBar'
import { QuizHeader, REPORT_URL } from '@/features/practice/QuizScreen'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { playCorrectSfx, playWrongSfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/** A JLPT Drill question (issue #123): the instruction in Japanese, the sentence with the target underlined, 4 choices and an English explanation. */
export function JlptQuizScreen(engine: ReturnType<typeof useQuizEngine>) {
  const { session, jlptQuestion: question, feedback } = engine
  const nextRef = useRef<HTMLButtonElement>(null)

  // After the answer, Enter or Space on the focused Next goes on.
  useEffect(() => {
    if (feedback) nextRef.current?.focus()
  }, [feedback])

  useEffect(() => {
    if (!feedback) return
    if (feedback.correct) playCorrectSfx()
    else playWrongSfx()
  }, [feedback])

  if (!session || !question) return null
  const answer = question.choices[question.answer]

  const { passage, passageId } = question
  // The other questions of the passage that the learner answered (issue #131): the last try of each, shown as one line with the answer.
  const ofPassage = (id: string) => !!passageId && id.startsWith(`${passageId}-`)
  const answered = [...new Map(session.log.filter((e) => ofPassage(e.id) && e.id !== question.id).map((e) => [e.id, e])).values()]
  const passageSize = new Set([...session.log.map((e) => e.id), ...session.queue.map((s) => s.id)].filter(ofPassage)).size
  const instruction = (
    <p lang="ja" data-testid="jlpt-instruction" className="jp-text text-muted-foreground text-sm">
      {question.instruction}
    </p>
  )

  return (
    <main className={cn('mx-auto flex flex-col gap-4 px-4 pt-4 md:px-6 md:pt-6', passage ? 'max-w-page' : 'max-w-2xl')}>
      <QuizHeader session={session} onEnd={engine.endSession} />

      {/* A Reading question (issue #130): the passage left and the question right on wide screens, stacked on a phone. */}
      <div className={passage ? 'flex flex-1 flex-col gap-4 md:grid md:grid-cols-2' : 'contents'}>
        {passage && (
          <article className="space-y-3 rounded-lg border p-4 md:p-6">
            {instruction}
            <p lang="ja" data-testid="jlpt-passage" className="jp-text text-lg leading-loose break-words whitespace-pre-line">
              <StemParts parts={passage} />
            </p>
          </article>
        )}
        <div className={passage ? 'flex flex-col gap-4' : 'contents'}>
          {passage ? (
            <>
              {answered.map((e) => (
                <div key={e.id} data-testid="jlpt-answered" className="bg-muted/50 space-y-1 rounded-lg border px-4 py-3 text-sm">
                  <p lang="ja" className="jp-text truncate" dangerouslySetInnerHTML={{ __html: e.givenWordHtml }} />
                  <p lang="ja" className="jp-text text-muted-foreground truncate">
                    Answer: {e.answer[0]}
                  </p>
                </div>
              ))}
              {passageSize > 1 && (
                <p className="text-muted-foreground text-sm font-semibold">
                  {/* The number in the ID, not the count of answers: a wrong answer brings the question back at the end of the session. */}
                  Question {question.id.slice(question.id.lastIndexOf('-') + 1)} of {passageSize}
                </p>
              )}
              <p lang="ja" data-testid="jlpt-stem" className="jp-text text-lg font-semibold leading-loose break-words">
                <StemParts parts={question.stem} />
              </p>
            </>
          ) : (
            <div className="space-y-4 rounded-lg border p-4 md:p-6">
              {instruction}
              <p lang="ja" data-testid="jlpt-stem" className="jp-text text-2xl leading-loose break-words sm:text-3xl">
                <StemParts parts={question.stem} />
              </p>
            </div>
          )}

          {feedback && (
            <aside aria-label="Explanation" className="border-border border-l-2 pl-4 text-sm">
              <p>{question.explanation}</p>
            </aside>
          )}

          {/* Sticky above the phone tab bar, as on the other question screens. */}
          <div className="bg-background sticky bottom-(--tab-bar-height) mt-auto space-y-3 border-t py-3 md:bottom-0">
            {feedback && <FeedbackBar correct={feedback.correct}>{!feedback.correct && <>Answer: {answer}</>}</FeedbackBar>}
            <ChoiceButtons choices={question.choices} labels={question.choiceParts?.map((parts, i) => <StemParts key={i} parts={parts} />)} long={!!passage} accepted={answer} feedback={feedback} onPick={engine.submitAnswer} />
            <div className="flex items-center justify-between gap-4">
              <a href={reportHref(question)} target="_blank" rel="noreferrer" className="text-muted-foreground text-sm underline underline-offset-4">
                Report a problem
              </a>
              <Button ref={nextRef} type="button" size="lg" disabled={!feedback} onClick={engine.proceed}>
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

/** The parts of a sentence or a choice: text, a word with furigana, the underlined target, or a slot of 文の組み立て. */
function StemParts({ parts }: { parts: JlptStemPart[] }) {
  return parts.map((part, i) =>
    part.slot ? (
      // A blank slot of 文の組み立て, as in the real test: ＿＿ ＿＿ ＿★＿ ＿＿.
      <span key={i} data-slot={part.slot} className="mx-1 inline-block w-14 border-b-2 border-current text-center align-baseline sm:w-20">
        {part.slot === 'star' ? '★' : ' '}
      </span>
    ) : part.target ? (
      <u key={i} className="underline-offset-8">
        {part.text}
      </u>
    ) : part.ruby ? (
      <ruby key={i}>
        {part.text}
        <rt className="text-xs">{part.ruby}</rt>
      </ruby>
    ) : (
      <span key={i}>{part.text}</span>
    ),
  )
}

/** A new GitHub issue that names the exact question. */
function reportHref(question: JlptQuestion): string {
  const lines = [
    `JLPT question: ${question.id}`,
    ...(question.tatoeba ? [`Tatoeba sentence: https://tatoeba.org/sentences/show/${question.tatoeba}`] : []),
    ...(question.passage ? [`Passage: ${question.passage.map((p) => p.text).join('')}`] : []),
    `Sentence: ${question.stem.map((p) => p.text).join('')}`,
    `Choices: ${question.choices.join(' / ')}`,
    '',
    'What is wrong:',
  ]
  return `${REPORT_URL}?${new URLSearchParams({ title: `Problem with JLPT question ${question.id}`, body: lines.join('\n') })}`
}
