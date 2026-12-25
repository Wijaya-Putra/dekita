import { sayItQuestions, type JlptLevel, type SayItFile, type SayItQuestion } from '@/engine'

/** The Say It questions, one file for each JLPT Level. Each loads only when a session needs its level. */
const FILES: Record<JlptLevel, () => Promise<{ default: unknown }>> = {
  N5: () => import('@/data/say-it/n5.json'),
  N4: () => import('@/data/say-it/n4.json'),
  N3: () => import('@/data/say-it/n3.json'),
  N2: () => import('@/data/say-it/n2.json'),
  N1: () => import('@/data/say-it/n1.json'),
}

export const loadSayItLevel = async (level: JlptLevel): Promise<SayItQuestion[]> => sayItQuestions((await FILES[level]()).default as SayItFile, level)
