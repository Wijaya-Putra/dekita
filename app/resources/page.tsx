import { CardLink } from '@/components/ui/card'
import { GRAMMAR_PATTERNS, LEVELS } from '@/features/grammar/grammarData'
import { formLabel, ALL_FORMS } from '@/features/guide/guideData'
import { PARTICLES } from '@/features/particles/particleData'
import { pageMetadata } from '@/lib/site'
import { cn } from '@/lib/utils'

export const metadata = pageMetadata({
  title: 'Resources: Japanese Forms, Particles and Grammar',
  description: 'Read how Japanese works: the rule of every Form, the uses of every Particle, and the structure and Example Sentences of every Grammar Pattern.',
  path: '/resources',
})

const FORM_CHIPS = ['te-form', 'past', 'potential']
const GRAMMAR_CHIPS = ['te-mo-ii', 'tai', 'node'].map((slug) => GRAMMAR_PATTERNS.find((p) => p.slug === slug)!.pattern)

const CARDS: Array<{ href: string; count: string; title: string; chips: string[]; chipLang?: string; chipClassName?: string; text: string }> = [
  { href: '/forms', count: `${ALL_FORMS.length} Forms`, title: 'Forms', chips: FORM_CHIPS.map(formLabel), text: 'How each Form changes a Word, with the rule for each Verb Group.' },
  {
    href: '/particles',
    count: `${PARTICLES.length} Particles`,
    title: 'Particles',
    chips: PARTICLES.slice(0, 4).map((p) => p.particle),
    chipLang: 'ja',
    // Navy, like a particle block in a structure.
    chipClassName: 'bg-primary text-primary-foreground',
    text: 'The small words that tell each part of a sentence its job.',
  },
  {
    href: '/grammar',
    count: `${GRAMMAR_PATTERNS.length} Grammar Patterns · ${LEVELS[0]}–${LEVELS.at(-1)}`,
    title: 'Grammar',
    chips: GRAMMAR_CHIPS,
    chipLang: 'ja',
    text: 'Every Grammar Pattern by JLPT Level, with its structure first.',
  },
]

export default function ResourcesPage() {
  return (
    <main className="mx-auto max-w-page space-y-10 p-4 md:p-6 md:pt-12">
      <header className="max-w-2xl space-y-3">
        <h1 className="text-4xl font-black">Resources</h1>
        <p className="text-muted-foreground leading-relaxed">Read how Japanese works. Start with the Forms, then the Particles, then the Grammar Patterns that build on both.</p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map(({ href, count, title, chips, chipLang, chipClassName = 'bg-muted', text }) => (
          <CardLink
            key={href}
            href={href}
            className="flex flex-col gap-4 p-5"
          >
            <span className="text-primary text-sm font-bold uppercase">{count}</span>
            <h2 className="text-2xl font-black">{title}</h2>
            <span className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <span key={chip} lang={chipLang} className={cn('rounded-sm px-3 py-1.5 font-bold', chipClassName)}>
                  {chip}
                </span>
              ))}
            </span>
            <span className="text-muted-foreground leading-relaxed">{text}</span>
          </CardLink>
        ))}
      </div>
    </main>
  )
}
