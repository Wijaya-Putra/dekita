// Server only, like grammarData. The Grammar list takes types from here, never code.
import { GRAMMAR_PATTERNS, LEVELS, patternsOfLevel, structureRows, type GrammarPattern, type Level } from './grammarData'
import { byKanaRow, type KanaRow } from './kanaOrder'

/** One row of the Grammar list. All 526 are in the page, so it has only what the list shows or searches. */
export interface GrammarRow {
  slug: string
  pattern: string
  meaning: string
  /** The blocks of the first structure. A slot is what the learner fills in. */
  structure: Array<{ text: string; slot?: true }>
  /** The number of other structures. */
  more: number
  /** The text that the search looks in, besides the pattern and the meaning. One text on each line. */
  search: string
}

export interface LevelRows {
  level: Level
  count: number
  kanaRows: KanaRow<GrammarRow>[]
}

function listRow({ slug, pattern, romaji, meaning, formation }: GrammarPattern): GrammarRow {
  const structures = structureRows(formation)
  const texts = [...new Set([pattern, meaning, romaji, formation, ...structures.flat().map((block) => block.text)])]
  return {
    slug,
    pattern,
    meaning,
    structure: structures[0].map(({ kind, text }) => (kind === 'slot' ? { text, slot: true } : { text })),
    more: structures.length - 1,
    // A text inside another one finds nothing more: もいい is already in "Verb-te + もいい".
    search: texts
      .slice(2)
      .filter((text) => !texts.some((other) => other !== text && other.includes(text)))
      .join('\n'),
  }
}

/** Every Grammar Pattern, by JLPT Level and then in kana order. */
export const GRAMMAR_LIST: LevelRows[] = LEVELS.map((level) => ({
  level,
  count: patternsOfLevel(level).length,
  kanaRows: byKanaRow(patternsOfLevel(level)).map((row) => ({ ...row, patterns: row.patterns.map(listRow) })),
}))
export const PATTERN_COUNT = GRAMMAR_PATTERNS.length
