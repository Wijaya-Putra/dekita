import type { Metadata } from 'next'
import { formTable, kanjiForm } from '@/engine'
import { ALL_WORDS, MEANINGS, MOVED, RULES, SENTENCES } from './data'
import type { WordPageProps } from './WordPage'

/** The Word key from the URL segment. A segment can arrive still percent-encoded. */
function keyOf(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/** Everything the page for one Word shows, or null when no Word has this key. */
export function wordPageProps(segment: string): WordPageProps | null {
  const wordKey = keyOf(segment)
  const word = ALL_WORDS[wordKey]
  if (!word) return null
  // A curated Word can repeat one of its Tatoeba sentences, so keep each sentence once.
  const handSentence = word.sentences[0] ? [{ jp: word.sentences[0], en: word.sentences[1] }] : []
  const sentences = [...handSentence, ...(SENTENCES[wordKey] ?? [])].filter((s, i, all) => all.findIndex((t) => t.jp === s.jp) === i)
  return { wordKey, word, meanings: MEANINGS[wordKey] ?? [word.meaning], sentences, forms: formTable(word, RULES, wordKey) }
}

/** The new key of a Word that had this key before, if any. */
export const newKeyOf = (segment: string) => MOVED[keyOf(segment)]

const DESCRIPTION_MEANINGS_LENGTH = 120

/** Its own title and meta description for each Word page. */
export function wordMetadata(segment: string): Metadata {
  const props = wordPageProps(segment)
  if (!props) return { title: 'Word not found · JP-Verb-Quiz' }
  const { word, meanings } = props
  const spelling = kanjiForm(word.dictionary)
  // Whole meanings only, so that the description never stops in the middle of one.
  let meaningText = meanings[0]
  for (const meaning of meanings.slice(1)) {
    if (meaningText.length + meaning.length + 2 > DESCRIPTION_MEANINGS_LENGTH) break
    meaningText += '; ' + meaning
  }
  return {
    title: `${spelling} (${word.reading}): ${word.meaning} · JP-Verb-Quiz`,
    description: `${spelling} (${word.reading}) means "${meaningText}". See every Form of ${spelling}, with Example Sentences, and practise it.`,
  }
}
