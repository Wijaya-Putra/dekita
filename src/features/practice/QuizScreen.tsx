import { X } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { AnswerList } from '@/features/practice/AnswerList'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { RubyText } from '@/components/ui/ruby-text'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { answerDiff, articleOf, MEANING } from '@/engine'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'
import { ResultBar } from '@/features/practice/ResultBar'
import { TypedAnswer } from '@/features/practice/TypedAnswer'
import { useQuestionFlow } from '@/features/practice/useQuestionFlow'
import { FormWhy } from '@/features/practice/Why'
import { cn } from '@/lib/utils'

type Engine = ReturnType<typeof useQuizEngine>
type QuestionData = NonNullable<Engine['questionData']>

export const REPORT_URL = 'https://github.com/Wijaya-Putra/jp-verb-quiz/issues/new'

export function QuizScreen(engine: Engine) {
  const { session, questionData, feedback, showHint } = engine
  const choices = questionData?.choices ?? null
  const { topRef, askRef, inputRef, resultRef, nextRef } = useQuestionFlow({ question: questionData, feedback, choice: !!choices, showHint, proceed: engine.proceed })

  if (!session || !questionData) return null

  const acceptedChoice = choices?.find((c) => c.accepted)

  return (
    <main ref={topRef} className="max-w-quiz mx-auto w-full px-4 pt-3 md:px-6 md:pt-6">
      <QuizHeader session={session} onEnd={engine.endSession} />
      <LastAnswer engine={engine} />

      <div className="pt-5 pb-4.5 text-center md:pt-8 md:pb-6">
        {/* No focus ring: the heading is not a control. */}
        <h1 ref={askRef} tabIndex={choices ? -1 : undefined} className="text-lg focus-visible:outline-none md:text-xl md:leading-normal">
          <HighlightedPhrase phrase={questionData.questionPhrase} highlight={questionData.questionHighlight} />
        </h1>
        <p lang="ja" className="text-38 mt-0.5 leading-[1.75] font-bold text-balance wrap-anywhere md:text-5xl md:leading-[1.75]">
          <RubyText text={questionData.givenWordHtml} />
        </p>
        {questionData.givenReading && (
          <p lang="ja" className="text-muted-foreground text-lg">
            {questionData.givenReading}
          </p>
        )}
        {questionData.explanation.meaning && <p className="text-muted-foreground text-17 mt-0.5">{questionData.explanation.meaning}</p>}
        {questionData.sentence && (
          <div className="mt-5" data-testid="example-sentence">
            <p lang="ja" className="text-22 leading-[1.9] font-semibold text-balance md:text-26 md:leading-[1.9]">
              {questionData.sentence.before}
              <Gap>{feedback && questionData.sentence.blank}</Gap>
              {questionData.sentence.after}
            </p>
            <p className="text-muted-foreground text-17 mt-0.5">{questionData.sentence.en}</p>
          </div>
        )}
      </div>

      <div className="group/answer relative">
        {choices ? (
          <ChoiceButtons
            choices={choices.map((c) => c.text)}
            labels={choices.map((c) => (
              <RubyText key={c.text} text={c.html} />
            ))}
            notes={choices.map((c) => (
              <RubyText key={c.text} text={c.note} />
            ))}
            english={questionData.spec.transformation.type === MEANING}
            accepted={acceptedChoice!.text}
            feedback={feedback}
            onPick={engine.submitAnswer}
          />
        ) : (
          <>
            <TypedAnswer
              inputRef={inputRef}
              answered={!!feedback}
              accepted={[...questionData.answerKana, ...questionData.answerKanji]}
              error="Type your answer in Japanese (kana or kanji). Romaji turns into kana as you type."
              hint={{ open: showHint, onToggle: engine.toggleHint, children: <Hint questionData={questionData} /> }}
              onAnswer={engine.submitAnswer}
              onNext={engine.proceed}
            />
            {feedback && !feedback.correct && <YourAnswer response={feedback.response} questionData={questionData} />}
          </>
        )}
        <div ref={resultRef} className={cn(choices && feedback && 'mt-4.5')}>
          <ResultBar correct={feedback?.correct ?? null} accepted={<AnswerList answers={acceptedChoice ? [acceptedChoice.html] : questionData.answerReadingHtml} />}>
            <NextButton ref={nextRef} onClick={engine.proceed} />
          </ResultBar>
        </div>
      </div>

      {feedback && <FormWhy explanation={questionData.explanation} isTrick={questionData.isTrick} />}

      <div className="text-muted-foreground text-15 mt-6.5 flex flex-wrap gap-x-6 gap-y-2">
        {questionData.levelLabels.length > 0 && <span className="py-2">JLPT {questionData.levelLabels.join(', ')}</span>}
        <a href={reportHref(questionData)} target="_blank" rel="noreferrer" className="py-2 underline underline-offset-4">
          Report a problem
        </a>
      </div>
    </main>
  )
}

/** The End-session button, the progress bar and "3 of 10 done". */
export function QuizHeader({ session, onEnd }: { session: NonNullable<Engine['session']>; onEnd: () => void }) {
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
export function LastAnswer({ engine: { options, session, feedback } }: { engine: Engine }) {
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

/** Next, in the result bar. While the hidden text field of a Typed question has the focus, Enter means Next, so Next shows the focus ring. */
export function NextButton({ ref, onClick }: { ref: Ref<HTMLButtonElement>; onClick: () => void }) {
  return (
    <Button
      ref={ref}
      type="button"
      size="lg"
      className="outline-ring w-full min-w-30 text-lg outline-offset-2 group-has-[input:focus]/answer:outline-3 md:w-auto"
      onClick={onClick}
    >
      Next
    </Button>
  )
}

/** A new GitHub issue, filled in with what the learner sees, so that a report names the exact question. */
function reportHref(questionData: QuestionData): string {
  const mode = questionData.sentence ? 'Fill-in-the-Blank' : questionData.spec.transformation.type === MEANING ? 'Meaning Quiz' : 'Conjugation'
  const lines = [
    `Question ID: ${questionData.spec.id}`,
    `Mode: ${mode}, ${questionData.choices ? 'Choice' : 'Typed'}`,
    `Question: ${questionData.questionPhrase}`,
    `Shown: ${questionData.givenWordHtml}`,
    ...(questionData.sentence ? [`Sentence: ${questionData.sentence.before}＿${questionData.sentence.after}`] : []),
    ...(questionData.choices ? [`Choices: ${questionData.choices.map((c) => c.html).join(' / ')}`] : []),
    '',
    'What is wrong:',
  ]
  return `${REPORT_URL}?${new URLSearchParams({ title: `Problem with question ${questionData.spec.id}`, body: lines.join('\n') })}`
}

/** Bolds the `highlight` substring within `phrase`, e.g. "Change to the **past**.". */
function HighlightedPhrase({ phrase, highlight }: { phrase: string; highlight: string }) {
  const idx = highlight ? phrase.indexOf(highlight) : -1
  if (idx === -1) return <>{phrase}</>
  return (
    <>
      {phrase.slice(0, idx)}
      <strong className="text-blue-ink font-extrabold">{highlight}</strong>
      {phrase.slice(idx + highlight.length)}
    </>
  )
}

function Hint({ questionData }: { questionData: QuestionData }) {
  const { explanation } = questionData
  return (
    <>
      <p>
        This Word is {articleOf(explanation.hintGroup)} <strong>{explanation.hintGroup}</strong>.
      </p>
      <p>{explanation.conversionHint}</p>
    </>
  )
}

function YourAnswer({ response, questionData }: { response: string; questionData: QuestionData }) {
  const { start, wrong, end } = answerDiff(response, questionData.answerKanji, questionData.answerKana)
  return (
    <p className="text-ink-soft text-17 mb-3 wrap-anywhere [&>[lang=ja]]:text-foreground [&>[lang=ja]]:text-2xl [&>[lang=ja]]:font-semibold">
      Your answer: <MarkedAnswer start={start} marked={wrong} end={end} tone="wrong" />
    </p>
  )
}
