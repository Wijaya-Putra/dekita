import { useEffect, useEffectEvent, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { convertFinalN, convertRomajiAtCursor, convertSentenceAtCursor, romajiToKana, sentenceToKana } from '@/engine/romaji'
import { playTypingSfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

const JAPANESE_TEXT_PATTERN =
  /^[\u{3040}-\u{309f}\u{30a0}-\u{30ff}\u{3190}-\u{319f}\u{31f0}-\u{31ff}\u{3400}-\u{4dbf}\u{4e00}-\u{9ffc}\u{f900}-\u{faff}\u{ff00}-\u{ffef}]*$/u

interface TypedAnswerProps {
  inputRef: RefObject<HTMLInputElement | null>
  answered: boolean
  /** The Accepted Answers, when romaji must give katakana where they have it. */
  accepted?: string[]
  /** Shown when the answer is not Japanese. */
  error?: string
  /** Set when the answer is a whole sentence: it can have spaces and punctuation. isReply tells if the site can read it. */
  sentence?: { isReply: (value: string) => boolean }
  label?: string
  placeholder?: string
  /** The id of the question, for a page where the text field does not follow the question's heading. */
  describedBy?: string
  /** No sound while the learner types. */
  silent?: boolean
  hint?: { open: boolean; onToggle: () => void; children: ReactNode }
  /** Other buttons in front of Check. */
  actions?: ReactNode
  onAnswer: (answer: string) => void
  onNext: () => void
}

/**
 * The text field of a Typed question: romaji turns into kana while the learner types.
 * It stays in the page and keeps the focus after the answer, so that a phone keeps its keyboard open and its Enter goes on.
 */
export function TypedAnswer({ inputRef, answered, accepted, error = 'Type your answer in Japanese (kana or kanji). Romaji turns into kana as you type.', sentence, label = 'Your answer', placeholder = 'Type in romaji or kana', describedBy, silent, hint, actions, onAnswer, onNext }: TypedAnswerProps) {
  const [inputError, setInputError] = useState(false)
  // Show answer answers without a new reply, and the field stays for the next question.
  if (answered && inputError) setInputError(false)
  const showHint = !answered && hint?.open

  const convertEarlyText = useEffectEvent(() => {
    const el = inputRef.current
    if (el?.value) el.value = sentence ? sentenceToKana(el.value) : romajiToKana(el.value, accepted)
  })
  // The page shows the text field before its scripts load, and the text of that time is still romaji.
  useEffect(() => convertEarlyText(), [])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (answered) return onNext()
    const typed = inputRef.current?.value.trim() ?? ''
    const value = sentence ? sentenceToKana(typed) : convertFinalN(typed, accepted)
    if (!value) return
    if (!(sentence ? sentence.isReply(value) : JAPANESE_TEXT_PATTERN.test(value))) {
      setInputError(true)
      inputRef.current?.focus()
      return
    }
    onAnswer(value)
  }

  function handleInput(e: FormEvent<HTMLInputElement>) {
    if (answered) return
    if (!silent) playTypingSfx()
    setInputError(false)
    const el = e.currentTarget
    const cursor = el.selectionStart ?? el.value.length
    const result = sentence ? convertSentenceAtCursor(el.value, cursor) : convertRomajiAtCursor(el.value, cursor, accepted)
    if (result) {
      el.value = result.value
      el.setSelectionRange(result.cursorPos, result.cursorPos)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cn(answered && 'sr-only')}>
      {showHint && (
        <aside id="answer-hint" aria-label="Hint" className="bg-panel mb-4 space-y-1 rounded-lg px-4 py-3">
          {hint!.children}
        </aside>
      )}
      <Input
        ref={inputRef}
        lang="ja"
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint={answered ? 'next' : 'done'}
        onInput={handleInput}
        aria-invalid={inputError}
        aria-describedby={cn(describedBy, inputError && 'answer-error', showHint && 'answer-hint') || undefined}
        className={cn('text-26 md:text-26 h-16 rounded-md border-2 text-center placeholder:text-lg', sentence && 'max-md:placeholder:text-[min(1rem,4vw)]')}
      />
      {inputError && (
        <p id="answer-error" role="alert" className="text-destructive text-15 mt-2">
          {error}
        </p>
      )}
      {!answered && (
        <div className={cn('mt-4 flex gap-3', actions && 'max-md:flex-wrap')}>
          {hint && (
            <Button type="button" variant="outline" size="lg" className="h-13" onClick={hint.onToggle}>
              {hint.open ? 'Hide hint' : 'Hint'}
            </Button>
          )}
          {actions}
          <Button type="submit" size="lg" className={cn('h-13 flex-1 text-lg', actions && 'max-md:basis-full')}>
            Check
          </Button>
        </div>
      )}
    </form>
  )
}
