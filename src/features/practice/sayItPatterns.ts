import type { JlptLevel, SayItQuestion } from '@/engine'

/** The Grammar Patterns that Say It has questions for, by slug. */
export type SayItPatterns = Record<string, { name: string; level: JlptLevel; count: number }>

export function countSayItPatterns(questions: SayItQuestion[]): SayItPatterns {
  const patterns: SayItPatterns = {}
  // As a session does, count each English sentence once.
  const seen = new Set<string>()
  for (const { pattern, patternName: name, level, en } of questions) {
    if (seen.has(`${pattern} ${en}`)) continue
    seen.add(`${pattern} ${en}`)
    patterns[pattern] ??= { name, level, count: 0 }
    patterns[pattern].count++
  }
  return patterns
}

/** One small file for all patterns, so that the request does not tell which pattern the learner needs. */
export async function loadSayItPatterns(): Promise<SayItPatterns> {
  const response = await fetch('/practice/say-it-patterns.json')
  if (!response.ok) throw new Error(`The patterns of Say It did not load: ${response.status}`)
  return response.json()
}

/** The link to the Say It setup with only this pattern. */
export const sayItPatternHref = (slug: string) => `/practice?mode=say-it&pattern=${slug}`
