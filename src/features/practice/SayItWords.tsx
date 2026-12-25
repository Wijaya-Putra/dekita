import { useId, useState } from 'react'
import { RubyText } from '@/components/ui/ruby-text'
import type { SayItQuestion } from '@/engine'

/** The main words of a Say It question (issue #215), with the button that shows and hides them. They are a hint, so after the answer they always show. */
export function SayItWords({ words, startOpen, answered }: { words: NonNullable<SayItQuestion['words']>; startOpen: boolean; answered: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const id = useId()
  if (!words.length) return answered ? null : <p className="text-muted-foreground mt-3 text-base">No words to show for this sentence.</p>
  return (
    <>
      {(open || answered) && (
        <ul id={id} aria-label="Words" className="text-ink-soft text-17 mt-3.5 flex flex-wrap items-baseline justify-center gap-x-5.5 gap-y-2">
          {words.map(([word, meaning]) => (
            <li key={word} className="wrap-anywhere">
              <span lang="ja" className="text-foreground text-xl mr-1 font-semibold">
                <RubyText text={word} />
              </span>{' '}
              {meaning}
            </li>
          ))}
        </ul>
      )}
      {!answered && (
        <button type="button" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)} className="text-blue-ink mt-2 min-h-11 px-1 text-base font-semibold underline underline-offset-4">
          {open ? 'Hide words' : 'Show words'}
        </button>
      )}
    </>
  )
}
