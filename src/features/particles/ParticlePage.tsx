import { ReadingPage, ReadingSection } from '@/components/layout/ReadingPage'
import { CardLinkShort } from '@/components/ui/card'
import { ExampleList } from '@/components/ui/example-list'
import { JumpLink } from '@/components/ui/jump-link'
import { MixedText } from '@/components/ui/mixed-text'
import { sentenceFurigana } from '@/engine/particles'
import { structureBlocks, type GrammarPattern, type GrammarSentence } from '@/features/grammar/grammarData'
import { StructureBlocks } from '@/features/grammar/StructureBlocks'
import { RESOURCES_CRUMB } from '@/lib/site'
import { particleMarks, type Particle, type ParticleUse } from './particleData'
import { Furigana, ReadingHelp, ReadingHelpButtons, Romaji } from './ReadingHelp'

/** An Example Sentence with the Particle of its use marked: bold and underlined in the navy of a particle block. */
function MarkedSentence({ particle, use, sentence: { ja, kana = '' } }: { particle: string; use: ParticleUse; sentence: GrammarSentence }) {
  return sentenceFurigana(ja, kana, particleMarks(particle, use, ja)).map((text, i) =>
    i % 2 ? (
      <mark key={i} className="border-foreground text-foreground border-b-3 bg-transparent px-px font-black">
        {text}
      </mark>
    ) : (
      <Furigana key={i} text={text} />
    ),
  )
}

/** One Particle page: what the Particle does, a list of its uses, then each use with its structure and Example Sentences, then the Grammar Patterns that use it. */
export function ParticlePage({ particle, patterns }: { particle: Particle; patterns: GrammarPattern[] }) {
  const { uses } = particle
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['Particles', '/particles'], [particle.particle, `/particles/${particle.slug}`]]}>
      <header className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <span
          aria-hidden="true"
          lang="ja"
          className="bg-primary text-primary-foreground flex h-17 min-w-17 items-center justify-center rounded-xl px-2.5 text-[2.5rem] leading-none font-bold whitespace-nowrap md:h-21 md:min-w-21 md:text-5xl"
        >
          {particle.particle}
        </span>
        <div className="min-w-0 flex-[1_1_220px]">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="text-25 md:text-32 leading-[1.35] font-extrabold">
              The particle <span lang="ja">{particle.particle}</span>
            </h1>{' '}
            <span className="text-muted-foreground text-17">{particle.romaji}</span>{' '}
            <span className="bg-slot text-blue-ink rounded-xs px-2.5 py-0.75 text-sm font-bold">{particle.level} (est.)</span>
          </div>{' '}
          <p className="text-17 mt-0.5 leading-[1.4] font-bold text-pretty md:text-xl">{particle.gloss[0].toUpperCase() + particle.gloss.slice(1)}</p>
        </div>
      </header>

      <div className="mt-5 space-y-3">
        {particle.body.split(/\n\s*\n/).map((paragraph) => (
          <p key={paragraph} className="text-17 max-w-[68ch] leading-[1.65] text-pretty">
            <MixedText text={paragraph} />
          </p>
        ))}
      </div>

      <ReadingHelp>
        <section aria-labelledby="uses" className="mt-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 id="uses" className="text-xl leading-[1.4] font-extrabold">
              {uses.length} uses
            </h2>
            <ReadingHelpButtons />
          </div>
          <ol className="border-t">
            {uses.map((use, i) => (
              <li key={use.title} className="border-b">
                <JumpLink to={`use-${i + 1}`} className="hover:bg-row-hover grid grid-cols-[24px_minmax(0,1fr)] items-baseline gap-x-2 rounded-sm py-3 md:grid-cols-[28px_minmax(0,1fr)_minmax(0,1.1fr)] md:gap-x-3">
                  <span className="text-muted-foreground text-sm tabular-nums">{i + 1}</span>{' '}
                  <span className="text-blue-ink text-17 font-bold">
                    <MixedText text={use.title} />
                  </span>{' '}
                  <span className="text-ink-soft text-15 col-start-2 leading-[1.6] md:col-start-3">
                    <MixedText
                      text={structureBlocks(use.structure)
                        .map((block) => block.text)
                        .join(' + ')}
                    />
                  </span>
                </JumpLink>
              </li>
            ))}
          </ol>
        </section>

        {uses.map((use, i) => (
          <section key={use.title} aria-labelledby={`use-${i + 1}`} className="mt-10">
            <h2 id={`use-${i + 1}`} className="text-xl leading-[1.4] font-extrabold">
              <MixedText text={`${i + 1}. ${use.title}`} />
            </h2>
            <div role="group" aria-label="Structure" className="mt-2.5 mb-3.5 flex flex-wrap items-center gap-2">
              <StructureBlocks blocks={structureBlocks(use.structure)} current={particle.slug} small />
            </div>
            <ExampleList
              furigana
              items={use.examples.map((sentence) => ({
                ...sentence,
                ja: <MarkedSentence particle={particle.particle} use={use} sentence={sentence} />,
                below: sentence.romaji && <Romaji>{sentence.romaji}</Romaji>,
              }))}
            />
          </section>
        ))}
      </ReadingHelp>

      {patterns.length > 0 && (
        <ReadingSection id="patterns" title={`Grammar Patterns with ${particle.particle}`}>
          <ul className="flex flex-wrap gap-3">
            {patterns.map((p) => (
              <li key={p.slug}>
                <CardLinkShort href={`/grammar/${p.slug}`} lang="ja">
                  {p.pattern}
                </CardLinkShort>
              </li>
            ))}
          </ul>
        </ReadingSection>
      )}
    </ReadingPage>
  )
}
