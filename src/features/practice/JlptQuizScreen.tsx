import type { ReactNode } from 'react'
import { MixedText } from '@/components/ui/mixed-text'
import wordsData from '@/data/words.json'
import { kanjiNotes, kanjiWritingWord, type JlptQuestion, type LogEntry, type WordsMap } from '@/engine'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { JlptText } from '@/features/practice/JlptText'
import { LastAnswer, NextButton, QuizHeader, REPORT_URL } from '@/features/practice/QuizScreen'
import { ResultBar } from '@/features/practice/ResultBar'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { useQuestionFlow } from '@/features/practice/useQuestionFlow'
import { Why } from '@/features/practice/Why'
import { cn } from '@/lib/utils'

/** A line ends between two words, not in the middle of one. */
const WHOLE_WORDS = 'wrap-anywhere [word-break:auto-phrase]'
const INSTRUCTION = `text-ink-soft text-base leading-[1.7] ${WHOLE_WORDS}`

/** A JLPT Drill question (issue #123): the instruction in Japanese, the sentence with the target underlined or the passage with its question, 4 choices and an English explanation. */
export function JlptQuizScreen(engine: ReturnType<typeof useQuizEngine>) {
  const { session, jlptQuestion: question, feedback } = engine
  const passageId = question?.passageId
  const ofPassage = (entry?: LogEntry) => !!passageId && !!entry?.id.startsWith(`${passageId}-`)
  const { topRef, questionRef, askRef, resultRef, nextRef } = useQuestionFlow({
    question,
    feedback,
    choice: true,
    sameText: !feedback && ofPassage(session?.log.at(-1)),
    proceed: engine.proceed,
  })

  if (!session || !question) return null
  const { passage, stem, choices, choiceParts, answer } = question
  const instruction = <JlptText parts={[{ text: question.instruction }]} />
  const labels = choiceParts?.map((parts, i) => <JlptText key={i} parts={parts} />)
  // Sentences, in a Reading question and in 言い換え類義 at N5 and N4.
  const long = !!passage || choices.some((choice) => choice.length > 16)

  const choicesAndResult = (
    <>
      <ChoiceButtons
        choices={choices}
        labels={labels}
        notes={question.type === 'kanji-writing' && feedback ? kanjiWritingNotes(question) : undefined}
        long={long}
        accepted={choices[answer]}
        feedback={feedback}
        onPick={engine.submitAnswer}
      />
      <div ref={resultRef} className={cn(feedback && 'mt-4.5')}>
        <ResultBar
          correct={feedback?.correct ?? null}
          accepted={
            <span lang="ja" className={cn('inline-block', long && `text-lg ${WHOLE_WORDS}`)}>
              {labels?.[answer] ?? choices[answer]}
            </span>
          }
        >
          <NextButton ref={nextRef} onClick={engine.proceed} />
        </ResultBar>
      </div>
      {feedback && (
        <Why>
          <p className="text-17 max-w-[64ch] leading-[1.7] text-pretty">
            <MixedText text={question.explanation} />
          </p>
        </Why>
      )}
    </>
  )

  return (
    <main ref={topRef} className={cn('mx-auto w-full px-4 pt-3 md:px-6 md:pt-6', passage ? 'max-w-page' : 'max-w-quiz')}>
      <QuizHeader session={session} onEnd={engine.endSession} />
      <LastAnswer engine={engine} />

      {passage ? (
        // A Reading question (issue #130): the passage left and the question right on wide screens, stacked on a phone.
        <div className="mt-5 grid grid-cols-1 items-start gap-5 md:mt-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-9">
          <Passage key={passageId}>
            <p lang="ja" data-testid="jlpt-instruction" className={INSTRUCTION}>
              {instruction}
            </p>
            <p lang="ja" data-testid="jlpt-passage" className={cn('mt-3 text-lg leading-[2.2] whitespace-pre-line md:text-xl md:leading-[2.2]', WHOLE_WORDS)}>
              <JlptText parts={passage} />
            </p>
          </Passage>
          {/* The margin puts the page of a wide screen back to its top. */}
          <div ref={questionRef} className="md:scroll-mt-24">
            <PlaceInPassage question={question} session={session} />
            {/* No focus ring: the heading is not a control. */}
            <h1 ref={askRef} tabIndex={-1} lang="ja" aria-describedby="jlpt-place" data-testid="jlpt-stem" className={cn('text-22 mb-3.5 leading-[1.6] font-bold focus-visible:outline-none', WHOLE_WORDS)}>
              <JlptText parts={stem} />
            </h1>
            {choicesAndResult}
            <AnsweredQuestions entries={session.log.filter((entry) => ofPassage(entry) && entry.id !== question.id)} />
          </div>
        </div>
      ) : (
        <>
          <div className="pt-5 pb-4.5 md:pt-8 md:pb-6">
            <h1 ref={askRef} tabIndex={-1} lang="ja" aria-describedby="jlpt-stem" data-testid="jlpt-instruction" className={cn(INSTRUCTION, 'focus-visible:outline-none')}>
              {instruction}
            </h1>
            <p id="jlpt-stem" lang="ja" data-testid="jlpt-stem" className={cn('text-25 md:text-32 mt-3.5 text-center leading-[1.9] font-semibold text-balance md:leading-[1.9]', WHOLE_WORDS)}>
              <JlptText parts={stem} />
            </p>
          </div>
          {choicesAndResult}
        </>
      )}

      <div className="text-muted-foreground text-15 mt-6.5">
        <a href={reportHref(question)} target="_blank" rel="noreferrer" className="inline-block py-2 underline underline-offset-4">
          Report a problem
        </a>
      </div>
    </main>
  )
}

/**
 * The passage of a Reading question. On a wide screen it stays beside the question while the page scrolls;
 * a passage that is longer than the screen scrolls by itself, also with the keyboard.
 */
function Passage({ children }: { children: ReactNode }) {
  return (
    <section
      aria-label="Passage"
      tabIndex={0}
      className="bg-panel rounded-lg p-4 md:sticky md:top-[calc(var(--header-height)+1rem)] md:max-h-[calc(100svh-10rem)] md:overflow-y-auto md:px-6 md:pt-5 md:pb-0"
    >
      {children}
      {/* The text fades out at the bottom edge while there is more of it below. */}
      <div aria-hidden="true" className="from-panel sticky bottom-0 hidden h-8 bg-linear-to-t md:block" />
    </section>
  )
}

type Session = NonNullable<ReturnType<typeof useQuizEngine>['session']>

/** "Question 2 of 3", for a passage with more than 1 question. */
function PlaceInPassage({ question: { id, passageId, passageSize }, session }: { question: JlptQuestion; session: Session }) {
  // The number in the ID, not the count of answers: a wrong answer brings the question back at the end of the session.
  const place = Number(id.slice(id.lastIndexOf('-') + 1))
  // A session that was saved before issue #194 has no passageSize, but always the whole passage.
  const size = passageSize ?? new Set([...session.log, ...session.queue].map((item) => item.id).filter((other) => other.startsWith(`${passageId}-`))).size
  if (size < 2) return null
  return (
    <p id="jlpt-place" className="text-muted-foreground text-15 mb-1 font-semibold">
      Question {place} of {size}
    </p>
  )
}

/** The other questions of the passage that the learner answered (issue #131): the last try of each, as one line with the answer. */
function AnsweredQuestions({ entries }: { entries: LogEntry[] }) {
  const last = [...new Map(entries.map((entry) => [entry.id, entry])).values()]
  if (last.length === 0) return null
  return (
    <section aria-labelledby="jlpt-answered" className="mt-7 border-t pt-4.5">
      <h2 id="jlpt-answered" className="text-15 mb-2 font-bold">
        Answered
      </h2>
      <ul className="text-15 space-y-2">
        {last.map(({ id, stem, givenWordHtml, answer }) => (
          <li key={id} data-testid="jlpt-answered">
            {/* A session that was saved before issue #195 has no stem. */}
            {stem ? (
              <p lang="ja">
                <JlptText parts={stem} />
              </p>
            ) : (
              <p lang="ja" dangerouslySetInnerHTML={{ __html: givenWordHtml }} />
            )}
            <p className="text-ink-soft">
              Accepted Answer: <span lang="ja">{answer[0]}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Under each choice of a 表記 question: the meaning of the Word, or of each wrong kanji. */
function kanjiWritingNotes(question: JlptQuestion): ReactNode[] {
  const word = kanjiWritingWord(question, wordsData as unknown as WordsMap)
  return kanjiNotes(question).map((note, i) => {
    if (!note) return word && <Meaning key={i} ja={word.dictionary} en={word.meaning} />
    const parts = note.kanji.map(({ kanji, meaning }) => <Meaning key={kanji} ja={kanji} en={meaning} />)
    if (note.wrongOkurigana) parts.push(<span key="okurigana">wrong okurigana</span>)
    return parts.flatMap((part, at) => (at > 0 ? ['; ', part] : [part]))
  })
}

const Meaning = ({ ja, en }: { ja: string; en: string }) => (
  <span>
    <span lang="ja">{ja}</span> means {en}
  </span>
)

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
