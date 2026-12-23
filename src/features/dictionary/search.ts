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
  /** A note that tells the Word apart from another Word with the same spelling and reading. */
  n?: string
}

export function buildSearchIndex(words: WordsMap): SearchEntry[] {
  const index: SearchEntry[] = Object.entries(words)
    .filter(([, word]) => !word.unverified)
    .map(([k, word]) => ({ k, w: kanjiForm(word.dictionary), r: word.reading, m: word.meaning, c: word.common !== false, g: word.group }))
  const sameName = new Map<string, SearchEntry[]>()
  for (const entry of index) sameName.set(`${entry.w} ${entry.r}`, [...(sameName.get(`${entry.w} ${entry.r}`) ?? []), entry])
  for (const entries of sameName.values()) {
    if (entries.length === 1) continue
    // The Word whose key is its spelling (絶える, or 保証 for 保証する) needs no note.
    const { w, r } = entries[0]
    const main = [w, w.replace(/する$/, ''), r].find((key) => entries.some(({ k }) => k === key))
    for (const entry of entries) if (entry.k !== main) entry.n = `listed as ${entry.k}`
  }
  return index
}

export const MAX_RESULTS = 50
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A phone or a Japanese keyboard can type ＴＡＢＥＲＵ or ﾀﾍﾞﾙ, and a few Words have such letters too (ＯＫする). */
const plain = (text: string) => text.normalize('NFKC').toLowerCase()

/** The Japanese texts of a Word that a query can match. Kept, because making them for every Word takes longer than the search. */
const japaneseTexts = new WeakMap<SearchEntry, string[]>()
function japaneseOf(row: SearchEntry): string[] {
  let texts = japaneseTexts.get(row)
  if (!texts) japaneseTexts.set(row, (texts = [row.w, toHiragana(row.r), row.k].map(plain)))
  return texts
}

/** Lower is better; null is no match. */
function score(entry: SearchEntry, query: string, kana: string, englishWord: RegExp | null): number | null {
  const japanese = japaneseOf(entry)
  if (japanese.some((text) => text === query || text === kana)) return 0
  if (englishWord && entry.m.toLowerCase().split('; ').some((gloss) => gloss === query || gloss === 'to ' + query)) return 1
  if (japanese.some((text) => text.startsWith(query) || text.startsWith(kana))) return 2
  if (englishWord?.test(entry.m)) return 3
  if (japanese.some((text) => text.includes(query) || text.includes(kana))) return 4
  return null
}

/** Finds Words by kanji, kana, romaji (as kana) or English (whole words of the meaning). Common Words first within each match type. */
export function searchWords(index: SearchEntry[], rawQuery: string): SearchEntry[] {
  // A Japanese keyboard shows たb on the way to たべ, so a Latin letter after kana or kanji does not count yet.
  const query = plain(rawQuery).trim().replace(/(\p{sc=Han}|\p{sc=Hiragana}|\p{sc=Katakana}|ー)[a-z]+$/u, '$1')
  if (!query) return []
  const found = search(index, query)
  // "benkyou suru" is one Word here. Only after nothing is found, or "to go" would also find とご.
  return found.length || !/\s/.test(query) ? found : search(index, query.replace(/\s+/g, ''))
}

function search(index: SearchEntry[], query: string): SearchEntry[] {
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
