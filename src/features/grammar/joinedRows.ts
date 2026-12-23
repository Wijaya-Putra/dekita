// Server only, like grammarData. How a Grammar Pattern page shows its structure; the rows themselves come from structureRows.
import { structureRows, type GrammarPattern, type StructureBlock } from './grammarData'
import { splitMeaning } from './patternText'

/** The detail tells which Noun or Sentence goes in: "receiver", or "(+ の)" with the brackets of a part that the learner can leave out. The note is a condition of the row: "Group 2". */
export interface RowBlock extends StructureBlock {
  detail?: string
  note?: string
}

/** Rows that differ in one place only: any of the choices fits between the same blocks. A row of its own has one choice. */
export interface JoinedRow {
  before: RowBlock[]
  choices: RowBlock[]
  after: RowBlock[]
}

/** "られる (Group 2)" → られる with a note. The space tells it from kana that the learner can leave out: "ゆえ(に)". */
function withoutBrackets(block: StructureBlock): RowBlock {
  const [, text, inside] = /^(.+?) \((.*)\)$/.exec(block.text) ?? []
  if (!inside) return block
  if (inside.startsWith('+ ')) return { ...block, text, detail: `(${inside})` }
  const isDetail = /^(Noun|Sentence)$/.test(text) && !inside.includes('→')
  return { ...block, text, ...(isDetail ? { detail: inside } : { note: inside }) }
}

const same = (a: StructureBlock, b: StructureBlock) => a.kind === b.kind && a.text === b.text

/** The one place where two rows differ, when they can share the rest: the ending is the same, and the learner fills in that place or the row starts there. */
function sharedPlace(a: StructureBlock[], b: StructureBlock[]): number | null {
  if (a.length !== b.length) return null
  const places = a.flatMap((block, i) => (same(block, b[i]) ? [] : [i]))
  const [place] = places
  if (places.length !== 1 || place === a.length - 1) return null
  return place === 0 || (a[place].kind === 'slot' && b[place].kind === 'slot') ? place : null
}

/** The rows of a structure, with the rows that share their ending joined, each where the first of them stands. */
export function joinedRows(rows: StructureBlock[][]): JoinedRow[] {
  const groups: Array<{ place?: number; rows: StructureBlock[][] }> = []
  for (const row of rows) {
    const group = groups.find((g) => {
      const place = sharedPlace(g.rows[0], row)
      return place !== null && (g.place ?? place) === place
    })
    if (group) {
      group.place = sharedPlace(group.rows[0], row)!
      group.rows.push(row)
    } else groups.push({ rows: [row] })
  }
  return groups.map(({ place = 0, rows }) => ({
    before: rows[0].slice(0, place).map(withoutBrackets),
    choices: rows.map((row) => withoutBrackets(row[place])),
    after: rows[0].slice(place + 1).map(withoutBrackets),
  }))
}

export interface WordSet {
  columns: [string, string]
  words: Array<{ word: string; use: string }>
}

/**
 * The words of a Grammar Pattern that has nothing to build. Each word has the plain verbs that it stands for in brackets
 * (いらっしゃる（行く・来る・いる）), or the Grammar Pattern has one meaning for each word (これ / それ / …).
 */
export function wordSet({ formation, meaning }: GrammarPattern): WordSet | null {
  const rows = structureRows(formation)
  if (rows.length !== 1 || rows[0].length !== 1 || rows[0][0].kind !== 'fixed') return null
  const words = rows[0][0].text.split(' / ')
  const inPlaceOf = words.map((word) => /^(.+?)（(.+)）$/.exec(word))
  if (inPlaceOf.every((match) => match !== null)) {
    const [name] = splitMeaning(meaning)
    return { columns: [name[0].toUpperCase() + name.slice(1), 'Use it in place of'], words: inPlaceOf.map(([, word, use]) => ({ word, use })) }
  }
  const meanings = meaning.split('; ')
  return meanings.length === words.length ? { columns: ['Japanese', 'Meaning'], words: words.map((word, i) => ({ word, use: meanings[i] })) } : null
}
