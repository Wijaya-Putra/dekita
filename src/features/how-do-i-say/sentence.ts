import type { WordsMap } from '@/engine'
import { loadNouns, type Noun } from '@/lib/nouns'
import { explain, type Explanation } from './explain'
import type { Token } from './parts'
import { addReadings, type ReadingData, type ReadText } from './readings'
import type { Splitter } from './splitter'

export interface Sentence {
  read: ReadText
  explanation: Explanation
}

const HAN = /\p{sc=Han}/u

/** One object for each set of data, because the engine keeps the Forms of a Word by this object. */
const maps = new WeakMap<ReadingData, WordsMap>()
function wordsOf(data: ReadingData): WordsMap {
  if (!maps.has(data)) maps.set(data, Object.fromEntries(data.words))
  return maps.get(data)!
}

/** The furigana of a Japanese sentence and how it is built. It needs only its arguments, so a changed sentence can be read again. */
export function readSentence(japanese: string, english: string, data: ReadingData, nouns: Map<string, Noun[]>, split: Splitter): Sentence {
  const { tokens, ...explanation } = explain(japanese, english, { words: wordsOf(data), rules: data.rules, patterns: data.patterns, nouns }, split)
  return { read: addReadings(japanese, { ...data, nouns: withNouns(tokens, data) }, () => tokens.map((token) => token.text), sureCuts(tokens)), explanation }
}

export const loadSentence = async (japanese: string, english: string, data: ReadingData, split: Splitter): Promise<Sentence> => readSentence(japanese, english, data, await loadNouns(japanese), split)

/** The readings of the site, and those of JMdict for a noun that the site does not have. */
function withNouns(tokens: Token[], { nouns }: ReadingData): Record<string, string[]> {
  const more: Record<string, string[]> = {}
  for (const { kind, text, nouns: found } of tokens) {
    if (kind === 'noun' && HAN.test(text) && !nouns[text] && found.length) more[text] = [...new Set(found.flatMap((noun) => noun.readings))]
  }
  return { ...nouns, ...more }
}

/** The places between two whole words, where a kanji does not change the reading of the kanji beside it: 誕生日|プレゼント, 来月|彼女. One kanji alone can be an ending: 電車|内. */
function sureCuts(tokens: Token[]): Set<number> {
  const isWhole = ({ kind, text }: Token) => (kind === 'noun' || kind === 'word') && text.length > 1
  return new Set(tokens.filter((token, i) => i > 0 && isWhole(token) && isWhole(tokens[i - 1])).map((token) => token.start))
}
