import { BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { GrammarList, type GrammarRow } from '@/features/grammar/GrammarList'
import { GRAMMAR_PATTERNS, LEVELS, structureRows } from '@/features/grammar/grammarData'
import { pageMetadata, RESOURCES } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Grammar: Japanese Grammar Patterns for JLPT N5 to N1 | Dekita',
  description: 'Grammar Patterns for JLPT N5 to N1, each with its structure, its meaning, the Forms that it uses and Example Sentences.',
  path: '/grammar',
})

const ROWS: GrammarRow[] = GRAMMAR_PATTERNS.map((p) => {
  const rows = structureRows(p.formation)
  return {
    slug: p.slug,
    pattern: p.pattern,
    meaning: p.meaning,
    level: p.level,
    blocks: rows[0],
    moreAlternatives: rows.length - 1,
    search: [p.pattern, p.romaji, p.meaning, p.formation, ...rows.flat().map((b) => b.text)].join('\n').toLowerCase(),
  }
})

export default function GrammarPage() {
  return (
    <main className="mx-auto max-w-page space-y-6 p-4 md:p-6">
      <BreadcrumbJsonLd trail={[RESOURCES, ['Grammar', '/grammar']]} />
      <header className="space-y-1">
        <h1 className="text-3xl font-black">Grammar</h1>
        <p className="text-muted-foreground">
          {GRAMMAR_PATTERNS.length} Grammar Patterns, sorted by JLPT Level. No official list exists since 2010, so each JLPT Level is an estimate.
        </p>
      </header>
      <GrammarList rows={ROWS} levels={LEVELS} />
    </main>
  )
}
