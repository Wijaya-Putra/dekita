// Finds the English phrases of data/how-do-i-say/phrases.json in the sentence of the learner. The script that builds and measures the list (scripts/english-phrases.mjs) uses it too.

export interface Phrase {
  /** A regular expression with the short names of SHORT. */
  en: string
  /** The Grammar Patterns that say it, the everyday ones first. */
  patterns: string[]
  /** What a Japanese sentence has that says the same: a regular expression. Without it, the page never says that the grammar is lost. */
  sure?: string
  /** The tense counts, as in "should have": a pattern in the Japanese alone does not say it, so the page never says that it does. */
  tense?: boolean
}

export interface FoundPhrase<P extends Phrase = Phrase> {
  phrase: P
  /** The places of its words in the sentence. "the more … the more" has two. */
  marks: Array<[start: number, end: number]>
}

const IRREGULAR =
  'been|become|begun|bitten|blown|bought|broken|brought|built|burnt|caught|chosen|come|cost|cut|done|dealt|drawn|driven|drunk|eaten|fallen|fed|felt|fought|flown|forbidden|forgiven|forgotten|found|frozen|given|gone|got|gotten|grown|had|heard|held|hidden|hit|hurt|kept|known|laid|learnt|led|left|lent|let|lied|lost|made|meant|met|paid|put|read|ridden|run|rung|said|sat|seen|sent|set|shaken|shot|shown|shut|slept|sold|spent|spoken|spread|stolen|stood|stuck|sung|sunk|swum|taken|taught|thought|thrown|told|torn|understood|won|woken|worn|written'
const SHORT: Record<string, string> = {
  '{be}': "(?:am|is|are|was|were|be|been|being|'m|'s|'re)",
  '{have}': "(?:have|has|had|'ve|'s|'d)",
  '{not}': "(?:n'?t| not)",
  '{done}': String.raw`(?:\w+ed|${IRREGULAR})\b`,
  '{doing}': String.raw`\w+ing\b`,
  '{end}': String.raw`(?=[\s.?!…"]*$)`,
}

/** The regular expression of a phrase. Each ( ) group in it is a gap, which gets no mark. */
export function phraseRegex(en: string): RegExp {
  const source = en.replace(/\{[a-z]+\}/g, (name) => {
    if (!SHORT[name]) throw new Error(`No short name ${name}`)
    return SHORT[name]
  })
  return new RegExp(String.raw`(?<!\w(?=\w))(?:${source.replaceAll('~', '([^.?!;]{1,60}?)')})(?<!\w(?=\w))`, 'dgi')
}

/** Curly quotes as straight ones, so that every place stays the same. */
export const plainQuotes = (text: string) => text.replace(/[‘’`]/g, "'").replace(/[“”]/g, '"')

function marksOf(match: RegExpMatchArray & { indices?: Array<[number, number] | undefined> }): Array<[number, number]> {
  const [whole, ...gaps] = match.indices!
  const marks: Array<[number, number]> = []
  let from = whole![0]
  for (const gap of [...gaps.filter((gap) => gap !== undefined), [whole![1], whole![1]] as [number, number]]) {
    let [start, end] = [from, gap[0]]
    while (start < end && /[\s,.!?;]/.test(match.input![start])) start++
    while (end > start && /[\s,]/.test(match.input![end - 1])) end--
    if (end > start) marks.push([start, end])
    from = gap[1]
  }
  return marks
}

const lengthOf = (marks: Array<[number, number]>) => marks.reduce((sum, [start, end]) => sum + end - start, 0)

/** Makes a finder for a list of phrases. Where two phrases overlap, the one with more words of the sentence wins: "should have" and not "should". */
export function makeFinder<P extends Phrase>(phrases: P[]): (english: string) => Array<FoundPhrase<P>> {
  const known = phrases.flatMap((phrase) => {
    try {
      return [{ phrase, regex: phraseRegex(phrase.en) }]
    } catch {
      return [] // An old browser without this kind of expression does without the phrase.
    }
  })
  return (english) => {
    const text = plainQuotes(english)
    const all = known.flatMap(({ phrase, regex }) => [...text.matchAll(regex)].map((match) => ({ phrase, marks: marksOf(match) }))).filter(({ marks }) => marks.length)
    const found: Array<FoundPhrase<P>> = []
    for (const one of all.sort((a, b) => lengthOf(b.marks) - lengthOf(a.marks))) {
      if (!found.some(({ marks }) => marks.some(([start, end]) => one.marks.some(([from, to]) => from < end && to > start)))) found.push(one)
    }
    return found.sort((a, b) => a.marks[0][0] - b.marks[0][0])
  }
}
