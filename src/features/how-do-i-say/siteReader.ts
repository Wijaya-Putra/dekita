import type { Change } from './change'
import type { NounRow } from './nounRows'
import type { ReadingData } from './readings'
import { readSentence, type Sentence } from './sentence'
import { browserSplitter } from './splitter'

const WORDS_URL = '/how-do-i-say/words.json'
const NOUNS_URL = '/how-do-i-say/nouns.json'

// Not in reader.ts: the worker needs this part, and a worker that imports the file that starts it stops the build.
interface SiteData {
  readings: ReadingData
  nouns: NounRow[]
}
let loaded: SiteData | null = null
/** What the site knows about Japanese. Always the whole of it, so that no request tells which words the sentence has. */
async function loadData(): Promise<SiteData | null> {
  if (loaded) return loaded
  try {
    const [words, nouns] = await Promise.all([WORDS_URL, NOUNS_URL].map((url) => fetch(url)))
    if (words.ok && nouns.ok) loaded = { readings: await words.json(), nouns: await nouns.json() }
  } catch {
    // The Japanese shows alone, and the learner can try again.
  }
  return loaded
}

/** Reads a Japanese sentence in this thread. */
export async function readHere(japanese: string, english: string, wanted?: Change): Promise<Sentence | null> {
  const site = await loadData()
  return site && readSentence(japanese, english, site.readings, site.nouns, browserSplitter, wanted)
}

export interface ToReader {
  id: number
  japanese: string
  english: string
  wanted?: Change
}
export interface FromReader {
  id: number
  sentence: Sentence | null
}
