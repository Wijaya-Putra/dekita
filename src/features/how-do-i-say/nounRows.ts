import type { Noun } from '@/lib/nouns'

/** One noun or adverb of JMdict: its spellings, readings and meanings. */
export type NounRow = [spellings: string[], readings: string[], meanings: string[]]

interface Index {
  /** The numbers of the rows, by spelling. */
  bySpelling: Map<string, number[]>
  longest: number
}
/** One for each set of rows: the page reads a sentence again for each meaning that it can offer. */
const indexes = new WeakMap<NounRow[], Index>()
function indexOf(rows: NounRow[]): Index {
  const known = indexes.get(rows)
  if (known) return known
  const bySpelling = new Map<string, number[]>()
  let longest = 0
  rows.forEach(([spellings], n) => {
    for (const spelling of spellings) {
      const numbers = bySpelling.get(spelling)
      if (numbers) numbers.push(n)
      else bySpelling.set(spelling, [n])
      longest = Math.max(longest, spelling.length)
    }
  })
  const index = { bySpelling, longest }
  indexes.set(rows, index)
  return index
}

/** The nouns that can stand in this Japanese text, by spelling, the common ones first. loadNouns of Say It asks the server for parts that tell which characters the text has, so it must not see the learner's sentence. */
export function nounsIn(japanese: string, rows: NounRow[]): Map<string, Noun[]> {
  const { bySpelling, longest } = indexOf(rows)
  const nouns = new Map<string, Noun[]>()
  for (let start = 0; start < japanese.length; start++) {
    for (let end = start + 1; end <= Math.min(japanese.length, start + longest); end++) {
      const spelling = japanese.slice(start, end)
      const numbers = nouns.has(spelling) ? undefined : bySpelling.get(spelling)
      if (numbers) nouns.set(spelling, numbers.map((n) => ({ spellings: rows[n][0], readings: rows[n][1], meanings: rows[n][2] })))
    }
  }
  return nouns
}
