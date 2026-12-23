import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GRAMMAR_PATTERNS, grammarPattern } from '@/features/grammar/grammarData'
import { GrammarPatternPage } from '@/features/grammar/GrammarPatternPage'
import { pageMetadata } from '@/lib/site'

// Every Grammar Pattern page is known at build time.
export const dynamicParams = false

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return GRAMMAR_PATTERNS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const pattern = grammarPattern((await params).slug)
  if (!pattern) return { title: 'Grammar Pattern not found | Dekita' }
  // 〜に（destination） has its note again in the romaji, "ni (destination)"; once is enough.
  const romaji = pattern.pattern.endsWith('）') ? pattern.romaji.replace(/ \([^()]*\)$/, '') : pattern.romaji
  const name = `${pattern.pattern} (${romaji})`
  return pageMetadata({
    title: `${name}: JLPT ${pattern.level} grammar | Dekita`,
    description: `${name} means "${pattern.meaning}". Japanese Grammar Pattern for JLPT ${pattern.level}: its structure, notes and ${pattern.examples.length} Example Sentences.`,
    path: `/grammar/${pattern.slug}`,
  })
}

export default async function GrammarSlugPage({ params }: { params: Params }) {
  const pattern = grammarPattern((await params).slug)
  if (!pattern) notFound()
  const related = pattern.related.map(grammarPattern).filter((p) => p !== null)
  return <GrammarPatternPage pattern={pattern} related={related} />
}
