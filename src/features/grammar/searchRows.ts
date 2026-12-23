import type { GrammarRow, LevelRows } from './listRows'

/** The Grammar Patterns of every JLPT Level that have the text in their Japanese, romaji, meaning or structure. Levels with none are left out. */
export function searchRows(levels: LevelRows[], text: string): Array<{ level: LevelRows['level']; rows: GrammarRow[] }> {
  // A Windows keyboard types ～ (U+FF5E) where the site has 〜 (U+301C). They look the same.
  const wanted = text.toLowerCase().replaceAll('\uff5e', '\u301c')
  return levels
    .map(({ level, kanaRows }) => ({
      level,
      rows: kanaRows.flatMap(({ patterns }) => patterns).filter((row) => [row.pattern, row.meaning, row.search].join('\n').toLowerCase().includes(wanted)),
    }))
    .filter(({ rows }) => rows.length > 0)
}
