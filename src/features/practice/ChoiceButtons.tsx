import { useEffect, type ReactNode } from 'react'
import { OVERLAYS } from '@/features/practice/useQuestionFlow'
import type { Feedback } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

interface ChoiceButtonsProps {
  choices: string[]
  /** What each button shows instead of the plain choice, such as the choice with furigana. */
  labels?: ReactNode[]
  /** What each choice is, shown under it after the answer. */
  notes?: ReactNode[]
  /** The choices are sentences, so their text is smaller. */
  long?: boolean
  /** The choices are English: the Meaning Quiz. */
  english?: boolean
  accepted: string
  feedback: Feedback | null
  /** The 4 patterns of a Say It hint (issue #216). A pick is no answer: it has its own words, and the picked choice keeps the focus. */
  hint?: boolean
  onPick: (choice: string) => void
}

/**
 * The choices of every Choice question, one per row in the JLPT format (issue #180), so that all quiz types look the same.
 * After the answer they are flat, say in words which one is the Accepted Answer and which one the learner picked, and show their notes.
 * The keys 1–4 pick a choice.
 */
export function ChoiceButtons({ choices, labels, notes, long, english, accepted, feedback, hint, onPick }: ChoiceButtonsProps) {
  useEffect(() => {
    if (feedback) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
      // Not while the learner types in a text field, or uses a menu.
      if (e.target instanceof HTMLElement && (e.target.closest(`input, textarea, select, ${OVERLAYS}`) || e.target.isContentEditable)) return
      const choice = /^[1-4]$/.test(e.key) ? choices[Number(e.key) - 1] : undefined
      if (choice === undefined) return
      e.preventDefault()
      onPick(choice)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [choices, feedback, onPick])

  return (
    <div role="group" aria-label={hint ? 'Patterns' : 'Choices'} className="grid grid-cols-1 gap-2.5">
      {choices.map((choice, i) => {
        const picked = feedback?.response === choice
        const mark = feedback && (choice === accepted ? 'accepted' : picked ? 'picked' : null)
        return (
          <button
            key={choice}
            type="button"
            disabled={!!feedback && !(hint && picked)}
            onClick={() => !feedback && onPick(choice)}
            className={cn(
              'flex min-h-15 items-center gap-2.5 rounded-md border-2 px-3 py-2 text-left md:gap-4 md:px-4',
              !feedback && 'shadow-raised',
              mark === 'accepted' ? 'border-correct-edge bg-correct-tint' : mark === 'picked' ? 'border-wrong-edge bg-wrong-tint' : 'bg-background enabled:hover:border-blue-ink',
            )}
          >
            <span className="bg-secondary text-ink-soft flex size-7 shrink-0 items-center justify-center rounded-xs text-sm font-bold">{i + 1}</span>
            {/* The mark wraps below a long choice, so that a sentence keeps the full width on a phone. */}
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
              <span className="min-w-0 wrap-anywhere">
                <span lang={english ? undefined : 'ja'} className={cn('block leading-[1.6] font-medium', english || long ? 'text-lg' : 'text-19 md:text-22', long && '[word-break:auto-phrase]')}>
                  {labels?.[i] ?? choice}
                </span>
                {/* The note of an English choice is Japanese, and its furigana need room. */}
                {feedback && notes && <span className={cn('text-ink-soft text-15 block', english ? 'leading-[1.8]' : 'leading-normal')}>{notes[i]}</span>}
              </span>
              {mark && (
                <span className={cn('text-15 ml-auto font-bold', mark === 'accepted' ? 'text-correct' : 'text-wrong')}>
                  {!picked ? (hint ? 'This one' : 'Accepted Answer') : `Your ${hint ? 'pick' : 'answer'}${mark === 'accepted' ? ', correct' : ''}`}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
