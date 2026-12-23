import { cn } from '@/lib/utils'
import { MixedText } from './mixed-text'

/** The body of a content file: its paragraphs have an empty line between them. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('space-y-3 text-pretty', className)}>
      {text.split(/\n\s*\n/).map((paragraph) => (
        <p key={paragraph}>
          <MixedText text={paragraph} />
        </p>
      ))}
    </div>
  )
}
