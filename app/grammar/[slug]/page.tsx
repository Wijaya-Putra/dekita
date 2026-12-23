import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GRAMMAR_PATTERNS, grammarPattern } from '@/features/grammar/grammarData'
import { GrammarPatternPage } from '@/features/grammar/GrammarPatternPage'

// Every Grammar Pattern page is known at build time.
export const dynamicParams = false

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return GRAMMAR_PATTERNS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const pattern = grammarPattern((await params).slug)
  if (!pattern) return { title: 'Not found · Grammar · Dekita' }
  return { title: `${pattern.pattern} · Grammar · Dekita`, description: `${pattern.pattern} (JLPT ${pattern.level}): ${pattern.meaning}` }
}

export default async function GrammarSlugPage({ params }: { params: Params }) {
  const pattern = grammarPattern((await params).slug)
  if (!pattern) notFound()
  const related = pattern.related.map(grammarPattern).filter((p) => p !== null)
  return <GrammarPatternPage pattern={pattern} related={related} />
}
