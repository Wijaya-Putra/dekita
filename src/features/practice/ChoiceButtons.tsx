import { useEffect, type ReactNode } from 'react'
import type { Feedback } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

interface ChoiceButtonsProps {
  choices: string[]
  /** What each button shows instead of the plain choice, such as the choice with furigana. */
  labels?: ReactNode[]
  /** The choices are sentences, so their text is smaller. */
  long?: boolean
  /** The choices are English: the Meaning Quiz. */
  english?: boolean
  accepted: string
  feedback: Feedback | null
  onPick: (choice: string) => void
}

/**
 * The choices of every Choice question, one per row in the JLPT format (issue #180), so that all quiz types look the same.
 * After the answer, the Accepted Answer and a wrong pick are marked. The keys 1–4 pick a choice.
 */
export function ChoiceButtons({ choices, labels, long, english, accepted, feedback, onPick }: ChoiceButtonsProps) {
  useEffect(() => {
    if (feedback) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
      // Not while the learner types in a text field.
      if (e.target instanceof HTMLElement && (e.target.closest('input, textarea, select') || e.target.isContentEditable)) return
      const choice = /^[1-4]$/.test(e.key) ? choices[Number(e.key) - 1] : undefined
      if (choice === undefined) return
      e.preventDefault()
      onPick(choice)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [choices, feedback, onPick])

  return (
    <div role="group" aria-label="Choices" className="grid grid-cols-1 gap-2">
      {choices.map((choice, i) => {
        const picked = feedback?.response === choice
        const mark = feedback && (choice === accepted ? 'accepted' : picked ? 'picked' : null)
        return (
          <button
            key={choice}
            type="button"
            disabled={!!feedback}
            onClick={() => onPick(choice)}
            className={cn(
              'focus-visible:ring-ring flex min-h-14 items-center gap-3 rounded-md border-2 border-b-4 px-4 py-2 text-left outline-none focus-visible:ring-2',
              mark === 'accepted' ? 'border-correct bg-correct-tint' : mark === 'picked' ? 'border-destructive bg-wrong-tint' : 'border-input bg-background enabled:hover:bg-accent',
            )}
          >
            <span className="text-muted-foreground rounded-sm border px-2 text-sm font-semibold">{i + 1}</span>
            {/* The mark wraps below a long choice, so that a sentence keeps the full width on a phone. */}
            <span className="flex flex-1 flex-wrap items-center gap-x-3">
              <span lang={english ? undefined : 'ja'} className={cn(!english && 'jp-text', long ? 'text-base' : 'text-xl')}>
                {labels?.[i] ?? choice}
              </span>
              {mark && (
                <span className={cn('ml-auto text-sm font-semibold', mark === 'accepted' ? 'text-correct' : 'text-destructive')}>{picked ? 'Your answer' : 'Accepted Answer'}</span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
