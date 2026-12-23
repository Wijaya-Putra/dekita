import type { ReactNode } from 'react'
import type { JlptLevel } from '@/engine/jlpt'

/** A short fact beside the title of a page. */
export function TitleBadge({ children }: { children: ReactNode }) {
  return <span className="bg-slot text-blue-ink rounded-xs px-2.5 py-0.75 text-sm font-bold whitespace-nowrap">{children}</span>
}

/** The estimated JLPT Level of a Word, a Grammar Pattern or a Particle, beside the title of its page. */
export function LevelBadge({ level }: { level: JlptLevel }) {
  return <TitleBadge>{level} (est.)</TitleBadge>
}
