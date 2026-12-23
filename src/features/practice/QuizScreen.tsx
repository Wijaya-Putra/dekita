import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AnswerList } from '@/features/practice/AnswerList'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { RubyText } from '@/components/ui/ruby-text'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { answerDiff, commaList, convertRomajiAtCursor, formName, MEANING, type Choice } from '@/engine'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'
import { ResultBar } from '@/features/practice/ResultBar'
import { FormWhy } from '@/features/practice/Why'
import { playCorrectSfx, playTypingSfx, playWrongSfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

type Engine = ReturnType<typeof useQuizEngine>
type QuestionData = NonNullable<Engine['questionData']>

export const REPORT_URL = 'https://github.com/Wijaya-Putra/jp-verb-quiz/issues/new'

export const JAPANESE_TEXT_PATTERN =
  /^[\u{3040}-\u{309f}\u{30a0}-\u{30ff}\u{3190}-\u{319f}\u{31f0}-\u{31ff}\u{3400}-\u{4dbf}\u{4e00}-\u{9ffc}\u{f900}-\u{faff}\u{ff00}-\u{ffef}]*$/u

export function QuizScreen(engine: Engine) {
  const { session, questionData, feedback, showHint } = engine
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const topRef = useRef<HTMLElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const choices = questionData?.choices ?? null
  const [inputError, setInputError] = useState(false)

  // The input stays mounted during feedback, so that a phone keeps its keyboard open. Clear it for each new question.
  useEffect(() => {
    if (inputRef.current) inputRef.current.value = ''
  }, [questionData])

  useEffect(() => {
    // A Choice question has no text box: after the answer, Enter or Space on the focused Next goes on.
    if (choices && feedback) nextRef.current?.focus()
    else inputRef.current?.focus()
  }, [choices, feedback, questionData, showHint])

  // The phone keyboard leaves room for half of the page: show the start of each question, and then its result.
  useEffect(() => {
    topRef.current?.scrollIntoView?.({ block: 'start' })
  }, [questionData])
  useEffect(() => {
    if (feedback) resultRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [feedback])

  useEffect(() => {
    if (!feedback) return
    if (feedback.correct) playCorrectSfx()
    else playWrongSfx()
  }, [feedback])

  // Accessibility: once feedback is showing, Enter advances straight to the next
  // question without a mouse click. Tab keeps its normal job (reaching the audio
  // and End-session buttons), and Enter on a focused button keeps its own action.
  useEffect(() => {
    if (!feedback) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Enter') return
      // A key that is still down from the answer must not press Next.
      if (e.repeat) return e.preventDefault()
      if (e.target instanceof Element && e.target.closest('button, a')) return
      e.preventDefault()
      engine.proceed()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [feedback, engine])

  if (!session || !questionData) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (feedback) {
      engine.proceed()
      return
    }
    // romaji-assist only turns "n" into ん once the next letter arrives, so a final "n" is still raw
    const value = (inputRef.current?.value.trim() ?? '').replace(/n$/, questionData!.isKatakana ? 'ン' : 'ん')
    if (!value) return
    if (!JAPANESE_TEXT_PATTERN.test(value)) {
      setInputError(true)
      inputRef.current?.focus()
      return
    }
    engine.submitAnswer(value)
  }

  function handleInput(e: React.FormEvent<HTMLInputElement>) {
    if (feedback) return
    playTypingSfx()
    setInputError(false)
    const el = e.currentTarget
    const pos = el.selectionStart ?? el.value.length
    const result = convertRomajiAtCursor(el.value, pos, questionData!.isKatakana)
    if (result) {
      el.value = result.value
      el.setSelectionRange(result.cursorPos, result.cursorPos)
    }
  }

  const acceptedChoice = choices?.find((c) => c.accepted)

  return (
    <main ref={topRef} className="max-w-quiz mx-auto w-full px-4 pt-3 md:px-6 md:pt-6">
      <QuizHeader session={session} onEnd={engine.endSession} />
      {/* With automatic next, a right answer shows no result bar, so this says it to a screen reader. The count makes each text new. */}
      {engine.options.flags.go_to_next_question && (
        <p role="status" aria-label="Last answer" className="sr-only">
          {!feedback && session.log.at(-1)?.correct && `Correct. ${session.masteredCount} of ${session.totalQuestions} done.`}
        </p>
      )}

      <div className="pt-5 pb-4.5 text-center md:pt-8 md:pb-6">
        <h1 className="text-lg md:text-xl md:leading-normal">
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
              <span className="text-blue-ink border-blue-ink mx-1 inline-block min-w-[1.7em] border-b-3 leading-[1.3] font-extrabold" aria-label="blank">
                {feedback ? questionData.sentence.blank : ' '}
              </span>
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
            english={!!acceptedChoice!.jp}
            accepted={acceptedChoice!.text}
            feedback={feedback}
            onPick={engine.submitAnswer}
          />
        ) : (
          <>
            {/* The text field stays in the page and keeps the focus after the answer, so that a phone keeps its keyboard open and its Enter goes on. */}
            <form onSubmit={handleSubmit} className={cn(feedback && 'sr-only')}>
              {!feedback && showHint && <Hint questionData={questionData} />}
              <Input
                ref={inputRef}
                lang="ja"
                placeholder="Type in romaji or kana"
                aria-label="Your answer"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint={feedback ? 'next' : 'done'}
                onInput={handleInput}
                aria-invalid={inputError}
                aria-describedby={cn(inputError && 'answer-error', showHint && !feedback && 'answer-hint') || undefined}
                className="text-26 md:text-26 h-16 rounded-md border-2 text-center placeholder:text-lg"
              />
              {inputError && (
                <p id="answer-error" role="alert" className="text-destructive text-15 mt-2">
                  Type your answer in Japanese (kana or kanji). Romaji turns into kana as you type.
                </p>
              )}
              {!feedback && (
                <div className="mt-4 flex gap-3">
                  <Button type="button" variant="outline" size="lg" className="h-13" onClick={engine.toggleHint}>
                    {showHint ? 'Hide hint' : 'Hint'}
                  </Button>
                  <Button type="submit" size="lg" className="h-13 flex-1 text-lg">
                    Check
                  </Button>
                </div>
              )}
            </form>
            {feedback && !feedback.correct && <YourAnswer response={feedback.response} questionData={questionData} />}
          </>
        )}
        <div ref={resultRef} className={cn(choices && feedback && 'mt-4.5')}>
          <ResultBar correct={feedback?.correct ?? null} accepted={<AnswerList answers={acceptedChoice ? [acceptedChoice.html] : questionData.answerReadingHtml} />}>
            {/* While the hidden text field has the focus, Enter means Next, so Next shows the focus ring. */}
            <Button
              ref={nextRef}
              type="button"
              size="lg"
              className="outline-ring w-full min-w-30 text-lg outline-offset-2 group-has-[input:focus]/answer:outline-3 md:w-auto"
              onClick={engine.proceed}
            >
              Next
            </Button>
          </ResultBar>
        </div>
      </div>

      {feedback && choices && (
        <p className="mt-4 leading-[1.7]">
          <RubyText text={choiceForms(choices, questionData.explanation.dictionaryHtml)} />
        </p>
      )}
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

/** Names the Form of each choice. An English choice of the Meaning Quiz is named by its Japanese Form instead. */
function choiceForms(choices: Choice[], dictionaryHtml: string): string {
  const answer = choices.find((c) => c.accepted)!
  const distractors = choices.filter((c) => !c.accepted)
  return answer.jp
    ? `${answer.jp} is the ${formName(answer.form)} of ${dictionaryHtml}.${distractors.length > 0 ? ` ${commaList(distractors.map((c) => `"${c.html}" is ${c.jp}`))}.` : ''}`
    : `${answer.html} is the ${formName(answer.form)}.${distractors.length > 0 ? ` ${commaList(distractors.map((c) => `${c.html} is the ${formName(c.form)}`))}.` : ''}`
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
    <aside id="answer-hint" aria-label="Hint" className="bg-panel mb-4 space-y-1 rounded-lg px-4 py-3">
      <p>
        This word is a <strong>{explanation.groupLabel}</strong>.
      </p>
      <p>{explanation.conversionHint}</p>
    </aside>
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
