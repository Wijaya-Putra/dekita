import type { JlptLevel } from '@/engine/jlpt'

/** The estimated JLPT Level of a Grammar Pattern or a Particle, beside the title of its page. */
export function LevelBadge({ level }: { level: JlptLevel }) {
  return <span className="bg-slot text-blue-ink rounded-xs px-2.5 py-0.75 text-sm font-bold">{level} (est.)</span>
}
