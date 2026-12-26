import Link from 'next/link'
import { Fragment } from 'react'
import { ChangedPart } from '@/components/ui/changed-part'
import { MixedText } from '@/components/ui/mixed-text'
import { RubyText } from '@/components/ui/ruby-text'
import { isSayItReply, sayItParts, sayItText, type SayItQuestion } from '@/engine'
import { QuestionScreen } from '@/features/practice/QuestionScreen'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'
import { AnswerResult } from '@/features/practice/ResultBar'
import { SayItWords } from '@/features/practice/SayItWords'
import { TypedAnswer } from '@/features/practice/TypedAnswer'
import { useQuestionFlow } from '@/features/practice/useQuestionFlow'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { FormSteps, Why } from '@/features/practice/Why'

/** A Say It question (issue #213): an English sentence and the style to say it in. The learner types the whole Japanese sentence. */
export function SayItScreen(engine: ReturnType<typeof useQuizEngine>) {
  const { session, sayItQuestion: question, feedback } = engine
  const { topRef, askRef, inputRef, resultRef, nextRef } = useQuestionFlow({ question, feedback, choice: false, proceed: engine.proceed })

  if (!session || !question) return null
  const marked = feedback?.grade?.marked

  return (
    <QuestionScreen engine={engine} ref={topRef} note={<span className="py-2">JLPT {question.level} (est.)</span>} report={{ subject: `Say It sentence ${question.tatoeba}`, lines: reportLines(question) }}>
      <div className="pt-5 pb-4.5 text-center md:pt-8 md:pb-6">
        <h1 ref={askRef} id="say-it-ask" className="text-lg md:text-xl md:leading-normal">
          Say this in <strong className="text-blue-ink font-extrabold">{question.style}</strong> Japanese.
        </h1>
        <p id="say-it-english" className="text-28 md:text-34 mt-2.5 leading-[1.35] font-extrabold text-balance wrap-anywhere md:leading-[1.35]">
          {question.en}
        </p>
        {/* The key: each question starts with the choice of the setup, also when it comes back. */}
        {question.words && <SayItWords key={session.log.length - (feedback ? 1 : 0)} words={question.words} startOpen={engine.options.sayIt.words === 'shown'} answered={!!feedback} />}
      </div>

      <div className="group/answer relative">
        <TypedAnswer
          inputRef={inputRef}
          answered={!!feedback}
          sentence={{ isReply: (value) => isSayItReply(value, question) }}
          label="Your sentence"
          placeholder="Type the whole sentence in romaji or kana"
          describedBy="say-it-ask say-it-english"
          error="Type the sentence in Japanese (kana or kanji). Romaji turns into kana as you type, so check for letters that did not."
          onAnswer={engine.submitAnswer}
          onNext={engine.proceed}
        />
        {feedback && (
          <p className="text-ink-soft text-17 mb-3 wrap-anywhere">
            Your sentence:{' '}
            <span lang="ja" className="text-foreground text-2xl font-semibold">
              {marked ? <MarkedAnswer start={marked.start} marked={marked.wrong} end={marked.end} tone="wrong" /> : feedback.response}
            </span>
          </p>
        )}
        <AnswerResult
          feedback={feedback}
          proceed={engine.proceed}
          ref={resultRef}
          nextRef={nextRef}
          acceptedLabel={
            <>
              {/* "Correct grammar" alone sounds like a right answer. */}
              <span className="sr-only">Wrong. </span>Correct grammar
            </>
          }
          accepted={<TargetPattern ja={question.ja} />}
          neutral={feedback?.grade?.result === 'different' ? 'Different grammar' : "We can't check this one"}
        />
      </div>

      {feedback && (
        <>
          <RealSentence question={question} />
          <Why>
            {feedback.steps && feedback.steps.length > 1 && <FormSteps steps={feedback.steps} />}
            <p className="text-17 max-w-[64ch] leading-[1.7] text-pretty">
              <MixedText text={question.patternName} /> means “<MixedText text={question.patternMeaning} />”.{' '}
              <Link href={`/grammar/${question.pattern}`} className="underline underline-offset-4">
                See this pattern
              </Link>
            </p>
          </Why>
        </>
      )}
    </QuestionScreen>
  )
}

/** The words of the Target Pattern in their right Form. */
const TargetPattern = ({ ja }: { ja: string }) => (
  <span lang="ja">
    {sayItParts(ja)
      .filter(({ target }) => target)
      .map(({ parts }, i) => (
        <Fragment key={i}>
          {i > 0 && ' … '}
          <RubyText text={parts} />
        </Fragment>
      ))}
  </span>
)

/** The Example Sentence with its furigana, its Target Pattern marked, its translation and its source. */
function RealSentence({ question }: { question: SayItQuestion }) {
  return (
    <section aria-labelledby="real-sentence" className="mt-5.5 rounded-lg border-2 px-5 py-3.5">
      <h2 id="real-sentence" className="text-ink-soft text-15 font-semibold">
        The real sentence
      </h2>
      <p lang="ja" className="text-28 mt-2 leading-[1.9] font-semibold wrap-anywhere">
        {sayItParts(question.ja).map(({ target, parts }, i) =>
          target ? (
            <ChangedPart key={i}>
              <RubyText text={parts} />
            </ChangedPart>
          ) : (
            <RubyText key={i} text={parts} />
          ),
        )}
      </p>
      <p className="text-ink-soft text-15">
        {question.en}{' '}
        <a href={`https://tatoeba.org/sentences/show/${question.tatoeba}`} target="_blank" rel="noreferrer" className="inline-block py-1 underline underline-offset-4">
          Tatoeba {question.tatoeba}
        </a>
      </p>
    </section>
  )
}

/** The exact question, for a report. */
const reportLines = (question: SayItQuestion): string[] => [
  `Say It: ${question.level}, ${question.patternName}, ${question.style}`,
  `English: ${question.en}`,
  `Tatoeba sentence: https://tatoeba.org/sentences/show/${question.tatoeba}`,
  `Sentence: ${sayItText(question.ja)}`,
]
