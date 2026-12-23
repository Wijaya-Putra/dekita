import { rubyParts, wordWithParenReading } from './furigana'

/** A Form as the start that it shares with the Form it comes from, and the part that changed: 食べない from 食べる is 食べ and ない. */
export function changedPart(from: string, to: string): [kept: string, changed: string] {
  let end = 0
  while (end < to.length && from[end] === to[end]) end++
  return [to.slice(0, end), to.slice(end)]
}

export interface MarkedPart {
  text: string
  changed: boolean
}

/** A Form in parts, with what changed from the Form that it comes from. The prefix is what the rule puts in front: お取りになる from 取る is お, 取 and りになる. */
export function markedParts(from: string, to: string, prefix = ''): MarkedPart[] {
  const [kept, changed] = changedPart(from, to.slice(prefix.length))
  return [
    { text: prefix, changed: true },
    { text: kept, changed: false },
    { text: changed, changed: true },
  ].filter(({ text }) => text)
}

/** The reading of a Form, with the kanji reading that changed. The kanji hides this change: 来る is くる, but 来ない is こない. */
export function markedReading(from: { text: string; reading: string }, to: { text: string; reading: string }): MarkedPart[] {
  const parts = ({ text, reading }: { text: string; reading: string }) => rubyParts(wordWithParenReading(text, reading))
  const before = new Map(parts(from).map(({ text, ruby }) => [text, ruby]))
  const isChanged = ({ text, ruby }: { text: string; ruby?: string }) => Boolean(ruby && before.get(text) && before.get(text) !== ruby)
  const marked = parts(to).map((part) => ({ text: part.ruby ?? part.text, changed: isChanged(part) }))
  return marked.some(({ changed }) => changed) ? marked : [{ text: to.reading, changed: false }]
}
