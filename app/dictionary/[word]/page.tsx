import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { PRERENDERED_KEYS } from '@/features/dictionary/data'
import { WordPage } from '@/features/dictionary/WordPage'
import { newKeyOf, wordMetadata, wordPageProps } from '@/features/dictionary/wordPageData'
import { wordPath } from '@/lib/site'

// ISR (ADR 0004): the build prerenders the curated and Common Words; any other Word renders on its first visit and stays cached.
export const dynamicParams = true
export const revalidate = false

type Params = Promise<{ word: string }>

export function generateStaticParams() {
  return PRERENDERED_KEYS.map((word) => ({ word }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return wordMetadata((await params).word)
}

export default async function DictionaryWordPage({ params }: { params: Params }) {
  const { word } = await params
  const props = wordPageProps(word)
  if (props) return <WordPage {...props} />
  const newKey = newKeyOf(word)
  if (newKey) permanentRedirect(wordPath(newKey))
  notFound()
}
