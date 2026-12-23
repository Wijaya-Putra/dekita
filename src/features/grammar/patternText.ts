/** "〜える / 〜られる（potential）" → its Japanese names, and the English label. Kana in brackets stays: 〜あまり（に）. */
export function nameParts(pattern: string): { names: string[]; label?: string } {
  const [, name, label] = /^(.*)（([a-z][^（）]*)）$/i.exec(pattern) ?? [null, pattern]
  return { names: name.split(' / '), ...(label && { label }) }
}

/** The romaji without a label that the name already has: "eru / rareru (potential)" → "eru / rareru". */
export function romajiWithoutNote({ pattern, romaji }: { pattern: string; romaji: string }): string {
  const { label } = nameParts(pattern)
  const [, name, note] = /^(.*) \(([^()]*)\)$/.exec(romaji) ?? []
  return note && label?.includes(note) ? name : romaji
}

/** The first meaning, up to the first ";" outside brackets, and the rest. */
export function splitMeaning(meaning: string): [first: string, more: string] {
  const [first] = /^(?:\([^)]*\)|[^;(])*/.exec(meaning)!
  return [first, meaning.slice(first.length)]
}
