// Server only: it reads every Grammar Pattern and Particle. A client component must never import this module.
import type { BlockKind } from '@/features/grammar/grammarData'
import { GRAMMAR_PATTERNS, LEVELS } from '@/features/grammar/grammarData'
import { PARTICLES } from '@/features/particles/particleData'
import { ALL_FORMS, formLabel } from './guideData'

export interface ResourceCard {
  href: string
  title: string
  count: number
  /** What the count counts. */
  unit: string
  /** The JLPT Levels, when the count covers all of them. */
  levels?: string
  chips: string[]
  /** A chip looks like the block of a structure that it stands for. */
  chipKind: BlockKind
  text: string
}

/** The lists of the Resources, for a card on the landing page and on /resources. */
export const RESOURCE_CARDS: ResourceCard[] = [
  {
    href: '/forms',
    title: 'Forms',
    count: ALL_FORMS.length,
    unit: 'Forms',
    chips: ['te-form', 'past', 'potential'].map(formLabel),
    chipKind: 'slot',
    text: 'How each Form changes a Word, with the rule for each Verb Group.',
  },
  {
    href: '/particles',
    title: 'Particles',
    count: PARTICLES.length,
    unit: 'Particles',
    chips: PARTICLES.slice(0, 4).map((p) => p.particle),
    chipKind: 'particle',
    text: 'The small words that tell each part of a sentence its job.',
  },
  {
    href: '/grammar',
    title: 'Grammar',
    count: GRAMMAR_PATTERNS.length,
    unit: 'Grammar Patterns',
    levels: `${LEVELS[0]}–${LEVELS.at(-1)}`,
    chips: ['te-mo-ii', 'tai', 'node'].map((slug) => GRAMMAR_PATTERNS.find((p) => p.slug === slug)!.pattern),
    chipKind: 'fixed',
    text: 'Every Grammar Pattern by JLPT Level, with its meaning and structure.',
  },
]
