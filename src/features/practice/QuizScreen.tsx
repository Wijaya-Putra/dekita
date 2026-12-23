import { Volume2, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AnswerList } from '@/features/practice/AnswerList'
import { ChoiceButtons } from '@/features/practice/ChoiceButtons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { commaList, convertRomajiAtCursor, GROUP_HIGHLIGHTS, MEANING, type Choice } from '@/engine'
import { FeedbackBar } from '@/features/practice/FeedbackBar'
import { speak, useJapaneseVoice } from '@/features/practice/useJapaneseVoice'
import { playCorrectSfx, playTypingSfx, playWrongSfx } from '@/lib/sfx'

type Engine = ReturnType<typeof useQuizEngine>
type QuestionData = NonNullable<Engine['questionData']>

export const REPORT_URL = 'https://github.com/Wijaya-Putra/jp-verb-quiz/issues/new'

export const JAPANESE_TEXT_PATTERN =
  /^[\u{3040}-\u{309f}\u{30a0}-\u{30ff}\u{3190}-\u{319f}\u{31f0}-\u{31ff}\u{3400}-\u{4dbf}\u{4e00}-\u{9ffc}\u{f900}-\u{faff}\u{ff00}-\u{ffef}]*$/u

export function QuizScreen(engine: Engine) {
  const { session, questionData, feedback, showHint } = engine
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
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
      if (e.key !== 'Enter' || (e.target instanceof Element && e.target.closest('button'))) return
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

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 pt-4 md:px-6 md:pt-6">
      <QuizHeader session={session} onEnd={engine.endSession} />

      {questionData.levelLabels.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {questionData.levelLabels.map((label) => (
            <Badge key={label} variant="secondary">
              {label}
            </Badge>
          ))}
        </div>
      )}

      <div>
        <p className="sm:text-lg">
          <HighlightedPhrase phrase={questionData.questionPhrase} highlight={questionData.questionHighlight} />
        </p>
        <p className="mt-2 text-3xl break-words">
          {/* The Verb Group highlighter; red-pen text never sits on it. */}
          <span
            className="jp-text rounded-sm px-1.5"
            style={{ backgroundColor: GROUP_HIGHLIGHTS[questionData.explanation.group] }}
            dangerouslySetInnerHTML={{ __html: questionData.givenWordHtml }}
          />
        </p>
        {questionData.givenReading && (
          <p lang="ja" className="jp-text text-muted-foreground mt-1">
            {questionData.givenReading}
          </p>
        )}
        <p className="text-muted-foreground mt-2 text-sm">{questionData.explanation.meaning}</p>
        {questionData.sentence && (
          <div className="mt-4 border-t pt-3" data-testid="example-sentence">
            <span className="text-muted-foreground text-xs">{questionData.sentence.formLabel}</span>
            <p className="jp-text mt-1 text-xl">
              {questionData.sentence.before}
              <span className="text-blue-ink border-foreground mx-1 inline-block min-w-16 border-b-2 text-center" aria-label="blank">
                {feedback ? questionData.sentence.blank : ' '}
              </span>
              {questionData.sentence.after}
            </p>
            <p className="text-muted-foreground mt-1 text-sm">{questionData.sentence.en}</p>
          </div>
        )}
      </div>

      {feedback ? <Explanation questionData={questionData} /> : showHint && <Hint questionData={questionData} />}

      {/* Sticky above the phone tab bar; with interactive-widget=resizes-content (app/layout.tsx), both sit above the phone keyboard. */}
      <div className="bg-background sticky bottom-(--tab-bar-height) mt-auto md:bottom-0 space-y-3 border-t py-3">
        {choices ? (
          <ChoiceAnswer choices={choices} feedback={feedback} dictionaryHtml={questionData.explanation.dictionaryHtml} onPick={engine.submitAnswer} />
        ) : (
          <>
            {feedback && <AnswerComparison questionData={questionData} feedback={feedback} />}
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                ref={inputRef}
                lang="ja"
                placeholder="答え"
                aria-label="Your answer"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint={feedback ? 'next' : 'done'}
                onInput={handleInput}
                aria-invalid={inputError}
                aria-describedby={inputError ? 'answer-error' : undefined}
                className="jp-text text-blue-ink h-14 text-center text-2xl md:text-2xl"
              />
              {inputError && (
                <p id="answer-error" role="alert" className="text-sm text-destructive">
                  Type your answer in Japanese (kana or kanji). Romaji turns into kana as you type.
                </p>
              )}
              {!feedback && (
                <div className="flex gap-3">
                  <Button type="button" variant="outline" size="lg" className="shrink-0" onClick={engine.toggleHint}>
                    {showHint ? 'Hide hint' : 'Hint'}
                  </Button>
                  <Button type="submit" size="lg" className="flex-1">
                    Submit
                  </Button>
                </div>
              )}
            </form>
          </>
        )}
        <div className="flex items-center justify-between gap-4">
          <a href={reportHref(questionData)} target="_blank" rel="noreferrer" className="text-muted-foreground text-sm underline underline-offset-4">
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

/** The End-session button, the progress bar and "3 of 10". */
export function QuizHeader({ session, onEnd }: { session: NonNullable<Engine['session']>; onEnd: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <Button variant="ghost" size="icon-sm" className="text-muted-foreground shrink-0" onClick={onEnd} aria-label="End session" title="End session">
        <X />
      </Button>
      <Progress value={(session.masteredCount / session.totalQuestions) * 100} className="h-1 flex-1" aria-label="Progress" />
      <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
        {session.masteredCount} of {session.totalQuestions}
      </span>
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

// "te-form" already says "form": "the te-form", "the past negative", "the dictionary form".
const formName = (form: string) => (form === 'dictionary' ? 'dictionary form' : form)

/**
 * The 4 choices; after the answer, the bar above them names the Form of each choice.
 * An English choice of the Meaning Quiz is named by its Japanese Form instead.
 */
function ChoiceAnswer({ choices, feedback, dictionaryHtml, onPick }: { choices: Choice[]; feedback: Engine['feedback']; dictionaryHtml: string; onPick: (choice: string) => void }) {
  const answer = choices.find((c) => c.accepted)!
  const distractors = choices.filter((c) => !c.accepted)
  const explanation = answer.jp
    ? `${answer.jp} is the ${formName(answer.form)} of ${dictionaryHtml}.${distractors.length > 0 ? ` ${commaList(distractors.map((c) => `"${c.html}" is ${c.jp}`))}.` : ''}`
    : `${answer.html} is the ${formName(answer.form)}.${distractors.length > 0 ? ` ${commaList(distractors.map((c) => `${c.html} is the ${formName(c.form)}`))}.` : ''}`
  return (
    <div className="space-y-3">
      {feedback && (
        <FeedbackBar correct={feedback.correct}>
          <span className="block font-normal">{explanation}</span>
        </FeedbackBar>
      )}
      <ChoiceButtons choices={choices.map((c) => c.text)} labels={choices.map((c) => c.html)} english={!!answer.jp} accepted={answer.text} feedback={feedback} onPick={onPick} />
    </div>
  )
}

/** Bolds the `highlight` substring within `phrase`, e.g. "convert the following to the **present tense**". */
function HighlightedPhrase({ phrase, highlight }: { phrase: string; highlight: string }) {
  const idx = highlight ? phrase.indexOf(highlight) : -1
  if (idx === -1) return <>{phrase}</>
  return (
    <>
      {phrase.slice(0, idx)}
      <strong>{highlight}</strong>
      {phrase.slice(idx + highlight.length)}
    </>
  )
}

/** Hint and explanation sit beside the question like a teacher's note in the margin. */
const MARGIN_NOTE = 'border-l-2 border-border pl-4 text-left'

function Hint({ questionData }: { questionData: QuestionData }) {
  const { explanation } = questionData
  return (
    <aside aria-label="Hint" className={MARGIN_NOTE + ' space-y-2 text-sm'}>
      <p>
        This word is a <strong>{explanation.groupLabel}</strong>.
      </p>
      <p>{explanation.conversionHint}</p>
    </aside>
  )
}

function AnswerComparison({
  questionData,
  feedback,
}: {
  questionData: NonNullable<Engine['questionData']>
  feedback: NonNullable<Engine['feedback']>
}) {
  return (
    <div className="space-y-2">
      <p>
        <span className="text-muted-foreground text-sm">Your answer: </span>
        <span className="jp-text text-blue-ink text-xl">{feedback.response}</span>
      </p>
      <FeedbackBar correct={feedback.correct} className="[&_[data-slot=badge]]:text-destructive">
        {!feedback.correct && (
          <>
            Accepted Answer: <AnswerList answers={questionData.answerReadingHtml} />
          </>
        )}
      </FeedbackBar>
    </div>
  )
}

function Explanation({ questionData }: { questionData: NonNullable<Engine['questionData']> }) {
  const { explanation } = questionData
  const voice = useJapaneseVoice()
  return (
    <aside aria-label="Explanation" className={MARGIN_NOTE + ' space-y-4'}>
      <div>
        <h3 className="font-semibold">Root Word</h3>
        <p className="flex items-center gap-1.5">
          <span className="jp-text" dangerouslySetInnerHTML={{ __html: explanation.dictionaryHtml }} />
          {voice && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => speak(explanation.reading, voice)}
              aria-label="Play pronunciation"
              title="Play pronunciation"
            >
              <Volume2 />
            </Button>
          )}
        </p>
        {explanation.sentenceJp && (
          <>
            <p className="text-muted-foreground jp-text text-sm">{explanation.sentenceJp}</p>
            <p className="text-muted-foreground text-sm">{explanation.sentenceEn}</p>
          </>
        )}
        {explanation.notes && <p className="mt-2 text-sm">{explanation.notes}</p>}
      </div>
      {/* The feedback bar of a Meaning Quiz question already names the Form of every choice. */}
      {questionData.spec.transformation.type !== MEANING && <FormSteps questionData={questionData} />}
    </aside>
  )
}

/** Steps 1 and 2 of the explanation: from the given Form to the asked Form. */
function FormSteps({ questionData }: { questionData: NonNullable<Engine['questionData']> }) {
  const { explanation } = questionData
  return (
    <>
      <div>
        <h3 className="font-semibold">1. Recognise the given form</h3>
        <p>
          This is the {explanation.givenTags.join(', ') || 'plain'} form of the {explanation.groupLabel}.
        </p>
      </div>
      <div>
        <h3 className="font-semibold">2. Produce the required form</h3>
        <p>
          The question asked for the <strong>{explanation.transformPhrase}</strong> version, giving the {explanation.answerTags.join(', ')} form:
        </p>
        <p>
          <AnswerList answers={questionData.answerReadingHtml} />
        </p>
        {explanation.rule && (
          <p className="mt-2 text-sm">
            <span className="text-muted-foreground">Rule: </span>
            {explanation.rule.exception && <Badge variant="secondary" className="mr-1.5">Exception</Badge>}
            <span className="jp-text">{explanation.rule.text}</span>{' '}
            <Link href={explanation.rule.formHref} className="underline underline-offset-4">
              {explanation.rule.linkText}
            </Link>
          </p>
        )}
        {questionData.isTrick && <p className="text-muted-foreground text-sm italic">This was a trick question — the form was already correct.</p>}
      </div>
    </>
  )
}
