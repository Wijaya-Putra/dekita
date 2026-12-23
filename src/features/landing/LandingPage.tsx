import { Search } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CardLink } from '@/components/ui/card'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import type { Rules, WordsMap } from '@/engine'
import { ALL_WORDS } from '@/features/dictionary/data'
import { GRAMMAR_PATTERNS, LEVELS } from '@/features/grammar/grammarData'
import { GUIDE_FORMS } from '@/features/guide/guideData'
import { PARTICLES } from '@/features/particles/particleData'
import { buildSampleQuestions } from './sampleQuestions'
import { SampleQuestion } from './SampleQuestion'

// A server component: the data stays at build time, and only the samples and the counts reach the browser.
const samples = buildSampleQuestions(wordsData as unknown as WordsMap, rulesData as unknown as Rules)

const WORD_COUNT = Object.keys(ALL_WORDS).length.toLocaleString('en')

const COUNTS: Array<[value: string, term: string]> = [
  [WORD_COUNT, 'Words'],
  [String(GUIDE_FORMS.length), 'Forms'],
  [String(GRAMMAR_PATTERNS.length), 'Grammar Patterns'],
  [String(PARTICLES.length), 'Particles'],
  [`${LEVELS[0]}–${LEVELS.at(-1)}`, 'JLPT Levels'],
]

const CARD = 'flex flex-col gap-4 p-5'
const CHIP = 'rounded-sm px-3 py-1.5 font-bold'

export function LandingPage() {
  return (
    <main>
      <section aria-labelledby="hero" className="mx-auto flex max-w-page flex-wrap items-center gap-10 px-4 py-12 md:px-6 sm:py-16">
        <div className="flex flex-[1_1_22rem] flex-col gap-6">
          <p className="text-blue-ink text-sm font-bold tracking-wide uppercase">Japanese verbs and adjectives</p>
          <h1 id="hero" className="text-4xl leading-tight font-black sm:text-5xl">
            Conjugate every Form until it feels natural.
          </h1>
          <p className="text-muted-foreground max-w-lg text-lg leading-relaxed">Type real answers for real Words. Each mistake comes back until you get it right.</p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Button size="lg" asChild>
              <Link href="/practice">Start practising</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/resources">Browse resources</Link>
            </Button>
          </div>
        </div>
        <div className="flex-[1_1_20rem] rounded-lg border-2 p-5">
          <SampleQuestion samples={samples} />
        </div>
      </section>

      <section aria-labelledby="refs" className="bg-muted/50 border-t-2">
        <div className="mx-auto max-w-page space-y-10 px-4 py-12 md:px-6 sm:py-16">
          <div className="max-w-2xl space-y-3">
            <h2 id="refs" className="text-3xl font-black">
              Stuck on a rule? Look it up.
            </h2>
            <p className="text-muted-foreground leading-relaxed">Every Form, Grammar Pattern and Particle has its own page. The Dictionary shows every Form of every Word.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <CardLink href="/resources" aria-labelledby="resources-card" className={CARD}>
              <span className="text-blue-ink text-sm font-bold uppercase">Resources</span>
              <h3 id="resources-card" className="text-2xl font-black">Forms, Grammar and Particles</h3>
              <span className="flex flex-wrap gap-2">
                <span className={`${CHIP} bg-muted`}>{GUIDE_FORMS.length} Forms</span>
                {PARTICLES.slice(0, 3).map(({ particle }) => (
                  <span key={particle} lang="ja" className={`${CHIP} bg-primary text-primary-foreground`}>
                    {particle}
                  </span>
                ))}
                <span className={`${CHIP} bg-muted`}>{GRAMMAR_PATTERNS.length} Grammar Patterns</span>
              </span>
              <span className="text-muted-foreground leading-relaxed">Read the structure first, then the meaning and real Example Sentences.</span>
            </CardLink>
            <CardLink href="/dictionary" aria-labelledby="dictionary-card" className={CARD}>
              <span className="text-blue-ink text-sm font-bold uppercase">Dictionary</span>
              <h3 id="dictionary-card" className="text-2xl font-black">Every Form of any Word</h3>
              <span aria-hidden className="text-muted-foreground flex h-12 items-center gap-2 rounded-md border-2 px-4">
                <Search className="size-5" />
                Search 行く, taberu, to read…
              </span>
              <span className="text-muted-foreground leading-relaxed">{WORD_COUNT} Words, with the conjugation of each Form.</span>
            </CardLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="contains" className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-page space-y-12 px-4 py-12 md:px-6 sm:py-16">
          <h2 id="contains" className="text-3xl font-black">
            What the site contains
          </h2>
          <dl className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {COUNTS.map(([value, term]) => (
              <div key={term} className="flex flex-col-reverse gap-1">
                <dt className="text-primary-foreground/80 font-medium">{term}</dt>
                <dd className="text-4xl font-black tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <Button size="lg" variant="outline" className="text-primary shadow-on-ink-edge border-0 focus-visible:outline-white" asChild>
            <Link href="/practice">Start practising</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}
