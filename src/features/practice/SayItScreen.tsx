import Link from 'next/link'
import { Fragment, useState } from 'react'
import { Button } from '@/components/ui/button'
import { MixedText } from '@/components/ui/mixed-text'
import { RubyText } from '@/components/ui/ruby-text'
import { isSayItReply, sayItId, sayItParts, sayItText, sentenceName, type SayItQuestion } from '@/engine'
import { QuestionScreen } from '@/features/practice/QuestionScreen'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'
import { AnswerResult } from '@/features/practice/ResultBar'
import { DIFFERENT, UNKNOWN } from '@/features/practice/SayItReview'
import { SayItSentence } from '@/features/practice/SayItSentence'
import { SayItWords } from '@/features/practice/SayItWords'
import { TypedAnswer } from '@/features/practice/TypedAnswer'
import { useQuestionFlow } from '@/features/practice/useQuestionFlow'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { FormSteps, Why } from '@/features/practice/Why'

/** A Say It question (issue #213): an English sentence and the style to say it in. The learner types the whole Japanese sentence. */
export function SayItScreen(engine: ReturnType<typeof useQuizEngine>) {
  const { session, sayItQuestion: question, feedback, showHint } = engine
  /** The pattern that the learner picked in the hint, with the number of the attempt: a question that comes back has a new hint. */
  const [pick, setPick] = useState<{ attempt: number; slug: string } | null>(null)
  const { topRef, askRef, inputRef, resultRef, nextRef } = useQuestionFlow({ question, feedback, choice: feedback?.outcome === 'shown', proceed: engine.proceed })

  if (!session || !question) return null
  const { hint } = question
  const attempt = session.log.length
  const picked = pick?.attempt === attempt ? pick.slug : null
  const marked = feedback?.grade?.marked
  const wrongStyle = feedback?.grade?.style

  return (
    <QuestionScreen engine={engine} ref={topRef} note={<span className="py-2">JLPT {question.level} (est.)</span>} report={{ subject: `Say It sentence ${sayItId(question)}`, lines: reportLines(question) }}>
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
          actions={
            <>
              {hint && (
                <Button type="button" variant="outline" size="lg" className="h-13 max-md:flex-1 max-md:px-3" aria-expanded={showHint} aria-controls={showHint ? 'say-it-hint' : undefined} onClick={engine.toggleHint}>
                  {showHint ? 'Hide hint' : 'Hint: 4 patterns'}
                </Button>
              )}
              <Button type="button" variant="outline" size="lg" className="h-13 max-md:flex-1 max-md:px-3" onClick={engine.showSayItAnswer}>
                Show answer
              </Button>
            </>
          }
          onAnswer={engine.submitAnswer}
          onNext={engine.proceed}
        />
        {hint && showHint && !feedback && (
          <section id="say-it-hint" aria-labelledby="say-it-hint-ask" className="mt-6.5">
            <h2 id="say-it-hint-ask" className="mb-2.5 text-lg font-extrabold">
              Which pattern says it?
            </h2>
            <ChoiceButtons
              hint
              choices={hint.map(({ slug }) => slug)}
              labels={hint.map(({ name }) => name)}
              notes={hint.map(({ meaning }) => <MixedText key={meaning} text={meaning} />)}
              accepted={question.pattern}
              feedback={picked === null ? null : { outcome: picked === question.pattern ? 'correct' : 'wrong', response: picked }}
              onPick={(slug) => setPick({ attempt, slug })}
            />
          </section>
        )}
        {feedback && feedback.outcome !== 'shown' && (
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
            wrongStyle ? (
              'Wrong style'
            ) : (
              <>
                {/* "Correct grammar" alone sounds like a right answer. */}
                <span className="sr-only">Wrong. </span>Correct grammar
              </>
            )
          }
          accepted={wrongStyle ? `use ${question.style} Japanese` : <TargetPattern ja={question.ja} />}
          neutral={feedback?.grade?.result === 'different' ? DIFFERENT : UNKNOWN}
          shown={<TargetPattern ja={question.ja} />}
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

/** The Example Sentence with its furigana, its Target Pattern marked, its translation and its source. One that AI wrote says so (issue #227). */
function RealSentence({ question }: { question: SayItQuestion }) {
  return (
    <section aria-labelledby="real-sentence" className="mt-5.5 rounded-lg border-2 px-5 py-3.5">
      <h2 id="real-sentence" className="text-ink-soft text-15 font-semibold">
        The {sentenceName([question.source])}
      </h2>
      <p lang="ja" className="text-28 mt-2 leading-[1.9] font-semibold wrap-anywhere">
        <SayItSentence ja={question.ja} />
      </p>
      <p className="text-ink-soft text-15">
        {question.en}{' '}
        {question.source === 'ai' ? (
          <span className="inline-block py-1">(Written by AI)</span>
        ) : (
          <a href={`https://tatoeba.org/sentences/show/${question.tatoeba}`} target="_blank" rel="noreferrer" className="inline-block py-1 underline underline-offset-4">
            Tatoeba {question.tatoeba}
          </a>
        )}
      </p>
    </section>
  )
}

/** The exact question, for a report. */
const reportLines = (question: SayItQuestion): string[] => [
  `Say It: ${question.level}, ${question.patternName}, ${question.style}`,
  `English: ${question.en}`,
  question.source === 'ai' ? `Sentence written by AI: ${sayItId(question)}` : `Tatoeba sentence: https://tatoeba.org/sentences/show/${question.tatoeba}`,
  `Sentence: ${sayItText(question.ja)}`,
]
