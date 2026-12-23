import { shuffled } from './choices'
import { wordWithParenReading } from './furigana'
import type { JlptLevel } from './jlpt'
import type { QuestionSpec, QuizOptions, Transformation } from './types'

/** One sentence of a Particle Question, as scripts/build-grammar-sentences.mjs writes it to data/particle-questions.json. */
export interface ParticleSentence {
  id: number
  ja: string
  en: string
  /** The hiragana reading of ja. */
  kana: string
  /** Where the Particle is in ja, as [start, end]. */
  blank: [number, number]
  /** Where the Particle is in kana, as [start, end]. */
  kanaBlank: [number, number]
  /** The title of the Particle's use that the sentence shows, when one of the uses matches it. */
  use?: string
}

/** Particle slug → its sentences. A Particle that is not offered has too few sentences for the Particles mode. */
export type ParticleQuestionsMap = Record<string, { particle: string; offered: boolean; sentences: ParticleSentence[] }>

export const PARTICLE = 'particle'
const PARTICLE_TRANSFORMATION: Transformation = { from: PARTICLE, to: PARTICLE, phrase: PARTICLE, type: PARTICLE, from_tags: [], to_tags: [], tags: [] }

/** The Particles that the Particles mode checks by default. */
export const DEFAULT_PARTICLES = ['wa', 'ga', 'o', 'ni', 'de', 'e', 'to', 'mo', 'kara', 'made']

/** Every Particle by its JLPT Level, in the order of the Particle pages. */
export const PARTICLES_BY_LEVEL: ReadonlyArray<{ level: JlptLevel; slugs: readonly string[] }> = [
  { level: 'N5', slugs: ['wa', 'ga', 'o', 'ni', 'de', 'e', 'to', 'mo', 'no', 'kara', 'made', 'yori', 'ya', 'ka', 'ne', 'yo', 'dake', 'shika', 'kurai'] },
  { level: 'N4', slugs: ['nado', 'bakari', 'hodo', 'demo'] },
  { level: 'N3', slugs: ['sae', 'koso'] },
]

/** The option flag of a Particle checkbox. */
export const particleFlag = (slug: string) => `particle:${slug}`

// The romaji input writes the spoken sound: "wa" gives わ, "o" gives お, "e" gives え.
const SPOKEN: Record<string, string> = { は: 'わ', を: 'お', へ: 'え' }

/** True when a typed answer is the Particle, or the spoken spelling of は, を or へ. */
export const particleAnswerAccepted = (response: string, particle: string) => response === particle || response === SPOKEN[particle]

/**
 * Readings that the stored kana does not give: it still has the kanji (試き, 酬われ, 閑さ), or it fits in two ways (ほんも|の|のしんし).
 * shortcut: 4 of 750 sentences; remove a line when data/particle-questions.json gets the right kana.
 */
const FIXED_READINGS: Array<[string, string]> = [
  ['試着', '試[し]着[ちゃく]'],
  ['酬われ', '酬[むく]われ'],
  ['閑さ', '閑[しずか]さ'],
  ['本物', '本[ほん]物[もの]'],
]
const withFixedReadings = (ja: string) => FIXED_READINGS.reduce((text, [word, reading]) => text.replace(word, reading), ja)

/**
 * The sentence before and after the blank, with furigana in the "kanji(reading)" notation.
 * Each side alone, because the Particle shows where the reading divides: 母は早起き as one text also fits 母(は)は早起(ははやお)き.
 */
export const particleFurigana = ({ ja, kana, blank, kanaBlank }: ParticleSentence): [string, string] => [
  wordWithParenReading(withFixedReadings(ja.slice(0, blank[0])), kana.slice(0, kanaBlank[0])),
  wordWithParenReading(withFixedReadings(ja.slice(blank[1])), kana.slice(kanaBlank[1])),
]

/** One Particle Question for each sentence of each checked, offered Particle. Choice style drops a sentence with fewer than 4 safe choices. */
export function particleQuizSpecs(data: ParticleQuestionsMap, options: QuizOptions): QuestionSpec[] {
  const hasFourChoices = (particle: string, s: ParticleSentence) => options.answerStyle !== 'choice' || particleChoices(particle, s.ja, s.blank).length === 4
  return Object.entries(data)
    .filter(([slug, set]) => set.offered && options.flags[particleFlag(slug)])
    .flatMap(([slug, { particle, sentences }]) =>
      sentences.filter((s) => hasFourChoices(particle, s)).map((s) => ({ id: `${slug}::${s.id}`, entry: slug, transformation: PARTICLE_TRANSFORMATION, particle: { ...s, particle } })),
    )
}

/**
 * The Distractors of each Particle's Choice questions, nearest first. A pair that is often correct in the same sentence (は/が, は/も, と/や) is left out:
 * a question must never have two correct choices. Sentence-final Particles get case particles, because ね, よ and か often all fit.
 */
export const CONFUSABLE: Record<string, string[]> = {
  は: ['を', 'に', 'へ', 'で'],
  が: ['を', 'に', 'へ', 'で'],
  を: ['が', 'に', 'で', 'へ'],
  に: ['で', 'へ', 'と', 'を', 'から'],
  で: ['に', 'を', 'へ', 'と', 'から'],
  へ: ['に', 'で', 'を', 'と', 'まで'],
  と: ['に', 'で', 'を', 'へ'],
  も: ['を', 'に', 'で', 'へ'],
  から: ['まで', 'へ', 'を', 'に', 'で'],
  まで: ['から', 'に', 'へ', 'を', 'が'],
  や: ['を', 'が', 'へ'],
  の: ['を', 'に', 'で', 'へ'],
  より: ['から', 'まで', 'ほど', 'しか'],
  か: ['を', 'に', 'へ'],
  ね: ['を', 'に', 'へ'],
  よ: ['を', 'に', 'へ'],
  でも: ['しか', 'こそ', 'さえ', 'ばかり'],
  だけ: ['しか', 'こそ', 'さえ', 'ほど', 'まで'],
  しか: ['こそ', 'まで', 'ばかり', 'が', 'を'],
  ばかり: ['しか', 'こそ', 'さえ', 'ほど'],
  こそ: ['しか', 'ばかり', 'ほど', 'など'],
  さえ: ['しか', 'こそ', 'ほど', 'ばかり'],
  ほど: ['しか', 'こそ', 'さえ', 'まで', 'へ', 'など'],
  くらい: ['しか', 'こそ', 'さえ', 'まで'],
  など: ['しか', 'こそ', 'ほど', 'さえ'],
}

// Later in the same clause. A pattern that matches too much only skips a Distractor that was safe.
const later = (words: string) => new RegExp(`^[^、。]*?(?:${words})`)
const MOVE = later('行|来|帰|戻|向か|着|入|出かけ|いら|参|送|届|歩|走|通')
const MEET = later('会|似|話|相談|結婚|ぶつか|付き合|別れ|戦|な[らりるれろっ]')
const RECEIVE = later('もら|聞|近|始|習|借|教わ|受')
const MADE = later('作|でき|出来|成')
const LEAVE = later('離|出|降')
const DELAY = later('延|待')
const WANT = later('たい')
const NEGATIVE = /^[^。]*?(?:な[いかくけ]|ません|ず|ぬ)/

/** [answer, Distractor, the text after the blank]: a pair where both Particles can be correct. "*" is any answer. */
const RISKY: Array<[string, string, RegExp]> = [
  ['に', 'へ', MOVE],
  ['へ', 'に', MOVE],
  ['から', 'まで', MOVE],
  ['まで', 'から', MOVE],
  ['まで', 'へ', MOVE],
  ['へ', 'まで', MOVE],
  ['に', 'と', MEET],
  ['と', 'に', MEET],
  ['から', 'に', RECEIVE],
  ['に', 'から', RECEIVE],
  ['から', 'で', MADE],
  ['で', 'から', MADE],
  ['から', 'を', LEAVE],
  ['まで', 'に', DELAY],
  ['を', 'が', WANT],
  ['が', 'を', WANT],
  // しか needs a negative; with a negative, ほど and さえ fit many sentences too (君ほど強くない, 名前さえ書けない).
  ['*', 'しか', NEGATIVE],
  ['*', 'ほど', NEGATIVE],
  ['*', 'さえ', NEGATIVE],
]

/** The 4 choices of a Choice question, in random order: the Particle and 3 Distractors from its confusable set that are not a risky pair here. */
export function particleChoices(particle: string, ja: string, blank: [number, number], rng: () => number = Math.random): string[] {
  const after = ja.slice(blank[1])
  const risky = (d: string) => RISKY.some(([answer, distractor, re]) => (answer === particle || answer === '*') && distractor === d && re.test(after))
  const distractors = shuffled(CONFUSABLE[particle] ?? [], rng)
    .filter((d) => d !== particle && !risky(d))
    .slice(0, 3)
  return shuffled([particle, ...distractors], rng)
}
