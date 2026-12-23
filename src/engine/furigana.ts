// Words are stored as e.g. "突[とっ]出[しゅつ]する" — kanji immediately followed
// by its reading in brackets, repeated for each annotated segment. All three
// helpers below walk the same split/splice pattern so multi-segment words
// (more than one bracket pair) are handled correctly, not just the first pair.

function walkBrackets(word: string, keep: (kanji: string, reading: string) => string): string {
  const bits = word.split(/(.)\[([^\]]*)\]/)
  let result = ''

  while (bits.length > 1) {
    result += bits[0] + keep(bits[1], bits[2])
    bits.splice(0, 3)
  }

  return result + bits[0]
}

export function kanjiForm(word: string): string {
  return walkBrackets(word, (kanji) => kanji)
}

export function kanaForm(word: string): string {
  return walkBrackets(word, (_kanji, reading) => reading)
}

export function kanjiForms(words: string[]): string[] {
  return words.map(kanjiForm)
}

export function kanaForms(words: string[]): string[] {
  return words.map(kanaForm)
}

const KANA = String.raw`\p{sc=Hiragana}\p{sc=Katakana}ー`
/** Text that needs a reading: kanji, digits, Latin letters and ＆. ヶ and ヵ are read か or が, so they count as kanji. */
const KANJI = String.raw`(?:[ヶヵ＆]|(?![${KANA}])[\p{L}\p{N}])`
const IS_KANJI = new RegExp(KANJI, 'u')
const IS_KANA = new RegExp(`[${KANA}]`, 'u')
/** The kana from the start of a text up to its first punctuation mark. */
const READING = new RegExp(`^[${KANA}・]*`, 'u')
const WITH_READING = new RegExp(String.raw`(${KANJI}+)\(([${KANA}・]+)\)`, 'gu')

/** False for an English answer of the Meaning Quiz. */
export const isJapanese = (text: string) => /[\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Han}]/u.test(text)

/** Katakana as hiragana, to compare two texts by sound. The two blocks are 0x60 apart. */
export const toHiragana = (text: string) => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

interface Run {
  kind: 'kanji' | 'kana' | 'mark'
  text: string
  /** The reading that the text itself gives, in brackets. */
  reading?: string
}

/** "持って来[こ]ない" → 持, って, 来 (read こ), ない. ⟨⟩ holds a longer word that has one reading: ⟨全部⟩[ぜんぶ]聞く. */
function runsOf(word: string): Run[] {
  const runs: Run[] = []
  for (const [, long, one, reading, char] of word.matchAll(/(?:⟨([^⟩]+)⟩|(.))\[([^\]]*)\]|(.)/gu)) {
    const base = long ?? one
    const kind = base || IS_KANJI.test(char) ? 'kanji' : IS_KANA.test(char) ? 'kana' : 'mark'
    const last = runs.at(-1)
    if (base) runs.push({ kind, text: base, reading })
    else if (last && last.kind === kind && last.reading === undefined) last.text += char
    else runs.push({ kind, text: char })
  }
  return runs
}

interface Alignment {
  cost: number
  readings: string[]
}

/** The reading of each run, or null when the kana does not fit the word. */
function alignReadings(runs: Run[], kana: string): string[] | null {
  const plain = toHiragana(kana)
  const found = new Map<string, Alignment | null>()
  /** Where the run that starts at `at` can end in the kana. A reading can leave out a mark: 安心・安全 is あんしんあんぜん. */
  function endsOf({ kind, text, reading }: Run, at: number): number[] {
    if (kind === 'kanji' && reading === undefined) {
      const ends = Array.from({ length: READING.exec(kana.slice(at))![0].length }, (_, i) => at + i + 1)
      // The reading can keep a text as it is: CDです is CDです.
      return kana.startsWith(text, at) ? [...ends, at + text.length] : ends
    }
    if (plain.startsWith(toHiragana(reading ?? text), at)) return [at + (reading ?? text).length]
    return kind === 'mark' ? [at] : []
  }
  function align(i: number, at: number): Alignment | null {
    if (i === runs.length) return at === kana.length ? { cost: 0, readings: [] } : null
    const key = `${i},${at}`
    if (found.has(key)) return found.get(key)!
    let best: Alignment | null = null
    for (const end of endsOf(runs[i], at)) {
      const rest = align(i + 1, end)
      if (!rest) continue
      // shortcut: when the reading fits in more than one way (31 of 33,743 Words), 2 kana for each kanji is the best guess; store the reading of each kanji when a guess is wrong.
      const cost = rest.cost + (runs[i].kind === 'kanji' ? Math.abs(end - at - 2 * runs[i].text.length) : 0)
      if (!best || cost < best.cost) best = { cost, readings: [kana.slice(at, end), ...rest.readings] }
    }
    found.set(key, best)
    return best
  }
  return align(0, 0)?.readings ?? null
}

/**
 * Renders "kanji(reading)" inline, with each reading right after its own kanji: 取(と)り扱(あつか)う.
 * Brackets in the kanji text (来[こ]ない) give the reading of that kanji; the kana text gives the others.
 * rubyParts turns the result into furigana. A word whose kana does not fit gets no reading, never a wrong one.
 */
export const wordWithParenReading = (kanjiText: string, kanaText: string): string => partsWithParenReading([kanjiText], kanaText)[0]

/** The same for a text that is cut into parts, with one reading for all of them. No kanji shares its reading with the next part, so a cut makes the furigana more certain. */
export function partsWithParenReading(parts: string[], kanaText: string): string[] {
  const runs = parts.map(runsOf)
  const readings = alignReadings(runs.flat(), kanaText)
  let i = 0
  return runs.map((part) =>
    part
      .map(({ kind, text, reading }) => {
        const own = reading ?? readings?.[i]
        i++
        return kind === 'kanji' && own && own !== text ? `${text}(${own})` : text
      })
      .join(''),
  )
}

export interface RubyPart {
  text: string
  /** The furigana of the text. */
  ruby?: string
}

/** The furigana of a text in the "kanji(reading)" notation: 食(た)べる → 食 with た, then べる. Brackets that are not a reading stay in the text. */
export function rubyParts(text: string): RubyPart[] {
  const parts: RubyPart[] = []
  let end = 0
  for (const match of text.matchAll(WITH_READING)) {
    if (match.index > end) parts.push({ text: text.slice(end, match.index) })
    parts.push({ text: match[1], ruby: match[2] })
    end = match.index + match[0].length
  }
  if (end < text.length) parts.push({ text: text.slice(end) })
  return parts
}
