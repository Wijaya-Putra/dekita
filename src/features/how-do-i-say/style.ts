// Makes a sentence polite or casual (issue #223). It changes only what carries the style: the end of each sentence, and what stands before が, “but”.
import type { SayItStyle } from '@/engine'
import type { WordForm } from '@/engine/wordForms'
import { isCopula, isNoun, isParticle, isTe, isWord, type ExplainData } from './explain'
import { QUESTION_WORDS } from './grammarWords'
import type { Token } from './parts'
import { formsOfUse, formsWith, nearest, onlyOne, wordsAt, type Swap } from './rebuild'

export type Style = SayItStyle

export interface StyleState {
  /** The style that the sentence has now; null when the site does not know its end. */
  now: Style | null
  /** Whether the site can make the other style. */
  can: boolean
  /** Why not. */
  why?: string
}

/** Fixed expressions, casual and polite. */
const PAIRS: Array<[casual: string, polite: string]> = [
  ['だろう', 'でしょう'],
  ['んだろう', 'んでしょう'],
  ['かもしれない', 'かもしれません'],
  ['んだ', 'んです'],
  ['のだ', 'のです'],
  ['ありがとう', 'ありがとうございます'],
  ['ありがとう', 'ありがとうございました'],
  ['申し訳ない', '申し訳ありません'],
  ['ごめん', 'ごめんなさい'],
]
const CASUAL = new Map(PAIRS.map(([casual, polite]) => [polite, casual]))
const POLITE = new Map([...PAIRS.map(([casual, polite]): [string, string] => [casual, polite]).reverse(), ['かも', 'かもしれません'], ['である', 'です'], ['であった', 'でした']])

/** Honorific and humble verbs: their plain Forms are not casual speech. */
const KEIGO = new Set('いただく くださる いらっしゃる おっしゃる なさる いたす もうす もうしあげる まいる ござる ございます ぞんじる うかがう めしあがる'.split(' '))
const isKeigo = (token: Token) => token.uses.length > 0 && token.uses.every(({ word, forms }) => KEIGO.has(word.reading) || forms.every((f) => /(?:sonkeigo|kenjougo)$/.test(f.kind)))

const END = /^[。．.！!？?…]+$/
const isPoliteToken = (token: Token) => (isWord(token) && token.uses[0].forms.some((f) => f.polite)) || CASUAL.has(token.text) || token.text === 'すみません'

class CannotChange extends Error {}
const fail = (why: string): never => {
  throw new CannotChange(why)
}

/** The sentences of the text: the places of their tokens, without the mark at the end. */
function sentencesOf(tokens: Token[]): Array<{ from: number; to: number; mark?: Token }> {
  const out: Array<{ from: number; to: number; mark?: Token }> = []
  let from = 0
  tokens.forEach((token, i) => {
    if (token.kind !== 'mark' || !END.test(token.text)) return
    if (i > from) out.push({ from, to: i, mark: token })
    from = i + 1
  })
  if (from < tokens.length) out.push({ from, to: tokens.length })
  return out
}

/** The end of a sentence: what carries the style, and the Particles after it. */
function endOf(tokens: Token[], from: number, to: number) {
  let core = to - 1
  while (core > from && isParticle(tokens[core]) && /^(?:か|よ|ね|よね)$/.test(tokens[core].text)) core--
  const after = tokens.slice(core + 1, to)
  return { core, after, isAsked: after.at(-1)?.text === 'か' }
}

/** The style of one sentence, by its end. */
function styleOf(tokens: Token[], from: number, to: number): Style | null {
  const { core } = endOf(tokens, from, to)
  const token = tokens[core]
  // 大丈夫です、ありがとう is polite: one polite end is enough.
  if (tokens.slice(from, core + 1).some(isPoliteToken) || /^(?:ください|下さい)$/.test(token.text)) return 'polite'
  if (token.kind === 'mark' || token.kind === 'unknown' || token.kind === 'broken') return null
  if (isParticle(token) && token.text !== 'の') return null
  return 'casual'
}

export const styleNow = (tokens: Token[]): Style | null => {
  const last = sentencesOf(tokens).at(-1)
  return last ? styleOf(tokens, last.from, last.to) : null
}

/** The same Form in the other style: 買いました and 買った. */
function flip(tokens: Token[], i: number, english: string, data: ExplainData, polite: boolean): string | null {
  const texts = wordsAt(tokens, i, english).flatMap((use) => {
    const all = formsOfUse(use, data)
    const own = use.forms.filter((f) => f.polite !== polite && !f.kind.endsWith('stem') && !/form$/.test(f.kind))
    return own.map((form: WordForm) => {
      let found = formsWith(all, { ...form, polite })
      // ではありません is the usual polite negative of a noun and a な-adjective, 〜くないです of an い-adjective.
      const usual = found.filter((f) => /ありません(?:でした)?$/.test(f.kanji))
      if (polite && form.negative && usual.length && /^(?:copula|na-adjective)$/.test(use.word.group)) found = usual
      return nearest(found, tokens[i].text)
    })
  })
  return texts.length ? onlyOne(texts) : null
}

const quoted = (tokens: Token[]) => `“${tokens.map((t) => t.text).join('')}”`
const unknownEnd = (tokens: Token[], style: Style) => fail(`The site cannot make this sentence ${style}, because it does not know a ${style} form of the end ${quoted(tokens)}.`)

/** What to change to give the text this style. Null for nothing to change; a text when it cannot be done. */
export function restyle(tokens: Token[], english: string, data: ExplainData, style: Style): { swaps: Swap[] } | { why: string } {
  try {
    return { swaps: sentencesOf(tokens).flatMap(({ from, to, mark }) => (styleOf(tokens, from, to) === style ? [] : style === 'casual' ? toCasual(from, to, mark) : toPolite(from, to, mark))) }
  } catch (error) {
    if (error instanceof CannotChange) return { why: error.message }
    throw error
  }

  function flipped(i: number, to: Style, end: Token[]): Swap {
    const token = tokens[i]
    const text = flip(tokens, i, english, data, to === 'polite')
    if (!text) unknownEnd(end, to)
    return { start: token.start, end: token.end, text: text! }
  }

  function toCasual(from: number, to: number, mark?: Token): Swap[] {
    const { core, after, isAsked } = endOf(tokens, from, to)
    const swaps: Swap[] = []
    const end = tokens.slice(core, to)
    for (let i = from; i < to; i++) if (isKeigo(tokens[i]) && !/^(?:ください|下さい)$/.test(tokens[i].text)) fail(`The site cannot make this sentence casual, because ${tokens[i].text} is honorific or humble speech.`)
    for (let i = from; i < core; i++) {
      const token = tokens[i]
      if (!isPoliteToken(token)) continue
      const fixed = CASUAL.get(token.text)
      const next = tokens[i + 1]
      if (fixed) swaps.push({ start: token.start, end: token.end, text: fixed })
      else if (/^(?:ので|のに)$/.test(next.text) && /です$/.test(token.text) && (isCopula(token) || token.uses[0].word.group === 'na-adjective')) swaps.push({ start: token.end - 2, end: token.end, text: 'な' })
      else swaps.push(flipped(i, 'casual', [token]))
    }

    const token = tokens[core]
    const before = tokens[core - 1]
    if (/^[ごお]$/.test(tokens[core - 2]?.text ?? '') && isCopula(token)) fail(`The site cannot make this sentence casual, because ${tokens[core - 2].text}${before.text} is honorific or humble speech.`)
    if (!isPoliteToken(token) && !/^(?:ください|下さい)$/.test(token.text)) return swaps
    // か goes, and the question stays in the mark: 買いましたか。 → 買った？
    const ask = (text: string): Swap[] => {
      const last = mark && !/[？?]/.test(mark.text) ? mark.end : tokens[to - 1].end
      const between = after.slice(0, -1).map((t) => t.text).join('')
      return [...swaps, { start: token.start, end: last, text: text + between + (mark && /[？?]/.test(mark.text) ? '' : '？') }]
    }
    if (/^(?:ください|下さい)$/.test(token.text)) {
      if (isTe(before)) return [...swaps, { start: token.start, end: token.end, text: '' }]
      const te = tokens[core - 2]?.text === 'お' ? teOfStem(before.text) : null
      if (te) return [...swaps, { start: tokens[core - 2].start, end: token.end, text: te }]
      return fail(`The site cannot make this sentence casual, because it knows no casual form of ${quoted([before, token])}.`)
    }
    const fixed = CASUAL.get(token.text)
    if (fixed) {
      if (isAsked && /^(?:んです|のです)$/.test(token.text)) return ask('の')
      return [...swaps, { start: token.start, end: token.end, text: fixed }]
    }
    const text = flipped(core, 'casual', end).text
    const isVolitional = token.uses[0].forms.some((f) => f.kind === 'volitional')
    if (isAsked && !isVolitional) return ask(text.replace(/だ$/, isCopula(token) || token.uses[0].word.group === 'na-adjective' ? '' : 'だ'))
    // “I like it” in casual speech is 好き, without だ.
    const isLiking = /(?:すき|きらい)だ$/.test(token.uses[0].word.reading) && !after.length
    return [...swaps, { start: token.start, end: token.end, text: isLiking ? text.replace(/だ$/, '') : text }]
  }

  /** お待ちください → 待って. */
  function teOfStem(stem: string): string | null {
    const texts = Object.keys(data.words)
      .filter((key) => stem[0] === data.words[key].dictionary[0])
      .flatMap((key) => {
        const forms = formsOfUse({ key, word: data.words[key], forms: [] }, data)
        return forms.some((f) => !f.aux && f.kind === 'ます stem' && f.kanji === stem) ? formsWith(forms, { kind: 'te-form' }).map((f) => f.kanji) : []
      })
    return texts.length ? onlyOne(texts) : null
  }

  function toPolite(from: number, to: number, mark?: Token): Swap[] {
    const { core, after, isAsked } = endOf(tokens, from, to)
    const swaps: Swap[] = []
    const end = tokens.slice(core, to)
    const isQuestion = Boolean(mark && /[？?]/.test(mark.text))
    // “but” joins two sentences of one style. A reason or a condition stays plain.
    for (let i = from; i < core; i++) {
      const next = tokens[i + 1]
      if (!isParticle(next, 'が') || isPoliteToken(tokens[i]) || isNoun(tokens[i])) continue
      const fixed = POLITE.get(tokens[i].text)
      if (fixed) swaps.push({ start: tokens[i].start, end: tokens[i].end, text: fixed })
      else if (isWord(tokens[i])) swaps.push(flipped(i, 'polite', [tokens[i]]))
    }

    const token = tokens[core]
    const put = (text: string, ask = isQuestion && !isAsked): Swap[] => [...swaps, { start: token.start, end: token.end, text: text + (ask ? 'か' : '') }]
    if (token.text === 'の' && isParticle(token) && isQuestion) return put('んです')
    const fixed = POLITE.get(token.text)
    // 不注意|である ⇒ 不注意です, one part.
    const adjective = /^であ/.test(token.text) && tokens[core - 1]?.kind === 'word' ? tokens[core - 1] : null
    if (fixed && adjective) return [...swaps, { start: adjective.start, end: token.end, text: adjective.text + fixed }]
    if (fixed) return put(fixed)
    if (token.kind === 'fixed' && /^(?:べき|みたい|よう)$/.test(token.text)) return put(`${token.text}です`)
    if (isTe(token) && !isAsked && !isQuestion) return put(`${token.text}ください`)
    if (token.kind === 'word' && token.uses[0].forms.every((f) => f.kind === 'bare form')) return put(`${token.text}です`)
    if (token.kind === 'word') return put(flipped(core, 'polite', end).text)
    if (isNoun(token)) {
      // 誰？ asks a whole question, but a noun alone is no sentence.
      if (isAsked || after.length || (isQuestion && (QUESTION_WORDS.test(token.text) || tokens.slice(from, core).some((t) => isParticle(t, 'は'))))) return put(`${token.text}です`)
      return fail(`The site cannot make this sentence polite, because it ends with the noun ${token.text} and has no verb.`)
    }
    return unknownEnd(end, 'polite')
  }
}

export function styleState(tokens: Token[], english: string, data: ExplainData, check: (swaps: Swap[], style: Style) => boolean): StyleState {
  const now = styleNow(tokens)
  if (!now) {
    const { from, to } = sentencesOf(tokens).at(-1) ?? { from: 0, to: 0 }
    return { now, can: false, why: `The site cannot change the style of this sentence, because it does not know its end, ${quoted(tokens.slice(Math.max(from, to - 1), to))}.` }
  }
  const other = now === 'polite' ? 'casual' : 'polite'
  const found = restyle(tokens, english, data, other)
  if ('why' in found) return { now, can: false, why: found.why }
  if (!check(found.swaps, other)) return { now, can: false, why: `The site cannot make this sentence ${other}, because it cannot check the result.` }
  return { now, can: true }
}
