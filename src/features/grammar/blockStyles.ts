import type { BlockKind } from './grammarData'

// The label says what a block is to a screen reader, which has no color. No data imports: the client Grammar list uses this too.
// The key says what the color means to a learner who sees it, in the order of the entries.
export const BLOCK_STYLES: Record<BlockKind, { label: string; className: string; key: string; keyClassName: string }> = {
  slot: { label: 'Fill in', className: 'bg-slot text-blue-ink', key: 'You fill this in', keyClassName: 'bg-slot border-slot-edge' },
  particle: { label: 'Particle', className: 'bg-primary text-primary-foreground', key: 'Particle', keyClassName: 'bg-primary border-primary' },
  fixed: { label: 'Pattern', className: 'bg-pattern-words text-pattern-words-foreground', key: 'Stays the same', keyClassName: 'bg-pattern-words border-pattern-words-edge' },
}
