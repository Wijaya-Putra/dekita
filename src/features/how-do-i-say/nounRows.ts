import type { Noun } from '@/lib/nouns'

/** One noun or adverb of JMdict: its spellings, readings and meanings. */
export type NounRow = [spellings: string[], readings: string[], meanings: string[]]

/** The nouns that can stand in this Japanese text, by spelling, the common ones first. loadNouns of Say It asks the server for parts that tell which characters the text has, so it must not see the learner's sentence. */
export function nounsIn(japanese: string, rows: NounRow[]): Map<string, Noun[]> {
  const nouns = new Map<string, Noun[]>()
  for (const [spellings, readings, meanings] of rows) {
    for (const spelling of spellings) if (japanese.includes(spelling)) nouns.set(spelling, [...(nouns.get(spelling) ?? []), { spellings, readings, meanings }])
  }
  return nouns
}
