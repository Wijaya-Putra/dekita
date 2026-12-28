import type { JlptOptions, JlptQuestion } from './jlpt'
import type { ParticleSentence } from './particles'
import type { SayItOptions, SayItQuestion } from './sayIt'

export interface Word {
  group: string
  dictionary: string
  meaning: string
  reading: string
  /** Missing for a JMdict Word: it has no JLPT Level. */
  level?: string
  word: string
  id?: string
  sentences: [string, string]
  tags: string[]
  notes: string[]
  /** A Common Word: JMdict gives it a common-priority tag. Set by scripts/build-words.mjs. */
  common?: boolean
  /** The JMdict entry ID of a Word that scripts/build-words.mjs made, or of a curated Word whose kana fits more than one entry (くれる). */
  jmdict?: string
  /** Set by scripts/check-words.mjs when JMdict cannot confirm the Word. The Word never appears in a quiz. */
  unverified?: boolean
  /** An い-adjective that ends in the word 無い or 良い, so そう needs さ: 仕方なさそう. Set by scripts/build-words.mjs. */
  sasou?: boolean
  /** A verb phrase such as 風邪をひく, which has no お〜になる Form. Set by scripts/build-words.mjs. */
  phrase?: boolean
}

export type WordsMap = Record<string, Word>

export interface RuleForm {
  before?: string
  after?: string
  /** Put in front of the Word, for example the お of お書きになる. */
  prefix?: string
  result?: string
  /** Set by wordRules when one Word breaks the rule of its Verb Group: 無い → 無さそう. */
  exception?: boolean
}

interface RuleConjugation {
  forms: RuleForm[]
  tetakei?: boolean
}

export type GroupRules = Record<string, RuleConjugation>
export type Rules = Record<string, GroupRules>

export interface ConjugationForms {
  forms: string[]
  tetakei?: boolean
}

export type WordConjugations = Record<string, ConjugationForms>

export interface Transformation {
  from: string
  to: string
  phrase: string
  type: string
  from_tags: string[]
  to_tags: string[]
  tags: string[]
}

/** Boolean feature toggles keyed by their checkbox id (form, verb group, JLPT level, filter, etc). */
type OptionFlags = Record<string, boolean>

/** How the Japanese word is displayed: kanji only, hiragana only, or "kanji(hiragana)" inline. */
export type DisplayMode = 'kanji' | 'kana' | 'kanji-paren'

/** How the learner answers in a session: type the answer, or pick 1 of 4 choices. */
export type AnswerStyle = 'typed' | 'choice'

export interface QuizOptions {
  flags: OptionFlags
  questionFocus: string
  numQuestions: string
  displayMode: DisplayMode
  answerStyle: AnswerStyle
  jlpt: JlptOptions
  sayIt: SayItOptions
}

/** A real Japanese sentence that contains one Word in one Form (see scripts/build-sentences.mjs). */
export interface ExampleSentence {
  jp: string
  en: string
  form: string
  /** The Accepted Answer as it appears in jp: the part that the question blanks out. */
  blank: string
  /** Tatoeba sentence ID; missing for a hand-written sentence. */
  id?: number
}

/** Example Sentences per Word key. */
export type SentencesMap = Record<string, ExampleSentence[]>

export interface QuestionSpec {
  id: string
  entry: string
  transformation: Transformation
  /** Set for a Fill-in-the-Blank Question. Kept in the spec, so that a resumed quiz shows the same sentence. */
  sentence?: ExampleSentence
  /** Set for a Particle Question; entry is then the Particle's slug. */
  particle?: ParticleSentence & { particle: string }
  /** Set for a JLPT Drill question; entry is then its type. */
  jlpt?: JlptQuestion
  /** Set for a Say It question; entry is then the slug of its Target Pattern. */
  sayIt?: SayItQuestion
}

export interface VerbFormSet {
  kanji: Record<string, string[]>
  hiragana: Record<string, string[]>
  furigana: Record<string, string[]>
}
