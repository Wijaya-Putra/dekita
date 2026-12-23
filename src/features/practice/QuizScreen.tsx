import { AnswerList } from '@/features/practice/AnswerList'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { RubyText } from '@/components/ui/ruby-text'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { answerDiff, articleOf, MEANING } from '@/engine'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'
import { AnswerResult, Gap, QuestionScreen } from '@/features/practice/QuestionScreen'
import { TypedAnswer } from '@/features/practice/TypedAnswer'
import { useQuestionFlow } from '@/features/practice/useQuestionFlow'
import { FormWhy } from '@/features/practice/Why'

type Engine = ReturnType<typeof useQuizEngine>
type QuestionData = NonNullable<Engine['questionData']>

export function QuizScreen(engine: Engine) {
  const { session, questionData, feedback, showHint } = engine
  const choices = questionData?.choices ?? null
  const { topRef, askRef, inputRef, resultRef, nextRef } = useQuestionFlow({ question: questionData, feedback, choice: !!choices, showHint, proceed: engine.proceed })

  if (!session || !questionData) return null

  const acceptedChoice = choices?.find((c) => c.accepted)

  return (
    <QuestionScreen
      engine={engine}
      ref={topRef}
      note={questionData.levelLabels.length > 0 && <span className="py-2">JLPT {questionData.levelLabels.join(', ')}</span>}
      report={{ subject: `question ${questionData.spec.id}`, lines: reportLines(questionData) }}
    >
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
        <AnswerResult
          engine={engine}
          ref={resultRef}
          nextRef={nextRef}
          belowChoices={!!choices}
          accepted={<AnswerList answers={acceptedChoice ? [acceptedChoice.html] : questionData.answerReadingHtml} />}
        />
      </div>

      {feedback && <FormWhy explanation={questionData.explanation} isTrick={questionData.isTrick} />}
    </QuestionScreen>
  )
}

/** What the learner sees, for a report. */
function reportLines(questionData: QuestionData): string[] {
  const mode = questionData.sentence ? 'Fill-in-the-Blank' : questionData.spec.transformation.type === MEANING ? 'Meaning Quiz' : 'Conjugation'
  return [
    `Question ID: ${questionData.spec.id}`,
    `Mode: ${mode}, ${questionData.choices ? 'Choice' : 'Typed'}`,
    `Question: ${questionData.questionPhrase}`,
    `Shown: ${questionData.givenWordHtml}`,
    ...(questionData.sentence ? [`Sentence: ${questionData.sentence.before}＿${questionData.sentence.after}`] : []),
    ...(questionData.choices ? [`Choices: ${questionData.choices.map((c) => c.html).join(' / ')}`] : []),
  ]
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
