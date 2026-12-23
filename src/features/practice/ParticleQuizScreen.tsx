import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { convertRomajiAtCursor } from '@/engine'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { FeedbackBar } from '@/features/practice/FeedbackBar'
import { JAPANESE_TEXT_PATTERN, QuizHeader, REPORT_URL } from '@/features/practice/QuizScreen'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { playCorrectSfx, playTypingSfx, playWrongSfx } from '@/lib/sfx'

type Engine = ReturnType<typeof useQuizEngine>
type Question = NonNullable<Engine['particleQuestion']>

/** A Particle Question: a real sentence with one Particle blanked out, its reading and its translation; Typed (issue #121) or Choice (issue #122). */
export function ParticleQuizScreen(engine: Engine) {
  const { session, particleQuestion: question, feedback } = engine
  const choices = question?.choices ?? null
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const [inputError, setInputError] = useState(false)

  // The input stays mounted during feedback, so that a phone keeps its keyboard open. Clear it for each new question.
  useEffect(() => {
    if (inputRef.current) inputRef.current.value = ''
    inputRef.current?.focus()
  }, [question])

  // A Choice question has no text field: after the answer, Enter or Space on the focused Next goes on.
  useEffect(() => {
    if (choices && feedback) nextRef.current?.focus()
  }, [choices, feedback])

  useEffect(() => {
    if (!feedback) return
    if (feedback.correct) playCorrectSfx()
    else playWrongSfx()
  }, [feedback])

  if (!session || !question) return null
  const blank = feedback ? question.particle : '＿'

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (feedback) return engine.proceed()
    const value = inputRef.current?.value.trim()
    if (!value) return
    if (!JAPANESE_TEXT_PATTERN.test(value)) return setInputError(true)
    engine.submitAnswer(value)
  }

  function handleInput(e: React.FormEvent<HTMLInputElement>) {
    if (feedback) return
    playTypingSfx()
    setInputError(false)
    const el = e.currentTarget
    const result = convertRomajiAtCursor(el.value, el.selectionStart ?? el.value.length)
    if (result) {
      el.value = result.value
      el.setSelectionRange(result.cursorPos, result.cursorPos)
    }
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 pt-4 md:px-6 md:pt-6">
      <QuizHeader session={session} onEnd={engine.endSession} />

      <div className="space-y-2 rounded-lg border p-4 text-center md:p-6">
        <p className="text-muted-foreground text-sm">Fill in the missing particle</p>
        <p lang="ja" data-testid="particle-sentence" className="jp-text text-2xl break-words sm:text-3xl">
          {question.ja.slice(0, question.blank[0])}
          <span className="text-blue-ink mx-1 font-semibold">{blank}</span>
          {question.ja.slice(question.blank[1])}
        </p>
        <p lang="ja" data-testid="particle-reading" className="jp-text text-muted-foreground">
          {question.kana.slice(0, question.kanaBlank[0])}
          {blank}
          {question.kana.slice(question.kanaBlank[1])}
        </p>
        <p className="text-muted-foreground text-sm">{question.en}</p>
      </div>

      {feedback && (
        <aside aria-label="Explanation" className="border-border space-y-1 border-l-2 pl-4 text-sm">
          <p>
            <span lang="ja" className="jp-text font-semibold">
              {question.particle}
            </span>
            {question.use ? `: ${question.use}.` : ' is the particle of this sentence.'}
          </p>
          <Link href={`/particles/${question.slug}`} className="underline underline-offset-4">
            See the Particle {question.particle}
          </Link>
        </aside>
      )}

      {/* Sticky above the phone tab bar, as on the other question screen. */}
      <div className="bg-background sticky bottom-(--tab-bar-height) mt-auto space-y-3 border-t py-3 md:bottom-0">
        {feedback && <FeedbackBar correct={feedback.correct}>{!feedback.correct && <>Accepted Answer: {question.particle}</>}</FeedbackBar>}
        {choices ? (
          <ChoiceButtons choices={choices} accepted={question.particle} feedback={feedback} onPick={engine.submitAnswer} />
        ) : (
          // After the answer only the text field is left, so Enter submits the form and goes on.
          <form onSubmit={handleSubmit} className="flex gap-3">
            <Input
              ref={inputRef}
              lang="ja"
              aria-label="Your answer"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={feedback ? 'next' : 'done'}
              onInput={handleInput}
              aria-invalid={inputError}
              aria-describedby={inputError ? 'answer-error' : undefined}
              className="jp-text text-blue-ink h-12 flex-1 text-xl md:text-xl"
            />
            {!feedback && (
              <Button type="submit" size="lg" className="h-12">
                Check
              </Button>
            )}
          </form>
        )}
        {inputError && (
          <p id="answer-error" role="alert" className="text-destructive text-sm">
            Type the particle in Japanese. Romaji turns into kana as you type.
          </p>
        )}
        <div className="flex items-center justify-between gap-4">
          <a href={reportHref(question)} target="_blank" rel="noreferrer" className="text-muted-foreground text-sm underline underline-offset-4">
            Report a problem
          </a>
          <Button ref={nextRef} type="button" size="lg" disabled={!feedback} onClick={engine.proceed}>
            Next
          </Button>
        </div>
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
