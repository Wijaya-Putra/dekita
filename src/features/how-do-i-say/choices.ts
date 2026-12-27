// Lets the learner choose what an English word means, and puts that meaning into the Japanese (issue #223).
// An offer needs four proofs: the English has the word once, in a place where the meanings of meanings.ts are possible; exactly one part of the Japanese is one of these meanings; the site can build the new part in the same Form, with the Particle that it takes; and the site can read the whole new sentence, with every other part unchanged.
import { wordForms, type WordForm } from '@/engine/wordForms'
import { isCopula, isNoun, isParticle, isWord, type ExplainData } from './explain'
import { NOT_WORDS, TIME_WORDS } from './grammarWords'
import { CHOICES, type Choice, type Meaning } from './meanings'
import { rank, type Token, type WordUse } from './parts'
import { formsWith, nearest, onlyOne, wordsAt, type Swap } from './rebuild'

export interface FoundChoice {
  /** The same for one place in the English, whatever the learner chose. */
  id: string
  /** The English word, as the learner typed it. */
  word: string
  choice: Choice
  /** The next word of the English. */
  next: string
}

// ---- English ----

const VOWEL_END = /[aeiou][^aeiouwy]$/
/** return → returns, returned, returning. */
function formsOf({ word, forms, as }: Choice): Set<string> {
  if (as === 'adjective') return new Set([word])
  if (forms) return new Set([word, ...forms])
  const short = word.replace(/e$/, '')
  const plural = /(?:s|x|ch|sh)$/.test(word) ? `${word}es` : /[^aeiou]y$/.test(word) ? `${word.slice(0, -1)}ies` : `${word}s`
  const past = /[^aeiou]y$/.test(word) ? `${word.slice(0, -1)}ied` : `${short}ed`
  const double = VOWEL_END.test(word) && word.length < 5 ? word + word.at(-1) : short
  return new Set(as === 'noun' ? [word, plural] : [word, plural, past, `${short}ing`, `${double}ed`, `${double}ing`])
}

/** The words of the English that can have more than one meaning in their place. */
export function ambiguousWords(english: string): FoundChoice[] {
  const text = english.toLowerCase().replace(/[’`]/g, "'")
  const words = [...text.matchAll(/[a-z]+(?:'[a-z]+)?/g)].map((hit) => ({ at: hit.index, end: hit.index + hit[0].length, text: hit[0].replace(/'s$/, '') }))
  return CHOICES.flatMap((choice, n) => {
    const forms = formsOf(choice)
    const all = words.filter((word) => forms.has(word.text))
    const fits = all.filter(({ at, text: word }) => {
      const before = text.slice(0, at).trimEnd()
      const after = text.slice(at + word.length)
      return (choice.before?.test(before) ?? true) && (choice.after?.test(after) ?? true) && !choice.notBefore?.test(before) && !choice.notAfter?.test(after) && !choice.not?.test(text)
    })
    // With the word twice, nothing tells which part of the Japanese is which.
    if (fits.length !== 1 || (all.length > 1 && choice.as !== 'that')) return []
    const { at, text: word } = fits[0]
    return [{ id: `${word}-${at}`, word: english.slice(at, at + word.length), choice, next: /^ ([a-z]+)/.exec(text.slice(at + word.length))?.[1] ?? '', n }]
  }).sort((a, b) => a.n - b.n)
}

// ---- Japanese ----

const LEAD = /^(.+[をがにてく])(.{2,})$/
const isKana = (text: string) => /^[\p{sc=Hiragana}\p{sc=Katakana}ー]+$/u.test(text)

interface Target {
  /** What stands before the Word and never changes: 置いて in 置いてくる. */
  lead: string
  key: string
  isInKana: boolean
}

/** The Word of the site for a meaning, or null for a noun or an adverb. */
function wordOf(ja: string, data: ExplainData): Target | null {
  const find = (text: string, lead: string): Target | null => {
    const best = (test: (key: string) => boolean) =>
      Object.keys(data.words)
        .filter((key) => !NOT_WORDS.has(key) && test(key))
        .sort((a, b) => rank({ key: a, word: data.words[a], forms: [] }) - rank({ key: b, word: data.words[b], forms: [] }))[0]
    const key = best((one) => data.words[one].dictionary === text)
    if (key) return { lead, key, isInKana: false }
    const inKana = isKana(text) ? best((one) => data.words[one].reading === text) : undefined
    return inKana ? { lead, key: inKana, isInKana: true } : null
  }
  const [, lead, rest] = LEAD.exec(ja) ?? []
  return find(ja, '') ?? (rest ? find(rest, lead) : null)
}

/** A part of the Japanese that is one of the meanings: the tokens from..to, and the Word when it is one. */
export interface Place {
  meaning: Meaning
  /** The meaning as the translator wrote it: 美しい for “beautiful”. */
  written: string
  from: number
  to: number
  use?: WordUse
}

/** Where a text of meanings.ts ends in the tokens at i, or null. */
function placeAt(tokens: Token[], i: number, text: string, english: string): Pick<Place, 'from' | 'to' | 'use'> | null {
  const token = tokens[i]
  if (token.unsure || token.kind === 'broken') return null
  const at = (wanted: string): WordUse | null | undefined => {
    if (token.kind !== 'word') return token.text === wanted ? null : undefined
    if (token.text === wanted && token.uses.every(({ forms }) => forms.every((f) => f.kind === 'bare form'))) return null
    const named = ({ word, forms }: WordUse) => word.dictionary === wanted || (isKana(wanted) && word.reading === wanted && forms.some((f) => f.kana === token.text))
    // 折れました can also be the potential of 折る.
    return wordsAt(tokens, i, english).find(named) ?? token.uses.find((use) => !use.helper && use.word.dictionary === wanted && use.forms.some((f) => !f.aux))
  }
  const whole = at(text)
  if (whole !== undefined) return { from: i, to: i, use: whole ?? undefined }
  const [, lead, rest] = LEAD.exec(text) ?? /^([そこ]の|お)(.+)$/.exec(text) ?? /^(.+)(の)$/.exec(text) ?? []
  if (!rest) return null
  const last = at(rest)
  if (last === undefined) return null
  let from = i
  for (let left = lead; left; from--) {
    if (from === 0 || !left.endsWith(tokens[from - 1].text)) return null
    left = left.slice(0, -tokens[from - 1].text.length)
  }
  return { from, to: i, use: last ?? undefined }
}

/** The one place of the Japanese that has one of the meanings; null for none or for two. */
export function placeOf({ meanings }: Choice, tokens: Token[], english: string): Place | null {
  const found: Place[] = []
  for (let i = 0; i < tokens.length; i++) {
    const here = meanings.flatMap((meaning) => [meaning.ja, ...(meaning.also ?? [])].flatMap((written) => { const place = placeAt(tokens, i, written, english); return place ? [{ ...place, meaning, written }] : [] })) // prettier-ignore
    const longest = here.sort((a, b) => a.from - b.from)[0]
    if (longest) found.push(longest)
  }
  // 置いていく has 置く in it.
  const whole = found.filter((one) => !found.some((other) => other !== one && other.from <= one.from && other.to >= one.to))
  return whole.length === 1 ? whole[0] : null
}

/** What a な-adjective takes at this place, where an い-adjective takes nothing. Null when the site is not sure. */
function naEnding(tokens: Token[], i: number): 'な form' | 'bare form' | '' | null {
  const next = tokens[i + 1]
  if (!next) return ''
  if (next.kind === 'mark') return /[？?]/.test(next.text) ? 'bare form' : /[。．.！!]/.test(next.text) ? '' : null
  if (isParticle(next, 'の') || /^(?:よう|わけ|ほう|はず|ので|のに|んです|のです|んだ|のだ)$/.test(next.text)) return 'な form'
  if (/^(?:と|から|けど|けれど|けれども|が|し|ね|よ|よね)$/.test(next.text)) return ''
  if (/^(?:か|かな|でしょう|だろう|かもしれない|かもしれません|かも|みたい|なら)$/.test(next.text) || next.uses.some(({ word }) => word.reading === 'らしい')) return 'bare form'
  // Before a noun, also with another adjective between them.
  return isNoun(next) || (isWord(next) && describes(tokens, i + 1)) ? 'な form' : null
}

/** Whether an い-adjective can stand where a な-adjective has neither だ nor な: 綺麗？ and 可愛い？ but not 綺麗でも. */
function plainFits(next: Token | undefined): boolean {
  return !next || next.kind === 'mark' || /^(?:か|かな|かどうか|でしょう|だろう|かもしれない|かもしれません|かも|みたい|なので|なのに|よ|ね|よね)$/.test(next.text) || next.uses.some(({ helper, word: { reading } }) => helper && /^(?:らしい|すぎる)$/.test(reading))
}

/** An adjective, or a noun with の, that describes a noun: 可愛い in 可愛い年上の女性. */
function describes(tokens: Token[], i: number): boolean {
  const next = tokens[i + 1]
  if (tokens[i].kind === 'noun') return isParticle(next, 'の') && (isNoun(tokens[i + 2]) || describes(tokens, i + 2))
  if (!isWord(tokens[i])) return false
  const isAttributive = tokens[i].uses.some(({ word, forms }) => (word.group === 'na-adjective' ? forms.some((f) => f.kind === 'な form') : /^(?:i-adjective|ii)$/.test(word.group) && forms.some((f) => !f.kind && !f.polite)))
  return isAttributive && next !== undefined && ((isNoun(next) && !next.fixed) || describes(tokens, i + 1))
}

const isNa = (group: string) => group === 'na-adjective'
const isI = (group: string) => group === 'i-adjective' || group === 'ii'

/** The target Word in the Form that the old Word has in the sentence, or null. */
function inSameForm(tokens: Token[], i: number, use: WordUse, target: Target, english: string, data: ExplainData): string | null {
  const word = data.words[target.key]
  const all = wordForms(target.key, data.words, data.rules)
  const from = use.word.group
  if ((isNa(from) || isI(from)) !== (isNa(word.group) || isI(word.group))) return null
  const other = isNa(from) !== isNa(word.group)
  // 受け入れられない is “cannot accept” or “is not accepted”: the English tells which.
  const can = /\b(?:can|can't|cannot|could|couldn't|able)\b/.test(english.toLowerCase()) ? use.forms.filter(({ aux }) => aux === 'potential') : []
  const texts = (can.length ? can : use.forms).map((form: WordForm): string | null => {
    // 可愛そう reads as 可哀想, “pitiful”.
    if (form.kind === 'sou' && word.reading === 'かわいい') return null
    let kind: string | null = form.kind
    if (other && isNa(word.group)) kind = form.kind === 'く form' ? 'に form' : form.kind === 'い-adjective stem' ? 'bare form' : form.kind || form.polite || form.negative || form.past ? form.kind : naEnding(tokens, i)
    else if (other) kind = form.kind === 'に form' ? 'く form' : form.kind === 'な form' ? '' : form.kind === 'bare form' ? (tokens[i + 1]?.uses.some(({ helper, word: { reading } }) => helper && reading === 'すぎる') ? 'い-adjective stem' : '') : form.kind
    if (kind === null || (form.kind === 'bare form' && isI(word.group) && !plainFits(tokens[i + 1]))) return null
    let found = formsWith(all, { ...form, kind })
    if (other && form.negative && form.polite) found = found.filter((f) => /ないです$|なかったです$/.test(f.kanji) === isI(word.group))
    const text = nearest(target.isInKana ? found.map((f) => ({ ...f, kanji: f.kana })) : found, tokens[i].text, 'end')
    return text && target.lead + text
  })
  return texts.length ? onlyOne(texts) : null
}

/** The Particle of the object before a verb, or null. A time with に is no object. */
function objectParticle(tokens: Token[], i: number, particle: string): number | null {
  for (let j = i - 1; j > 0; j--) {
    if (isWord(tokens[j]) && !tokens[j].uses.some(({ forms }) => forms.some((f) => /^(?:く form|に form|bare form)$/.test(f.kind)))) return null
    if (isParticle(tokens[j], particle) && isNoun(tokens[j - 1]) && !TIME_WORDS.test(tokens[j - 1].text) && tokens[j - 1].kind !== 'number') return j
  }
  return null
}

const THERE = ['ある', 'いる']
/** い-adjectives that have a second form before a noun. */
const ATTRIBUTIVE = /^(?:大きな|小さな)$/
/** 本当 with nothing after it, or with a form of だ. */
const COPULA_END = /^(?:$|だ|で)/
/** They stand before a noun and say how much; they are no part of it. */
const AMOUNT = /^(?:もっと|少し|たくさん|十分|いくつか|全部|ちょっと)$/

/** The changes that give the sentence another meaning of the word, or null when the site cannot prove that the result is right. */
export function swapsFor(tokens: Token[], place: Place, meaning: Meaning, english: string, data: ExplainData): Swap[] | null {
  const { from, to, use } = place
  const start = tokens[from].start
  const end = tokens[to].end
  const before = tokens[from - 1]
  const next = tokens[to + 1]
  const target = wordOf(meaning.ja, data)
  if (use && target) {
    const { word } = use
    const text = inSameForm(tokens, to, use, target, english, data)
    if (!text) return null
    // 綺麗|なので and 可愛い|ので: the small word belongs to the adjective before it.
    const because = /^な?(ので|のに)$/.exec(next?.text ?? '')?.[1]
    const swaps: Swap[] = [because && isNa(word.group) !== isNa(data.words[target.key].group) ? { start, end: next.end, text: text + because } : { start, end, text }]
    const { takes } = place.meaning
    if (!isNa(word.group) && !isI(word.group)) {
      const isPlainVoice = use.forms.every(({ aux, kind }) => !/passive|causative/.test(aux) && !/(?:sonkeigo|kenjougo)$/.test(kind))
      if (takes !== meaning.takes) {
        const at = takes && isPlainVoice ? objectParticle(tokens, from, takes) : null
        if (at === null || !meaning.takes || objectParticle(tokens, from, meaning.takes) !== null) return null
        swaps.push({ start: tokens[at].start, end: tokens[at].end, text: meaning.takes })
      } else if (!isPlainVoice && takes === 'に') return null
      // Without an object, a place with から or に would fit only one of the verbs.
      if (!takes && before && isParticle(before) && !/^[はがも]$/.test(before.text)) return null
    }
    return swaps
  }

  // かなり年上の女性 and 綺麗な年上の女性, 大きな家 and 広い家.
  if ((place.meaning.ja === 'かなり' || ATTRIBUTIVE.test(place.written)) && target) {
    if (!next || !(describes(tokens, to + 1) || (place.meaning.ja !== 'かなり' && isNoun(next)))) return null
    const word = data.words[target.key]
    const text = formsWith(wordForms(target.key, data.words, data.rules), { kind: isNa(word.group) ? 'な form' : '' })[0]?.kanji
    return text ? [{ start, end, text }] : null
  }
  if (meaning.ja === 'かなり' && use) {
    if (!describes(tokens, to)) return null
    if (describes(tokens, to + 1)) return [{ start, end, text: meaning.ja }]
    // 年上の綺麗な女性: かなり goes before the other word.
    const first = isParticle(before, 'の') && tokens[from - 2]?.kind === 'noun' ? from - 2 : before && describes(tokens, from - 1) ? from - 1 : null
    return first === null ? null : [{ start, end, text: '' }, { start: tokens[first].start, end: tokens[first].start, text: meaning.ja }]
  }
  // 事故だった and 偶然だった: the noun has the copula after it, and the な-adjective has it as its own end.
  if (use && isNa(use.word.group) && !target) {
    const stem = use.word.dictionary.slice(0, -1)
    return COPULA_END.test(tokens[to].text.slice(stem.length)) && tokens[to].text.startsWith(stem) && !describes(tokens, to) ? [{ start, end, text: meaning.ja + tokens[to].text.slice(stem.length) }] : null
  }
  if (!use && target && tokens[to].kind === 'noun' && isNa(data.words[target.key].group)) {
    const stem = meaning.ja.slice(0, -1)
    if (isCopula(next)) return [{ start, end: next.end, text: stem + next.text }]
    return !next || next.kind === 'mark' || isParticle(next, 'か') ? [{ start, end, text: stem }] : null
  }
  if (use || target) return null

  // A noun, or その and あの. Beside another noun it can be a part of a longer one.
  if (tokens[to].kind === 'noun') {
    if (before?.kind === 'noun' && !TIME_WORDS.test(before.text) && !AMOUNT.test(before.text)) return null
    if (next && !isParticle(next) && next.kind !== 'mark' && !isCopula(next) && !/^(?:たち|達|です|だ)$/.test(next.text) && next.kind !== 'fixed') return null
  } else if (!(tokens[to].kind === 'fixed' && isNoun(next) && !TIME_WORDS.test(next.text))) return null
  const swaps: Swap[] = [{ start, end, text: meaning.ja }]
  if (meaning.alive !== undefined && meaning.alive !== place.meaning.alive) {
    if (tokens.some(({ kind }) => kind === 'number')) return null // 三匹 and 三個.
    const there = tokens.map((token, i) => ({ token, i })).filter(({ token }) => isWord(token) && token.uses.some(({ word }) => THERE.includes(word.reading)))
    if (there.length > 1) return null
    for (const { token } of there) {
      const old = token.uses.find(({ word }) => THERE.includes(word.reading))!
      const key = Object.keys(data.words).find((one) => data.words[one].dictionary === (meaning.alive ? 'いる' : 'ある'))
      const text = key ? onlyOne(old.forms.map((form) => nearest(formsWith(wordForms(key, data.words, data.rules), form), token.text, 'end'))) : null
      if (!text) return null
      swaps.push({ start: token.start, end: token.end, text })
    }
  }
  return swaps
}

/** How a chip names a part: as it stands before a noun, or else as a dictionary has it. */
export function nameOf(tokens: Token[], place: Pick<Place, 'to' | 'use'>, written: string): string {
  if (!place.use) return written
  const { group } = place.use.word
  if (!isNa(group)) return written
  return describes(tokens, place.to) ? tokens[place.to].text : written.replace(/だ$/, '')
}
