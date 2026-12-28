// The meaning and the style that the learner chose, put into the Machine Translation (issue #223). docs/features/say-it-and-how-do-i-say.md has the method.
import { isIAdjective, type ExplainData, type Part } from './explain'
import { ambiguousWords, nameOf, placeOf, swapsFor, type FoundChoice, type Place } from './choices'
import type { Meaning } from './meanings'
import type { Token } from './parts'
import { applySwaps, type Swap } from './rebuild'
import { restyle, styleNow, styleState, type Style, type StyleState } from './style'

export interface Change {
  /** The chosen meaning for each ambiguous word, by the id of the word. */
  meanings?: Record<string, string>
  /** Without it, the sentence keeps the style that the translator chose. */
  style?: Style
}

export interface Option {
  /** The Japanese word of the meaning; it names the choice. */
  value: string
  ja: string
  en: string
}

export interface MeaningChoice {
  id: string
  /** The English word, as the learner typed it. */
  word: string
  value: string
  options: Option[]
}

/** “quite, so “much older””: the word that it makes stronger shows what it means. */
const textOf = ({ en, example }: Meaning, next: string) => (example && next ? `${en}, so “${/er$/.test(next) ? 'much' : en} ${next}”` : en)

export interface Changed {
  japanese: string
  tokens: Token[]
  choices: MeaningChoice[]
  style: StyleState
  /** Gives the parts of the changed words the meaning that the learner chose. */
  name: (parts: Part[]) => Part[]
}

/** Cuts a text into tokens, with the nouns of that text. */
export type Cut = (text: string) => { tokens: Token[]; data: ExplainData }

const doubts = (tokens: Token[]) => tokens.filter(({ kind, unsure }) => kind === 'unknown' || kind === 'broken' || unsure).length

/** An い-adjective with what only a な-adjective or a noun takes: 可愛いなので, 可愛いだ. */
const clashes = (tokens: Token[]) => tokens.filter(({ uses, text }, i) => uses[0] && isIAdjective(uses[0].word.group) && /い$/.test(text) && /^(?:な|だ|で(?!しょう))/.test(tokens[i + 1]?.text ?? '')).length

/** The proof that a changed sentence is right: the site can read all of it, and every other part is as before. */
function isSound(text: string, old: Token[], swaps: Swap[], cut: Cut): boolean {
  const { tokens } = cut(applySwaps(text, swaps))
  if (doubts(tokens) > doubts(old) || clashes(tokens) > clashes(old)) return false
  let moved = 0
  const places = [...swaps].sort((a, b) => a.start - b.start).map(({ start, end, text: piece }) => {
    const from = start + moved
    moved += piece.length - (end - start)
    return { from, to: from + piece.length }
  })
  const outside = (all: Token[], ranges: Array<{ from: number; to: number }>) => all.filter(({ start, end }) => !ranges.some(({ from, to }) => start < to && end > from)).map((t) => t.text)
  const before = outside(old, swaps.map(({ start, end }) => ({ from: start, to: end })))
  return before.join('|') === outside(tokens, places).join('|')
}

export function change(machine: string, english: string, { meanings = {}, style: wanted }: Change, cut: Cut): Changed {
  let japanese = machine
  let { tokens, data } = cut(japanese)
  const choices: MeaningChoice[] = []
  const chosen: Array<{ found: FoundChoice; place: Place }> = []

  for (const found of ambiguousWords(english)) {
    const { id, word, choice } = found
    if (choices.some((one) => one.id === id) || choice.notJapanese?.test(japanese)) continue
    const place = placeOf(choice, tokens, english)
    if (!place) continue
    const built = choice.meanings.flatMap((meaning) => {
      if (meaning === place.meaning) return [{ meaning, japanese, ja: nameOf(tokens, place, place.written) }]
      const swaps = meaning.mistake ? null : swapsFor(tokens, place, meaning, english, data)
      if (!swaps || !isSound(japanese, tokens, swaps, cut)) return []
      const next = applySwaps(japanese, swaps)
      const there = placeOf({ ...choice, meanings: [{ ...meaning, also: [] }] }, cut(next).tokens, english)
      return there ? [{ meaning, japanese: next, ja: nameOf(cut(next).tokens, there, meaning.ja) }] : []
    })
    if (built.length < 2) continue
    const now = built.find(({ meaning }) => meaning.ja === meanings[id]) ?? built.find(({ meaning }) => meaning === place.meaning)!
    if (now.japanese !== japanese) ({ tokens, data } = cut((japanese = now.japanese)))
    choices.push({ id, word, value: now.meaning.ja, options: built.map(({ meaning, ja }) => ({ value: meaning.ja, ja, en: textOf(meaning, found.next) })) })
    chosen.push({ found, place: { ...place, meaning: now.meaning } })
  }

  const check = (swaps: Swap[], to: Style) => isSound(japanese, tokens, swaps, cut) && styleNow(cut(applySwaps(japanese, swaps)).tokens) === to
  const style = styleState(tokens, english, data, check)
  if (wanted && style.can && wanted !== style.now) {
    const result = restyle(tokens, english, data, wanted)
    if ('swaps' in result) {
      ;({ tokens, data } = cut((japanese = applySwaps(japanese, result.swaps))))
      style.now = wanted
    }
  }

  return {
    japanese,
    tokens,
    choices,
    style,
    name: (parts) => {
      const names = chosen.flatMap(({ found, place }) => {
        const there = placeOf(found.choice, tokens, english)
        return there?.meaning === place.meaning ? [{ start: tokens[there.from].start, end: tokens[there.to].end, en: place.meaning.en }] : []
      })
      return parts.map((part) => {
        const name = names.find(({ start, end }) => start < part.end && end > part.start && end <= part.end)
        return name && part.meaning ? { ...part, meaning: name.en } : part
      })
    },
  }
}
