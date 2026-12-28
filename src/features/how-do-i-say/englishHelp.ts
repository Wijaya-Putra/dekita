// What the English of the learner tells without the translator (issue #224): its Grammar Patterns, the grammar that the Machine Translation lost, and real sentences like it.
import type { PatternInfo } from './explain'
import { makeFinder, plainQuotes, type FoundPhrase, type Phrase } from './phraseFinder'
import type { Style } from './style'

export type EnglishPattern = Omit<PatternInfo, 'match'>
/** An Example Sentence from Tatoeba. Its Grammar Pattern stands between 【 】 in the Japanese. */
export type RealSentence = [english: string, japanese: string, tatoebaId: number, pattern: string]

export interface EnglishData {
  patterns: EnglishPattern[]
  phrases: Phrase[]
  sentences: RealSentence[]
}

/** What the Japanese on the page says now: the meanings of the English words that have several, and its style. */
export interface Chosen {
  words: string[]
  style: Style | null
}

export interface FromEnglish {
  phrases: FoundPhrase[]
  /** The patterns of the phrases, the most useful ones first. */
  patterns: EnglishPattern[]
  /** Real sentences like the one of the learner. With what the learner chose, those with the same word and style go first. */
  sentencesLike: (chosen?: Chosen) => FoundSentence[]
  /** The phrases that the Machine Translation does not say, each with the patterns that usually say it. */
  lostIn: (japanese: string) => Array<{ text: string; patterns: EnglishPattern[] }>
  /** The phrases that a pattern of the Japanese says. */
  saidWith: (slugs: Set<string>) => Array<{ text: string; pattern: EnglishPattern }>
}

export interface FoundSentence {
  english: string
  japanese: string
  id: number
  isMarked: boolean
}

const SENTENCES = 3
const POLITE = /(?:です|ます|ました|ません|でした|でしょう|ましょう|ください|下さい)(?:か|ね|よ|が|の)*[。？！?!」]*$/
/** 可愛い and 可愛かった, 綺麗な and 綺麗に: the part that every Form has. */
const coreOf = (word: string) => word.match(/^\p{sc=Han}+/u)?.[0] ?? word
/** These say little about a sentence, so another pattern goes first. */
const COMMON = new Set('te-iru ka-question koko-soko-asoko-doko de-means ni-location mo to-with te ga-aru-ga-iru nani-ka-dare-ka-doko-ka me'.split(' '))

/** Words that say nothing about the topic of a sentence, and the names that most sentences of Tatoeba have. */
const STOP = new Set(
  `a an the i you he she it we they me him her us them my your his its our their mine yours this that these those there here am is are was were be been being do does did done have has had having will would can could
   shall should may might must not no yes to of in on at by for with from up down out off over under as and or but if so than then too very just also only even ever never again still yet now how what when where who whom
   whose which why don doesn didn isn aren wasn weren won wouldn can couldn shouldn haven hasn hadn ll ve re s t d m let lets get gets got go goes went going come comes came please like want wants wanted make makes made
   some any all every each both more most much many such own other another about into through after before while until because though although tom mary john one ones thing things something anything nothing really`.split(/\s+/),
)
const PLURALS: Record<string, string> = { women: 'woman', men: 'man', children: 'child', feet: 'foot', teeth: 'tooth', mice: 'mouse', wives: 'wife', knives: 'knife', leaves: 'leaf' }
const stem = (form: string) => {
  const word = PLURALS[form] ?? form
  const base = word.length > 4 ? word.replace(/(?:ies|ied)$/, 'y').replace(/(?:sses|ing|ed|es|s|ly)$/, (end) => (end === 'sses' ? 'ss' : '')) : word.replace(/(?<=[a-z]{3})s$/, '')
  return base.replace(/e$/, '').replace(/([^aeiouls])\1$/, '$1')
}
const wordsOf = (english: string) => new Set([...(plainQuotes(english).toLowerCase().match(/[a-z]+/g) ?? [])].filter((word) => !STOP.has(word) && word.length > 1).map(stem))

const plain = (japanese: string) => japanese.replace(/[【】]/g, '')

/** Finds real sentences with the same Grammar Pattern or similar words. */
function sentenceFinder(sentences: RealSentence[]) {
  const words = sentences.map(([english]) => wordsOf(english))
  const count = new Map<string, number>()
  for (const own of words) for (const word of own) count.set(word, (count.get(word) ?? 0) + 1)
  const weight = (word: string) => Math.log(1 + sentences.length / (count.get(word) ?? 1))
  /** One common word, such as "day", does not make two sentences alike. */
  const isRare = (word: string) => count.get(word)! <= Math.max(1, sentences.length * 0.01)

  /** topic: the English without the words of its grammar. */
  return (english: string, topic: string, wanted: Map<string, number>, chosen: Chosen = { words: [], style: null }): FoundSentence[] => {
    const all = wordsOf(english)
    const about = wordsOf(topic)
    const cores = chosen.words.map(coreOf)
    const has = ([, japanese]: RealSentence) => cores.some((core) => plain(japanese).includes(core))
    const scored = sentences.flatMap((sentence, i) => {
      if (plainQuotes(sentence[0]).toLowerCase() === english.toLowerCase()) return [{ sentence, like: 100, same: 0 }]
      const same = wanted.get(sentence[3]) ?? 0
      // The words of the grammar help only among sentences with that grammar: "in order to" is not about an order.
      const shared = [...words[i]].filter((word) => (same ? all : about).has(word))
      const isLike = shared.length > 1 || shared.some(isRare) || (shared.length > 0 && has(sentence))
      const like = isLike ? shared.reduce((sum, word) => sum + weight(word), 0) / Math.sqrt(1 + words[i].size / 4) : 0
      return like || same ? [{ sentence, like, same }] : []
    })
    // A word that both sentences have also helps to choose between sentences with the same pattern. The shorter one is easier to compare.
    const score = ({ like, same, sentence }: (typeof scored)[number]) => like + 5 * same + (has(sentence) ? 4 : 0) + (chosen.style && POLITE.test(plain(sentence[1])) === (chosen.style === 'polite') ? 1 : 0) - sentence[1].length / 40
    const best = scored.sort((a, b) => score(b) - score(a))
    const top = best.slice(0, SENTENCES)
    const missing = (test: (one: (typeof scored)[number]) => boolean) => (top.some(test) ? undefined : best.find(test))
    // Both kinds are useful: one with the grammar, and one with the topic.
    const other = missing(({ same }) => same >= 1) ?? missing(({ like }) => like > 0)
    if (other && top.length === SENTENCES) top[SENTENCES - 1] = other
    return top.map(({ sentence: [en, ja, id], same }) => ({ english: en, japanese: same ? ja : plain(ja), id, isMarked: same > 0 }))
  }
}

export function makeFromEnglish({ patterns, phrases, sentences }: EnglishData): (english: string) => FromEnglish {
  const bySlug = new Map(patterns.map((pattern) => [pattern.slug, pattern]))
  const findPhrases = makeFinder(phrases)
  const findSentences = sentenceFinder(sentences)

  return (english) => {
    const found = findPhrases(english)
    const textOf = ({ marks }: FoundPhrase) => marks.map(([start, end]) => english.slice(start, end)).join(' … ')
    /** Only a phrase inside a sentence can be lost, not a phrase that stands alone. */
    const isWhole = (one: FoundPhrase) => {
      const marked = one.marks.reduce((sum, [start, end]) => sum + (english.slice(start, end).match(/[\w']+/g)?.length ?? 0), 0)
      return (english.match(/[\w'’]+/g)?.length ?? 0) - marked >= 2
    }
    const topic = found.flatMap(({ marks }) => marks).reduce((text, [start, end]) => text.slice(0, start) + ' '.repeat(end - start) + text.slice(end), english)
    // The first pattern of every phrase, then the second ones: each phrase gets its turn.
    const ranked = new Map<string, number>()
    for (const { phrase } of found) for (const [i, slug] of phrase.patterns.entries()) ranked.set(slug, Math.min(ranked.get(slug) ?? 99, i + (COMMON.has(slug) ? 1.5 : 0)))
    const known = (slugs: string[]) => slugs.flatMap((slug) => bySlug.get(slug) ?? [])
    return {
      phrases: found,
      patterns: known([...ranked].sort(([, a], [, b]) => a - b).map(([slug]) => slug)),
      sentencesLike: (chosen) => findSentences(english, topic, new Map([...ranked].map(([slug, rank]) => [slug, 1 / (1 + rank)])), chosen),
      lostIn: (japanese) =>
        found
          .filter((one) => one.phrase.sure && isWhole(one) && !new RegExp(one.phrase.sure).test(japanese))
          .map((one) => ({ text: textOf(one), patterns: known(one.phrase.patterns.slice(0, 2)) })),
      saidWith: (slugs) =>
        found.flatMap((one) => {
          if (one.phrase.tense) return []
          const [pattern] = known(one.phrase.patterns.filter((slug) => slugs.has(slug)))
          return pattern ? [{ text: textOf(one), pattern }] : []
        }),
    }
  }
}
