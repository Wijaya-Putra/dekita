import { shuffled } from './choices'
import { partsWithParenReading, wordWithParenReading } from './furigana'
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

/** One word that the data reads wrongly: the stored reading, then the right one. */
interface ReadingFix {
  word: string
  kana?: [string, string]
  romaji?: [string, string]
}

/**
 * The readings that kuromoji got wrong in data/particle-sentences.json and data/particle-questions.json.
 * shortcut: a hand-written list; remove a line when the data gets the right reading.
 */
const READING_FIXES: ReadingFix[] = [
  { word: '一人', kana: ['いちにん', 'ひとり'], romaji: ['ichinin', 'hitori'] },
  { word: '１７歳', kana: ['いちななさい', 'じゅうななさい'], romaji: ['ichi nanasai', 'juunanasai'] },
  { word: '３０歳', kana: ['さんぜろさい', 'さんじゅっさい'], romaji: ['san zerosai', 'sanjussai'] },
  { word: '４０歳', kana: ['よんぜろさい', 'よんじゅっさい'], romaji: ['yon zerosai', 'yonjussai'] },
  { word: '９時', kana: ['きゅうじ', 'くじ'], romaji: ['kyuuji', 'kuji'] },
  { word: '３分', kana: ['さんふん', 'さんぷん'], romaji: ['sanfun', 'sanpun'] },
  { word: '日中', kana: ['いちにちちゅう', 'いちにちじゅう'], romaji: ['ichinichichuu', 'ichinichijuu'] },
  { word: '二日ほど', kana: ['ににち', 'ふつか'] },
  { word: '三日しか', kana: ['さんにち', 'みっか'] },
  { word: '十あります', kana: ['じゅうあ', 'とおあ'] },
  { word: '何でも', kana: ['なに', 'なん'], romaji: ['nani demo', 'nan demo'] },
  { word: '何の日', kana: ['なにのひ', 'なんのひ'], romaji: ['nani no hi', 'nan no hi'] },
  { word: 'お米', kana: ['おべい', 'おこめ'], romaji: ['o bei', 'okome'] },
  { word: '金は少し', kana: ['きんは', 'かねは'], romaji: ['kin wa', 'kane wa'] },
  { word: '牛の方', kana: ['うしの', 'ぎゅうの'], romaji: ['ushi no', 'gyuu no'] },
  { word: '開いてますか', kana: ['ひらいて', 'あいて'], romaji: ['hiraite', 'aite'] },
  { word: '脅かさ', kana: ['おびやかさ', 'おどかさ'], romaji: ['obiyakasa', 'odokasa'] },
  { word: '一番嫌い', kana: ['いちばんぎらい', 'いちばんきらい'] },
  // The stored kana of these still has a kanji.
  { word: '試着', kana: ['試き', 'しちゃく'] },
  { word: '酬われ', kana: ['酬われ', 'むくわれ'] },
  { word: '閑さ', kana: ['閑さ', 'しずかさ'] },
  // Only the romaji is wrong.
  { word: 'はない', romaji: [' wanai', ' wa nai'] },
  { word: '笑っちゃう', romaji: ['wara chau', 'waracchau'] },
  { word: '寝よっと', romaji: ['neyo tto', 'neyotto'] },
]

/** Replaces a reading, and keeps the capital at the start of a sentence. */
const replaceReading = (text: string, [wrong, right]: [string, string]) => {
  const at = text.toLowerCase().indexOf(wrong)
  if (at < 0) return text
  const start = text[at] === wrong[0] ? right[0] : right[0].toUpperCase()
  return text.slice(0, at) + start + right.slice(1) + text.slice(at + wrong.length)
}

/** A sentence with the wrong readings of its data corrected. */
export function withRightReading<S extends { ja: string; kana?: string; romaji?: string }>(sentence: S): S {
  const right = { ...sentence }
  for (const { word, kana, romaji } of READING_FIXES) {
    if (!sentence.ja.includes(word)) continue
    if (kana && right.kana) right.kana = replaceReading(right.kana, kana)
    if (romaji && right.romaji) right.romaji = replaceReading(right.romaji, romaji)
  }
  return right
}

/** Words that would share one reading, because no kana stands between them, or whose reading fits in two ways (ほんも|の|のしんし). */
const DIVIDED = ['本[ほん]物[もの]', '⟨一番⟩[いちばん]', '⟨全部⟩[ぜんぶ]', '⟨先日⟩[せんじつ]彼', '話[はなし]聞', '今[いま]何', '今[いま]着', '⟨１日中⟩[いちにちじゅう]泣'].map((text) => [text.replace(/[⟨⟩]|\[.*?\]/g, ''), text])
const divided = (ja: string) => DIVIDED.reduce((text, [word, reading]) => text.replace(word, reading), ja)

/** A sentence that is cut at its marked Particles, with furigana in the "kanji(reading)" notation: the text before, the Particle, the text after it, and so on. */
export function sentenceFurigana(ja: string, kana: string, marks: Array<[number, number]>): string[] {
  const cuts = [0, ...marks.flat(), ja.length]
  return partsWithParenReading(
    cuts.slice(1).map((end, i) => divided(ja.slice(cuts[i], end))),
    kana,
  )
}

/**
 * The sentence before and after the blank, with furigana in the "kanji(reading)" notation.
 * Each side alone, because the Particle shows where the reading divides: 母は早起き as one text also fits 母(は)は早起(ははやお)き.
 */
export function particleFurigana({ ja, kana, blank, kanaBlank }: ParticleSentence): [string, string] {
  const sides = [
    [ja.slice(0, blank[0]), withRightReading({ ja, kana: kana.slice(0, kanaBlank[0]) }).kana],
    [ja.slice(blank[1]), withRightReading({ ja, kana: kana.slice(kanaBlank[1]) }).kana],
  ]
  return sides.map(([text, reading]) => wordWithParenReading(divided(text), reading)) as [string, string]
}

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
