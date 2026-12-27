import { cn } from '@/lib/utils'
import { MODES, type Mode } from './modes'

/** The mode cards of /practice. No mode is selected while the page does not know it yet (null). */
export function ModePicker({ mode, onMode }: { mode: Mode | null; onMode: (mode: Mode) => void }) {
  return (
    <div role="group" aria-label="Mode" className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-5">
      {MODES.map(({ id, label, description }) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          aria-describedby={`mode-${id}`}
          onClick={() => onMode(id)}
          className={cn(
            'flex flex-col rounded-md border-2 px-3.5 py-3 text-left hover:border-blue-ink md:px-4 md:py-3.5',
            mode === id ? 'border-blue-ink bg-slot' : 'bg-background shadow-raised',
          )}
        >
          <span className={cn('font-extrabold md:text-lg md:leading-[1.4]', mode === id && 'text-blue-ink')}>{label}</span>
          {/* Kept out of the button's name; read as its description, also on a phone, where it does not show. */}
          <span id={`mode-${id}`} aria-hidden className={cn('text-15 mt-0.5 hidden leading-normal break-keep md:block', mode === id ? 'text-ink-soft' : 'text-muted-foreground')}>
            {description}
          </span>
        </button>
      ))}
    </div>
  )
}
