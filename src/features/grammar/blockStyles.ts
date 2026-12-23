import type { BlockKind } from './grammarData'

// The label says what a block is to a screen reader, which has no color. No data imports: the client Grammar list uses this too.
export const BLOCK_STYLES: Record<BlockKind, { label: string; className: string }> = {
  slot: { label: 'Fill in', className: 'bg-slot text-blue-ink' },
  fixed: { label: 'Pattern', className: 'bg-pattern-words text-pattern-words-foreground' },
  particle: { label: 'Particle', className: 'bg-primary text-primary-foreground' },
}
