import { sayItQuestions, withWays, type JlptLevel, type SayItFile, type SayItHintsFile, type SayItQuestion, type SayItWaysFile } from '@/engine'

/** The Say It questions, one file for each JLPT Level. Each loads only when a session needs its level. */
const FILES: Record<JlptLevel, () => Promise<{ default: unknown }>> = {
  N5: () => import('@/data/say-it/n5.json'),
  N4: () => import('@/data/say-it/n4.json'),
  N3: () => import('@/data/say-it/n3.json'),
  N2: () => import('@/data/say-it/n2.json'),
  N1: () => import('@/data/say-it/n1.json'),
}

/** Their hints (issue #216). */
const HINTS: typeof FILES = {
  N5: () => import('@/data/say-it/hints/n5.json'),
  N4: () => import('@/data/say-it/hints/n4.json'),
  N3: () => import('@/data/say-it/hints/n3.json'),
  N2: () => import('@/data/say-it/hints/n2.json'),
  N1: () => import('@/data/say-it/hints/n1.json'),
}

/** Their Interchangeable Patterns (issue #218). */
const WAYS: typeof FILES = {
  N5: () => import('@/data/say-it/interchangeable/n5.json'),
  N4: () => import('@/data/say-it/interchangeable/n4.json'),
  N3: () => import('@/data/say-it/interchangeable/n3.json'),
  N2: () => import('@/data/say-it/interchangeable/n2.json'),
  N1: () => import('@/data/say-it/interchangeable/n1.json'),
}

export async function loadSayItLevel(level: JlptLevel): Promise<SayItQuestion[]> {
  const [questions, hints, ways] = await Promise.all([FILES[level](), HINTS[level](), WAYS[level]()])
  return withWays(sayItQuestions(questions.default as SayItFile, level, hints.default as SayItHintsFile), ways.default as SayItWaysFile)
}
