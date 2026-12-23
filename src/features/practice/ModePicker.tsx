import type { ReactNode } from 'react'
import type { Mode } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'

const MODES: Array<[Mode, string, string]> = [
  ['conjugation', 'Conjugation', 'Change a Word into the Form that the question asks for.'],
  ['meaning', 'Meaning Quiz', 'See a Form such as 食べなかった. Pick its meaning.'],
  ['particles', 'Particles', 'Fill the missing particle in a real sentence.'],
  ['jlpt', 'JLPT Drill', 'Original questions in the style of the JLPT. Untimed. Choice only.'],
]

/** Step 1 of /practice: the selected mode. */
export function ModePicker({ mode, onMode }: { mode: Mode; onMode: (mode: Mode) => void }) {
  return (
    <div role="group" aria-label="Mode" className="grid gap-2 sm:grid-cols-2">
      {MODES.map(([id, label, description]) => (
        <ModeItem key={id} id={id} pressed={mode === id} onClick={() => onMode(id)} description={description}>
          {label}
        </ModeItem>
      ))}
    </div>
  )
}

function ModeItem({ id, pressed, onClick, description, children }: { id: string; pressed: boolean; onClick: () => void; description: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-describedby={`mode-${id}`}
      onClick={onClick}
      className={cn(
        'rounded-md border px-4 py-3 text-left',
        pressed ? 'border-foreground ring-foreground bg-background ring-1' : 'hover:bg-accent border-input bg-background',
      )}
    >
      <span className="block font-semibold">{children}</span>
      {/* Kept out of the button's name; read as its description. */}
      <span id={`mode-${id}`} aria-hidden className="text-muted-foreground block text-sm">
        {description}
      </span>
    </button>
  )
}
