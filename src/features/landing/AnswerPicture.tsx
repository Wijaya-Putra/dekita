import { RubyText } from '@/components/ui/ruby-text'
import type { QuestionData } from '@/engine'
import { AnswerList } from '@/features/practice/AnswerList'
import { HighlightedPhrase, YourAnswer } from '@/features/practice/QuestionParts'
import { ResultBar } from '@/features/practice/ResultBar'
import { FormSteps, RuleText, Why } from '@/features/practice/Why'

/** A picture of the Practice screen after a wrong answer, made of its own parts. It leaves out every control, because none of them would do anything here. */
export function AnswerPicture({ question, response }: { question: QuestionData; response: string }) {
  const { steps, rule, meaning } = question.explanation
  return (
    <figure aria-label="Example: the screen after a wrong answer" className="bg-background text-foreground rounded-xl px-4 pt-4 pb-4.5 md:px-6 md:pt-5 md:pb-6">
      <div className="pb-3 text-center">
        <p className="text-lg">
          <HighlightedPhrase phrase={question.questionPhrase} highlight={question.questionHighlight} />
        </p>
        <p lang="ja" className="text-38 leading-[1.75] font-bold">
          <RubyText text={question.givenWordHtml} />
        </p>
        <p className="text-muted-foreground text-17">{meaning}</p>
      </div>
      <YourAnswer response={response} questionData={question} />
      <ResultBar correct={false} accepted={<AnswerList answers={question.answerReadingHtml} />} />
      <Why picture>
        <FormSteps steps={steps} />
        <RuleText rule={rule!} picture />
      </Why>
    </figure>
  )
}
