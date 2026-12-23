import type { GrammarRow, LevelRows } from './listRows'

/** The Grammar Patterns of every JLPT Level that have the text in their Japanese, romaji, meaning or structure. Levels with none are left out. */
export function searchRows(levels: LevelRows[], text: string): Array<{ level: LevelRows['level']; rows: GrammarRow[] }> {
  const wanted = text.toLowerCase()
  return levels
    .map(({ level, kanaRows }) => ({
      level,
      rows: kanaRows.flatMap(({ patterns }) => patterns).filter((row) => [row.pattern, row.meaning, row.search].join('\n').toLowerCase().includes(wanted)),
    }))
    .filter(({ rows }) => rows.length > 0)
}
