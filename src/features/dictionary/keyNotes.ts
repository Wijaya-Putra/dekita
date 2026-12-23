import { kanjiForm, type WordsMap } from '@/engine'

/** Word key → its note, for each Word that a list or a title cannot tell apart from another one: 絶える and 断える are both 絶える (たえる). */
export function keyNotes(words: WordsMap): Map<string, string> {
  const keysByName = new Map<string, string[]>()
  for (const [key, { dictionary, reading }] of Object.entries(words)) {
    const name = `${kanjiForm(dictionary)}\n${reading}`
    keysByName.set(name, [...(keysByName.get(name) ?? []), key])
  }
  const notes = new Map<string, string>()
  for (const [name, keys] of keysByName) {
    if (keys.length === 1) continue
    // The Word whose key is its spelling (絶える, or 保証 for 保証する) needs no note.
    const [spelling, reading] = name.split('\n')
    const main = [spelling, spelling.replace(/する$/, ''), reading].find((key) => keys.includes(key))
    for (const key of keys) if (key !== main) notes.set(key, `listed as ${key}`)
  }
  return notes
}
