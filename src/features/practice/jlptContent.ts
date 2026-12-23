import { recordQuestions, type JlptLevel, type JlptPassage, type JlptQuestion, type JlptType } from '@/engine'

type Load = () => Promise<{ default: unknown }>

/** The JLPT Drill content files, by level and type; only these types are offered. Each loads only when the learner picks its level. */
export const JLPT_CONTENT: Record<JlptLevel, Partial<Record<JlptType, Load>>> = {
  N5: {
    'kanji-reading': () => import('@/data/jlpt/n5/kanji-reading.json'),
    'kanji-writing': () => import('@/data/jlpt/n5/kanji-writing.json'),
    'word-in-context': () => import('@/data/jlpt/n5/word-in-context.json'),
    paraphrase: () => import('@/data/jlpt/n5/paraphrase.json'),
    'grammar-form': () => import('@/data/jlpt/n5/grammar-form.json'),
    'sentence-building': () => import('@/data/jlpt/n5/sentence-building.json'),
    'short-passage': () => import('@/data/jlpt/n5/short-passage.json'),
    'mid-passage': () => import('@/data/jlpt/n5/mid-passage.json'),
  },
  N4: {
    'kanji-reading': () => import('@/data/jlpt/n4/kanji-reading.json'),
    'kanji-writing': () => import('@/data/jlpt/n4/kanji-writing.json'),
    'word-in-context': () => import('@/data/jlpt/n4/word-in-context.json'),
    paraphrase: () => import('@/data/jlpt/n4/paraphrase.json'),
    'grammar-form': () => import('@/data/jlpt/n4/grammar-form.json'),
    'sentence-building': () => import('@/data/jlpt/n4/sentence-building.json'),
    'short-passage': () => import('@/data/jlpt/n4/short-passage.json'),
    'mid-passage': () => import('@/data/jlpt/n4/mid-passage.json'),
  },
  N3: {
    'kanji-reading': () => import('@/data/jlpt/n3/kanji-reading.json'),
    'kanji-writing': () => import('@/data/jlpt/n3/kanji-writing.json'),
    'word-in-context': () => import('@/data/jlpt/n3/word-in-context.json'),
    paraphrase: () => import('@/data/jlpt/n3/paraphrase.json'),
    'grammar-form': () => import('@/data/jlpt/n3/grammar-form.json'),
    'sentence-building': () => import('@/data/jlpt/n3/sentence-building.json'),
    'short-passage': () => import('@/data/jlpt/n3/short-passage.json'),
    'mid-passage': () => import('@/data/jlpt/n3/mid-passage.json'),
  },
  N2: {
    'kanji-reading': () => import('@/data/jlpt/n2/kanji-reading.json'),
    'kanji-writing': () => import('@/data/jlpt/n2/kanji-writing.json'),
    'word-in-context': () => import('@/data/jlpt/n2/word-in-context.json'),
    paraphrase: () => import('@/data/jlpt/n2/paraphrase.json'),
    'grammar-form': () => import('@/data/jlpt/n2/grammar-form.json'),
    'sentence-building': () => import('@/data/jlpt/n2/sentence-building.json'),
    'short-passage': () => import('@/data/jlpt/n2/short-passage.json'),
    'mid-passage': () => import('@/data/jlpt/n2/mid-passage.json'),
  },
  N1: {
    'kanji-reading': () => import('@/data/jlpt/n1/kanji-reading.json'),
    'word-in-context': () => import('@/data/jlpt/n1/word-in-context.json'),
    paraphrase: () => import('@/data/jlpt/n1/paraphrase.json'),
    'grammar-form': () => import('@/data/jlpt/n1/grammar-form.json'),
    'sentence-building': () => import('@/data/jlpt/n1/sentence-building.json'),
    'short-passage': () => import('@/data/jlpt/n1/short-passage.json'),
    'mid-passage': () => import('@/data/jlpt/n1/mid-passage.json'),
  },
}

const questionsOf = (records: (JlptQuestion | JlptPassage)[]) => records.flatMap((record) => ('questions' in record ? recordQuestions(record).map((q) => ({ ...q, passageSize: record.questions.length })) : [record]))

/** All questions of one level, by type. */
export async function loadJlptLevel(level: JlptLevel): Promise<Partial<Record<JlptType, JlptQuestion[]>>> {
  const entries = await Promise.all(Object.entries(JLPT_CONTENT[level]).map(async ([type, load]) => [type, questionsOf((await load()).default as (JlptQuestion | JlptPassage)[])] as const))
  return Object.fromEntries(entries)
}
