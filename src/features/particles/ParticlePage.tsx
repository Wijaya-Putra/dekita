import Link from 'next/link'
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { CardLink } from '@/components/ui/card'
import { structureBlocks, type GrammarPattern } from '@/features/grammar/grammarData'
import { Source } from '@/features/grammar/GrammarPatternPage'
import { StructureBlocks } from '@/features/grammar/StructureBlocks'
import { RESOURCES } from '@/lib/site'
import { particleMark, type Particle } from './particleData'

/** An Example Sentence with the Particle of its use marked in the navy of a particle block. */
function MarkedSentence({ particle, match, ja }: { particle: string; match: string; ja: string }) {
  const mark = particleMark(particle, match, ja)
  if (!mark) return <>{ja}</>
  const [start, end] = mark
  return (
    <>
      {ja.slice(0, start)}
      <mark className="bg-primary text-primary-foreground rounded-sm px-0.5">{ja.slice(start, end)}</mark>
      {ja.slice(end)}
    </>
  )
}

/** One Particle page: the Particle large, then each use with its structure and Example Sentences, then the Grammar Patterns that use it. */
export function ParticlePage({ particle, patterns }: { particle: Particle; patterns: GrammarPattern[] }) {
  return (
    <main className="mx-auto max-w-3xl space-y-8 p-4 md:p-6">
      <BreadcrumbJsonLd trail={[RESOURCES, ['Particles', '/particles'], [particle.particle, `/particles/${particle.slug}`]]} />
      <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
        <Link href="/resources" className="hover:text-foreground underline underline-offset-4">
          Resources
        </Link>{' '}
        /{' '}
        <Link href="/particles" className="hover:text-foreground underline underline-offset-4">
          Particles
        </Link>
      </nav>

      <header className="flex flex-wrap items-center gap-6">
        <span
          aria-hidden="true"
          lang="ja"
          className="bg-primary text-primary-foreground flex h-28 min-w-28 items-center px-4 whitespace-nowrap justify-center rounded-lg text-6xl font-black"
        >
          {particle.particle}
        </span>
        <div className="space-y-2">
          <h1 className="text-3xl font-black">
            The particle <span lang="ja">{particle.particle}</span>
          </h1>
          <p className="text-muted-foreground">
            {particle.romaji} · JLPT {particle.level} (est.) · {particle.gloss}. {particle.uses.length} uses.
          </p>
        </div>
      </header>

      <div className="space-y-3">
        {particle.body.split(/\n\s*\n/).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {particle.uses.map((use, i) => (
        <section key={use.title} aria-labelledby={`use-${i + 1}`} className="space-y-4 rounded-lg border-2 p-5">
          <h2 id={`use-${i + 1}`} className="text-lg font-black">
            {i + 1} · {use.title}
          </h2>
          <div role="group" aria-label="Structure" className="flex flex-wrap items-stretch gap-3">
            <StructureBlocks blocks={structureBlocks(use.structure)} current={particle.slug} />
          </div>
          <ul className="space-y-3">
            {use.examples.map((sentence) => (
              <li key={sentence.ja} className="space-y-0.5">
                <p lang="ja" className="text-lg">
                  <MarkedSentence particle={particle.particle} match={use.match} ja={sentence.ja} />
                </p>
                {sentence.kana && sentence.kana !== sentence.ja && (
                  <p lang="ja" className="text-muted-foreground text-sm">
                    {sentence.kana}
                  </p>
                )}
                {sentence.romaji && <p className="text-muted-foreground text-sm italic">{sentence.romaji}</p>}
                <p>{sentence.en}</p>
                <p className="text-muted-foreground text-xs">
                  <Source sentence={sentence} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {patterns.length > 0 && (
        <section aria-labelledby="patterns" className="space-y-3">
          <h2 id="patterns" className="text-xl font-black">
            Grammar Patterns with <span lang="ja">{particle.particle}</span>
          </h2>
          <ul className="flex flex-wrap gap-3">
            {patterns.map((p) => (
              <li key={p.slug}>
                <CardLink href={`/grammar/${p.slug}`} lang="ja" className="rounded-sm px-4 py-2.5 font-bold">
                  {p.pattern}
                </CardLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
