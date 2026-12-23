import Link from 'next/link'
import { RubyText } from '@/components/ui/ruby-text'
import { particleFurigana } from '@/engine'
import { AnswerList } from '@/features/practice/AnswerList'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { Gap, LastAnswer, NextButton, QuizHeader, REPORT_URL } from '@/features/practice/QuizScreen'
import { ResultBar } from '@/features/practice/ResultBar'
import { TypedAnswer } from '@/features/practice/TypedAnswer'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { useQuestionFlow } from '@/features/practice/useQuestionFlow'
import { Why } from '@/features/practice/Why'
import { cn } from '@/lib/utils'

type Engine = ReturnType<typeof useQuizEngine>
type Question = NonNullable<Engine['particleQuestion']>

/** A Particle Question: a real sentence with furigana, one Particle blanked out, and its translation; Typed (issue #121) or Choice (issue #122). */
export function ParticleQuizScreen(engine: Engine) {
  const { session, particleQuestion: question, feedback } = engine
  const choices = question?.choices ?? null
  const { topRef, askRef, inputRef, resultRef, nextRef } = useQuestionFlow({ question, feedback, choice: !!choices, proceed: engine.proceed })

  if (!session || !question) return null
  const [before, after] = particleFurigana(question)

  return (
    <main ref={topRef} className="max-w-quiz mx-auto w-full px-4 pt-3 md:px-6 md:pt-6">
      <QuizHeader session={session} onEnd={engine.endSession} />
      <LastAnswer engine={engine} />

      <div className="pt-5 pb-4.5 text-center md:pt-8 md:pb-6">
        {/* No focus ring: the heading is not a control. */}
        <h1 ref={askRef} tabIndex={choices ? -1 : undefined} aria-describedby="particle-sentence" className="text-lg focus-visible:outline-none md:text-xl md:leading-normal">
          Fill in the missing <strong className="text-blue-ink font-extrabold">particle</strong>
        </h1>
        <div id="particle-sentence">
          <p lang="ja" data-testid="particle-sentence" className="text-25 leading-[1.9] font-semibold text-balance [word-break:auto-phrase] md:text-32 md:leading-[1.9]">
            <RubyText text={before} />
            <Gap>{feedback && question.particle}</Gap>
            <RubyText text={after} />
          </p>
          <p className="text-muted-foreground text-17 mt-0.5">{question.en}</p>
        </div>
      </div>

      <div className="group/answer relative">
        {choices ? (
          <ChoiceButtons choices={choices} accepted={question.particle} feedback={feedback} onPick={engine.submitAnswer} />
        ) : (
          <>
            <TypedAnswer
              inputRef={inputRef}
              answered={!!feedback}
              error="Type the particle in Japanese. Romaji turns into kana as you type."
              onAnswer={engine.submitAnswer}
              onNext={engine.proceed}
            />
            {/* The whole Particle is wrong, so no part of it is marked. */}
            {feedback && !feedback.correct && (
              <p className="text-ink-soft text-17 mb-3 wrap-anywhere">
                Your answer:{' '}
                <span lang="ja" className="text-foreground text-2xl font-semibold">
                  {feedback.response}
                </span>
              </p>
            )}
          </>
        )}
        <div ref={resultRef} className={cn(choices && feedback && 'mt-4.5')}>
          <ResultBar correct={feedback?.correct ?? null} accepted={<AnswerList answers={[question.particle]} />}>
            <NextButton ref={nextRef} onClick={engine.proceed} />
          </ResultBar>
        </div>
      </div>

      {feedback && (
        <Why>
          <p className="text-17 max-w-[64ch] leading-[1.7] text-pretty">
            <span lang="ja" className="font-semibold">
              {question.particle}
            </span>
            {question.use ? `: ${question.use}.` : ' is the particle of this sentence.'}{' '}
            <Link href={`/particles/${question.slug}`} className="underline underline-offset-4">
              See the Particle <span lang="ja">{question.particle}</span>
            </Link>
          </p>
        </Why>
      )}

      <div className="text-muted-foreground text-15 mt-6.5">
        <a href={reportHref(question)} target="_blank" rel="noreferrer" className="inline-block py-2 underline underline-offset-4">
          Report a problem
        </a>
      </div>
    </main>
  )
}

/** A new GitHub issue that names the exact sentence and, in Choice style, its choices. */
function reportHref(question: Question): string {
  const lines = [
    `Particle: ${question.particle}`,
    `Tatoeba sentence: https://tatoeba.org/sentences/show/${question.id}`,
    `Sentence: ${question.ja}`,
    `Translation: ${question.en}`,
    ...(question.choices ? [`Choices: ${question.choices.join(' / ')}`] : []),
    '',
    'What is wrong:',
  ]
  return `${REPORT_URL}?${new URLSearchParams({ title: `Problem with Particle sentence ${question.id}`, body: lines.join('\n') })}`
}
