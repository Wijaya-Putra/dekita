// Puts another Form or another Word into a sentence (issue #223). Every Form comes from the rules of the site, never from cutting and joining kana.
import { wordForms, type WordForm } from '@/engine/wordForms'
import { usesOf, type ExplainData } from './explain'
import { HELPERS } from './grammarWords'
import type { Token, WordUse } from './parts'

/** A piece of the sentence and the text that takes its place. */
export interface Swap {
  start: number
  end: number
  text: string
}

export function applySwaps(text: string, swaps: Swap[]): string {
  return [...swaps].sort((a, b) => b.start - a.start).reduce((all, { start, end, text: piece }) => all.slice(0, start) + piece + all.slice(end), text)
}

const HELPER_MAP = Object.fromEntries(Object.entries(HELPERS).map(([key, { word }]) => [key, word]))
/** Every Form of the Word that stands in the sentence, also of a noun that takes する there. */
export function formsOfUse({ key, word, helper }: WordUse, data: ExplainData): WordForm[] {
  if (helper) return wordForms(key, HELPER_MAP, data.rules)
  if (data.words[key]?.dictionary === word.dictionary) return wordForms(key, data.words, data.rules)
  const suru = Object.keys(data.words).find((one) => data.words[one].dictionary === 'する')!
  return wordForms(suru, data.words, data.rules).map((form) => ({ ...form, kanji: word.word + form.kanji, kana: word.reading.slice(0, -2) + form.kana }))
}

/** The Words that a token can be here, the likely one alone when the sentence tells. */
export function wordsAt(tokens: Token[], i: number, english: string): WordUse[] {
  const token = tokens[i]
  const helper = token.uses.find((use) => use.helper && tokens[i - 1]?.uses.some((one) => one.forms.some((form) => form.kind.endsWith('stem'))))
  if (helper) return [helper]
  const uses = usesOf(token, tokens[i - 1], english)
  return uses.some((use) => !use.helper) ? uses.filter((use) => !use.helper) : uses.slice(0, 1)
}

const shared = (a: string, b: string) => {
  let n = 0
  while (n < a.length && a[n] === b[n]) n++
  return n
}
const sharedEnd = (a: string, b: string) => shared([...a].reverse().join(''), [...b].reverse().join(''))

type Parts = Partial<Pick<WordForm, 'aux' | 'kind' | 'polite' | 'negative' | 'past'>>
/** The Forms with these parts. */
export const formsWith = (forms: WordForm[], { aux = '', kind = '', polite = false, negative = false, past = false }: Parts) =>
  forms.filter((f) => f.aux === aux && f.kind === kind && f.polite === polite && f.negative === negative && f.past === past)

/** One spelling of several: the one that is most like the text that it replaces. */
export function nearest(forms: WordForm[], text: string, by: 'start' | 'end' = 'start'): string | null {
  const inKana = !/\p{sc=Han}/u.test(text)
  const spelled = forms.map((form) => (inKana && by === 'start' ? form.kana : form.kanji))
  const like = by === 'start' ? shared : sharedEnd
  return spelled.sort((a, b) => like(b, text) - like(a, text))[0] ?? null
}

/** The only text of a list, or null: with two, nothing proves which is right. */
export function onlyOne(texts: Array<string | null>): string | null {
  const all = new Set(texts)
  return all.size === 1 ? [...all][0] : null
}
