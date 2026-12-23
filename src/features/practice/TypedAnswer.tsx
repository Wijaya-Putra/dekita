import { useEffect, useEffectEvent, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { convertFinalN, convertRomajiAtCursor, romajiToKana } from '@/engine/romaji'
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
  /** The id of the question, for a page where the text field does not follow the question's heading. */
  describedBy?: string
  /** No sound while the learner types. */
  silent?: boolean
  hint?: { open: boolean; onToggle: () => void; children: ReactNode }
  onAnswer: (answer: string) => void
  onNext: () => void
}

/**
 * The text field of a Typed question: romaji turns into kana while the learner types.
 * It stays in the page and keeps the focus after the answer, so that a phone keeps its keyboard open and its Enter goes on.
 */
export function TypedAnswer({ inputRef, answered, accepted, error = 'Type your answer in Japanese (kana or kanji). Romaji turns into kana as you type.', describedBy, silent, hint, onAnswer, onNext }: TypedAnswerProps) {
  const [inputError, setInputError] = useState(false)
  const showHint = !answered && hint?.open

  const convertEarlyText = useEffectEvent(() => {
    const el = inputRef.current
    if (el?.value) el.value = romajiToKana(el.value, accepted)
  })
  // The page shows the text field before its scripts load, and the text of that time is still romaji.
  useEffect(() => convertEarlyText(), [])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (answered) return onNext()
    const value = convertFinalN(inputRef.current?.value.trim() ?? '', accepted)
    if (!value) return
    if (!JAPANESE_TEXT_PATTERN.test(value)) {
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
    const result = convertRomajiAtCursor(el.value, el.selectionStart ?? el.value.length, accepted)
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
        placeholder="Type in romaji or kana"
        aria-label="Your answer"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint={answered ? 'next' : 'done'}
        onInput={handleInput}
        aria-invalid={inputError}
        aria-describedby={cn(describedBy, inputError && 'answer-error', showHint && 'answer-hint') || undefined}
        className="text-26 md:text-26 h-16 rounded-md border-2 text-center placeholder:text-lg"
      />
      {inputError && (
        <p id="answer-error" role="alert" className="text-destructive text-15 mt-2">
          {error}
        </p>
      )}
      {!answered && (
        <div className="mt-4 flex gap-3">
          {hint && (
            <Button type="button" variant="outline" size="lg" className="h-13" onClick={hint.onToggle}>
              {hint.open ? 'Hide hint' : 'Hint'}
            </Button>
          )}
          <Button type="submit" size="lg" className="h-13 flex-1 text-lg">
            Check
          </Button>
        </div>
      )}
    </form>
  )
}
