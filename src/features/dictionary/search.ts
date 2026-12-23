import { kanjiForm, romajiToKana, toHiragana, type WordsMap } from '@/engine'

/** One Word in the search index: short keys, because the index holds every Word. */
export interface SearchEntry {
  /** The Word key, as in the URL /dictionary/[word]. */
  k: string
  /** The dictionary form, as plain kanji. */
  w: string
  /** The reading. */
  r: string
  /** The short meaning. */
  m: string
  /** A Common Word (or a curated Word with no JMdict match). */
  c: boolean
  /** The Verb Group key, for its label and highlighter color. */
  g: string
}

export function buildSearchIndex(words: WordsMap): SearchEntry[] {
  return Object.entries(words)
    .filter(([, word]) => !word.unverified)
    .map(([k, word]) => ({ k, w: kanjiForm(word.dictionary), r: word.reading, m: word.meaning, c: word.common !== false, g: word.group }))
}

export const MAX_RESULTS = 50
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Lower is better; null is no match. */
function score(entry: SearchEntry, query: string, kana: string, englishWord: RegExp | null): number | null {
  const japanese = [entry.w, toHiragana(entry.r), entry.k]
  if (japanese.some((text) => text === query || text === kana)) return 0
  if (englishWord && entry.m.toLowerCase().split('; ').some((gloss) => gloss === query || gloss === 'to ' + query)) return 1
  if (japanese.some((text) => text.startsWith(query) || text.startsWith(kana))) return 2
  if (englishWord?.test(entry.m)) return 3
  if (japanese.some((text) => text.includes(query) || text.includes(kana))) return 4
  return null
}

/** Finds Words by kanji, kana, romaji (as kana) or English (whole words of the meaning). Common Words first within each match type. */
export function searchWords(index: SearchEntry[], rawQuery: string): SearchEntry[] {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return []
  const isLatin = /^[a-z' -]+$/.test(query)
  // タベル finds たべる.
  const kana = toHiragana(isLatin ? romajiToKana(query) : query)
  const englishWord = isLatin ? new RegExp(`\\b${escapeRegExp(query)}\\b`, 'i') : null

  const hits: Array<{ entry: SearchEntry; score: number }> = []
  for (const entry of index) {
    const s = score(entry, query, kana, englishWord)
    if (s !== null) hits.push({ entry, score: s })
  }
  return hits
    .sort((a, b) => a.score - b.score || Number(b.entry.c) - Number(a.entry.c) || a.entry.w.length - b.entry.w.length)
    .slice(0, MAX_RESULTS)
    .map((hit) => hit.entry)
}
