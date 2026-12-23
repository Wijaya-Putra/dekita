/** A Form as the start that it shares with the Form it comes from, and the part that changed: 食べない from 食べる is 食べ and ない. */
export function changedPart(from: string, to: string): [kept: string, changed: string] {
  let end = 0
  while (end < to.length && from[end] === to[end]) end++
  return [to.slice(0, end), to.slice(end)]
}
