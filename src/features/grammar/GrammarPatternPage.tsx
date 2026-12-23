import Link from 'next/link'
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { Badge } from '@/components/ui/badge'
import { FormLink } from '@/features/guide/FormPage'
import { MarginNote, TextWithNote } from '@/features/guide/MarginNote'
import { RESOURCES } from '@/lib/site'
import { exampleTarget, structureRows, type GrammarPattern, type GrammarSentence } from './grammarData'
import { StructureBlocks } from './StructureBlocks'

export function Source({ sentence }: { sentence: GrammarSentence }) {
  if (sentence.source === 'site') return <Badge variant="outline">Written for this site</Badge>
  if (sentence.source === 'openjlpt') return <span>OpenJLPT</span>
  return (
    <a href={`https://tatoeba.org/sentences/show/${sentence.id}`} className="underline underline-offset-4" target="_blank" rel="noreferrer">
      Tatoeba #{sentence.id}
    </a>
  )
}

/** An Example Sentence with its pattern marked in the amber of the fixed pattern words. */
function MarkedSentence({ pattern, ja }: { pattern: GrammarPattern; ja: string }) {
  const target = exampleTarget(pattern, ja)
  if (!target) return <>{ja}</>
  const [start, end] = target
  return (
    <>
      {ja.slice(0, start)}
      <mark className="bg-pattern-words text-pattern-words-foreground rounded-sm px-0.5">{ja.slice(start, end)}</mark>
      {ja.slice(end)}
    </>
  )
}

/** One Grammar Pattern page: the structure first as blocks, then the Example Sentences, notes and related patterns. */
export function GrammarPatternPage({ pattern, related }: { pattern: GrammarPattern; related: GrammarPattern[] }) {
  return (
    <main className="mx-auto max-w-3xl space-y-8 p-4 md:p-6 lg:max-w-page">
      <BreadcrumbJsonLd trail={[RESOURCES, ['Grammar', '/grammar'], [pattern.pattern, `/grammar/${pattern.slug}`]]} />
      <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
        <Link href="/grammar" className="hover:text-foreground underline underline-offset-4">
          Grammar
        </Link>
      </nav>

      <section aria-labelledby="pattern" className="space-y-6 rounded-lg border-2 p-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-muted-foreground text-lg">
            <h1 id="pattern" lang="ja" className="inline font-bold">
              {pattern.pattern}
            </h1>{' '}
            · {pattern.romaji}
          </div>
          <Badge>JLPT {pattern.level} (est.)</Badge>
        </header>
        <ul aria-label="Structure" className="space-y-3">
          {structureRows(pattern.formation).map((row, i) => (
            <li key={i} className="flex flex-wrap items-stretch gap-3">
              <StructureBlocks blocks={row} />
            </li>
          ))}
        </ul>
        <p className="text-xl font-bold">{pattern.meaning}</p>
        {pattern.forms.length > 0 && (
          <p className="text-sm">
            Forms used:{' '}
            {pattern.forms.map((form, i) => (
              <span key={form}>
                {i > 0 && ', '}
                <FormLink form={form} />
              </span>
            ))}
          </p>
        )}
      </section>

      <TextWithNote
        note={
          <MarginNote title="Notes">
            {pattern.body.split(/\n\s*\n/).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </MarginNote>
        }
      >
        <section aria-labelledby="examples" className="space-y-2">
          <h2 id="examples" className="text-xl font-semibold">
            Example Sentences
          </h2>
          <ul className="space-y-3">
            {pattern.examples.map((sentence) => (
              <li key={sentence.ja} className="space-y-1">
                <p className="jp-text text-lg" lang="ja">
                  <MarkedSentence pattern={pattern} ja={sentence.ja} />
                </p>
                <p>{sentence.en}</p>
                <p className="text-muted-foreground text-xs">
                  <Source sentence={sentence} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      </TextWithNote>

      {related.length > 0 && (
        <section aria-labelledby="related" className="space-y-2">
          <h2 id="related" className="text-xl font-semibold">
            Related patterns
          </h2>
          <ul className="space-y-1">
            {related.map((p) => (
              <li key={p.slug}>
                <Link href={`/grammar/${p.slug}`} className="jp-text underline underline-offset-4" lang="ja">
                  {p.pattern}
                </Link>{' '}
                <span className="text-muted-foreground text-sm">{p.meaning}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
