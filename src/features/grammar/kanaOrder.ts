import { toHiragana } from '@/engine/furigana'
import { romajiToKana } from '@/engine/romaji'
import type { GrammarPattern } from './grammarData'

/** Kana that the romaji writes by sound: the Particle は is "wa", and づ is "zu". */
const BY_SOUND: Record<string, string> = { は: 'わ', を: 'お', へ: 'え', づ: 'ず', ぢ: 'じ' }
const KANA = /[ぁ-ゖー]/

/** The first alternative of a pattern or its romaji, without a note such as "（reason）". */
const firstAlternative = (text: string) => text.split(' / ')[0].replace(/[（(][a-z][^（()）]*[)）]$/i, '')

/**
 * The reading of a Grammar Pattern in kana, for the kana order: 〜一方で → いっぽうで. The pattern gives its own kana, and the
 * romaji gives the reading of the kanji.
 */
export function patternReading({ pattern, romaji }: Pick<GrammarPattern, 'pattern' | 'romaji'>): string {
  const written = toHiragana(firstAlternative(pattern)).replace(/[〜～()（）\s]/g, '')
  const sound = firstAlternative(romaji).split(/[\s.]+/).map((word) => romajiToKana(word)).join('')
  const runs = written.match(/[ぁ-ゖー]|[^ぁ-ゖー]+/g) ?? []
  const fit = new RegExp(`^${runs.map((run) => (KANA.test(run) ? `(?:${run}|${BY_SOUND[run] ?? run})` : '(.+?)')).join('')}$`).exec(sound)
  if (!fit) throw new Error(`The romaji "${romaji}" does not fit the Grammar Pattern ${pattern}`)
  let kanji = 0
  return runs.map((run) => (KANA.test(run) ? run : fit[++kanji])).join('')
}

/** The head of each kana row, with its romaji for an anchor. ん is at the end of the わ row. */
const KANA_ROWS = Object.entries({ あ: 'a', か: 'ka', さ: 'sa', た: 'ta', な: 'na', は: 'ha', ま: 'ma', や: 'ya', ら: 'ra', わ: 'wa' })
const kanaOrder = new Intl.Collator('ja')
/** が and か, or っ and つ, are the same letter here. */
const letterOrder = new Intl.Collator('ja', { sensitivity: 'base' })

export interface KanaRow<P> {
  key: string
  kana: string
  patterns: P[]
}

/** The patterns in kana order, in the kana row of their reading. A row with no pattern is left out. */
export function byKanaRow<P extends Pick<GrammarPattern, 'pattern' | 'romaji'>>(patterns: P[]): KanaRow<P>[] {
  const sorted = patterns.map((pattern) => ({ pattern, reading: patternReading(pattern) })).sort((a, b) => kanaOrder.compare(a.reading, b.reading))
  const rowOf = (reading: string) => KANA_ROWS.findLast(([kana]) => letterOrder.compare(kana, reading[0]) <= 0)![0]
  return KANA_ROWS.map(([kana, key]) => ({ key, kana, patterns: sorted.filter(({ reading }) => rowOf(reading) === kana).map(({ pattern }) => pattern) })).filter((row) => row.patterns.length > 0)
}
