// The JLPT Drill (issue #123): levels, sections and question types of the real test, and the shape of one question.

import type { Word, WordsMap } from './types'

export const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const
export type JlptLevel = (typeof JLPT_LEVELS)[number]

export const JLPT_SECTIONS = [
  { id: 'vocabulary', en: 'Vocabulary', ja: '文字・語彙' },
  { id: 'grammar', en: 'Grammar', ja: '文法' },
  { id: 'reading', en: 'Reading', ja: '読解' },
] as const
export type JlptSection = (typeof JLPT_SECTIONS)[number]['id']

/** The first-release question types, with the English and the Japanese name. */
export const JLPT_TYPES = [
  { id: 'kanji-reading', section: 'vocabulary', en: 'Kanji reading', ja: '漢字読み' },
  { id: 'kanji-writing', section: 'vocabulary', en: 'Kanji writing', ja: '表記' },
  { id: 'word-in-context', section: 'vocabulary', en: 'Word in context', ja: '文脈規定' },
  { id: 'paraphrase', section: 'vocabulary', en: 'Paraphrase', ja: '言い換え類義' },
  { id: 'grammar-form', section: 'grammar', en: 'Grammar form', ja: '文法形式の判断' },
  { id: 'sentence-building', section: 'grammar', en: 'Sentence building ★', ja: '文の組み立て' },
  { id: 'short-passage', section: 'reading', en: 'Short passages', ja: '内容理解（短文）' },
  { id: 'mid-passage', section: 'reading', en: 'Mid passages', ja: '内容理解（中文）' },
] as const satisfies ReadonlyArray<{ id: string; section: JlptSection; en: string; ja: string }>
export type JlptType = (typeof JLPT_TYPES)[number]['id']

/**
 * One part of a question's sentence: plain text, a word with its furigana, the target (shown underlined, without furigana),
 * or a slot of 文の組み立て (a blank, or the ★ slot of the answer).
 */
export interface JlptStemPart {
  text: string
  ruby?: string
  target?: true
  slot?: 'blank' | 'star'
}

/** One JLPT Drill question, as the content files store it. */
export interface JlptQuestion {
  id: string
  level: JlptLevel
  type: JlptType
  /** In Japanese, in the wording style of the level. */
  instruction: string
  stem: JlptStemPart[]
  choices: string[]
  /** The index of the answer in choices. */
  answer: number
  /** In English: why the answer is right and each Distractor wrong. */
  explanation: string
  source: 'generated' | 'ai'
  /** The stored result of the AI check (ADR 0006, scripts/ai-check.mjs); only for an AI-written question. */
  aiCheck?: { passed: boolean; hash: string; solvers: number[]; judge: { natural: boolean; levelRight: boolean; explanationRight: boolean; reasons: string }; unknownWords: string[] }
  /** 文の組み立て: the index in choices of the piece of each slot, in the original order. */
  order?: number[]
  /** The choices with furigana, one list of parts per choice; only when a kanji of a choice is above the level. */
  choiceParts?: JlptStemPart[][]
  /** The Tatoeba ID of the sentence, for a generated question. */
  tatoeba?: number
  /** A Reading question: the passage it asks about, and the ID of the passage record. */
  passage?: JlptStemPart[]
  passageId?: string
  /** How many questions the passage has. The site adds it: it is not a part of the content that the AI check hashes. */
  passageSize?: number
}

/** A Reading content record (issue #130): one passage with its questions; each question has its own stored AI check. */
export interface JlptPassage {
  id: string
  level: JlptLevel
  type: JlptType
  instruction: string
  passage: JlptStemPart[]
  source: 'ai'
  questions: Pick<JlptQuestion, 'stem' | 'choices' | 'answer' | 'explanation' | 'choiceParts' | 'aiCheck'>[]
}

/** The questions of one content record: a question itself, or the questions of a passage. */
export const recordQuestions = (record: JlptQuestion | JlptPassage): JlptQuestion[] => ('questions' in record ? flattenPassage(record) : [record])

/** The questions of a passage record, each with the passage, as the drill and the checks see them. */
export const flattenPassage = ({ questions, ...p }: JlptPassage): JlptQuestion[] =>
  questions.map((q, i) => ({ id: `${p.id}-${i + 1}`, level: p.level, type: p.type, instruction: p.instruction, passageId: p.id, passage: p.passage, source: p.source, ...q }))

/** The options of the JLPT Drill: one level, one section, and the types the learner turned off. */
export interface JlptOptions {
  level: JlptLevel
  section: JlptSection
  off: JlptType[]
}

export const DEFAULT_JLPT_OPTIONS: JlptOptions = { level: 'N5', section: 'vocabulary', off: [] }

/** What a 表記 question says about one of its choices. */
export interface KanjiNote {
  /** The kanji that make the choice wrong, with their meaning. */
  kanji: Array<{ kanji: string; meaning: string }>
  wrongOkurigana: boolean
}

/** The notes of the choices of a 表記 question, read from its explanation: "垂る: 垂 (droop) looks like 重; the okurigana is wrong: 重なる, not 垂る." Null for the answer. */
export const kanjiNotes = ({ choices, explanation }: Pick<JlptQuestion, 'choices' | 'explanation'>): Array<KanjiNote | null> =>
  choices.map((choice) => {
    const start = explanation.indexOf(` ${choice}: `)
    if (start === -1) return null
    const [text] = explanation.slice(start + choice.length + 3).split(/\. \S+: /)
    return {
      kanji: [...text.matchAll(/(\p{sc=Han}) \((.+?)\) (?:looks|has|also)/gu)].map(([, kanji, meaning]) => ({ kanji, meaning })),
      wrongOkurigana: text.includes('the okurigana is wrong'),
    }
  })

/** The Word that a 表記 question asks for: its ID ends with the dictionary form, and its explanation starts with the reading in the sentence (つらい is written 辛い). */
export function kanjiWritingWord({ id, explanation }: Pick<JlptQuestion, 'id' | 'explanation'>, words: WordsMap): Word | undefined {
  const dictionary = id.replace(/^.*?-\d+-/, '')
  const shared = ({ reading }: Word) => {
    let n = 0
    while (n < reading.length && reading[n] === explanation[n]) n++
    return n
  }
  // Words with one spelling: the longest shared start wins, then the shorter reading (つんで is 摘む as つむ, not つまむ).
  return Object.values(words)
    .filter((word) => word.dictionary === dictionary)
    .sort((a, b) => shared(b) - shared(a) || a.reading.length - b.reading.length)[0]
}
