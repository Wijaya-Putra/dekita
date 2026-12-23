'use client'
import { useState } from 'react'
import { RubyText } from '@/components/ui/ruby-text'
import { AnswerList } from '@/features/practice/AnswerList'
import { HighlightedPhrase, YourAnswer } from '@/features/practice/QuestionParts'
import { AnswerResult } from '@/features/practice/ResultBar'
import { TypedAnswer } from '@/features/practice/TypedAnswer'
import { useQuestionFlow } from '@/features/practice/useQuestionFlow'
import { RuleText } from '@/features/practice/Why'
import type { SampleQuestion as Sample } from './sampleQuestions'

/** One Typed question at a time, made of the parts of the Practice question screen. Those parts import single files of the engine, because the whole engine would add 45 KB of rules to the landing page. */
export function SampleQuestion({ samples }: { samples: Sample[] }) {
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<{ correct: boolean; response: string } | null>(null)
  const sample = samples[index]
  const accepted = [...sample.answerKana, ...sample.answerKanji]
  const { questionRef, inputRef, resultRef, nextRef } = useQuestionFlow({ question: sample, feedback, choice: false, inPage: true, proceed })

  function proceed() {
    setIndex((index + 1) % samples.length)
    setFeedback(null)
  }

  return (
    <div ref={questionRef}>
      <div id="sample-question" className="pt-2 pb-4.5 text-center">
        <p className="text-lg md:text-xl md:leading-normal">
          <HighlightedPhrase phrase={sample.questionPhrase} highlight={sample.questionHighlight} />
        </p>
        <p lang="ja" className="text-38 md:text-44 mt-0.5 leading-[1.75] font-bold md:leading-[1.75]">
          <RubyText text={sample.givenWordHtml} />
        </p>
        <p className="text-muted-foreground text-17 mt-0.5">{sample.meaning}</p>
      </div>
      <div className="group/answer relative">
        <TypedAnswer
          inputRef={inputRef}
          answered={!!feedback}
          accepted={accepted}
          describedBy="sample-question"
          error="Type your answer in Japanese (kana or kanji). Romaji turns into kana as you type."
          onAnswer={(response) => setFeedback({ correct: accepted.includes(response), response })}
          onNext={proceed}
        />
        {feedback && !feedback.correct && <YourAnswer response={feedback.response} questionData={sample} />}
        <AnswerResult engine={{ feedback, proceed }} ref={resultRef} nextRef={nextRef} belowChoices={false} accepted={<AnswerList answers={sample.answerReadingHtml} />} />
      </div>
      {feedback && (
        <div className="mt-3.5">
          <RuleText rule={sample.rule} />
        </div>
      )}
    </div>
  )
}
