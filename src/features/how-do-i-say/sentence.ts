import type { WordsMap } from '@/engine'
import { change, type Change, type Changed } from './change'
import { explainTokens, type Explanation } from './explain'
import { nounsIn, type NounRow } from './nounRows'
import { splitParts, type Token } from './parts'
import { addReadings, type ReadingData, type ReadText } from './readings'
import type { Splitter } from './splitter'

/** A Machine Translation with the choices of the learner in it (issue #223): japanese is the sentence as it is now. */
export interface Sentence extends Pick<Changed, 'japanese' | 'choices' | 'style'> {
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

/** The furigana of a Japanese sentence and how it is built, with the meaning and the style that the learner chose. It needs only its arguments, so a changed sentence can be read again. */
export function readSentence(machine: string, english: string, data: ReadingData, rows: NounRow[], split: Splitter, wanted: Change = {}): Sentence {
  const cuts = new Map<string, ReturnType<typeof cutOnce>>()
  const cutOnce = (text: string) => {
    const known = { words: wordsOf(data), rules: data.rules, patterns: data.patterns, nouns: nounsIn(text, rows) }
    return { tokens: splitParts(text, known, split), data: known }
  }
  const cut = (text: string) => cuts.get(text) ?? cuts.set(text, cutOnce(text)).get(text)!
  const { japanese, tokens, choices, style, name } = change(machine, english, wanted, cut)
  const { parts, patterns } = explainTokens(japanese, tokens, english, cut(japanese).data)
  return {
    japanese,
    choices,
    style,
    read: addReadings(japanese, { ...data, nouns: withNouns(tokens, data) }, () => tokens.map((token) => token.text), sureCuts(tokens)),
    explanation: { parts: name(parts), patterns },
  }
}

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
