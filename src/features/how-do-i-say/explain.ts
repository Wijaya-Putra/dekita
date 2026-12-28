// Tells how a Japanese sentence is built (issue #222): each part, its meaning, and why it has that Form or Particle.
// A reason stands here only when the words around it prove it. A part without a proof keeps its meaning and gets no reason.
import { formGloss, type JlptLevel, type Rules } from '@/engine'
import { formName, wordForms, type WordForm } from '@/engine/wordForms'
import type { Noun } from '@/lib/nouns'
import {
  AFTER_CAUSATIVE_TE, AFTER_TE, ASK_VERBS, CAUSES, COUNTERS, HELPERS, KUDASAI, LEAVE_VERBS, LET_ME_KUDASAI, MEANINGS, MOVE_VERBS, NI_VERBS, NOUN_MEANINGS, PAIRS, PATH_VERBS, PLACE_MEANING, PRONOUNS, PURPOSES, QUESTION_WORDS, QUOTE_VERBS,
  TAKES_GA, TIME_WORDS, TOGETHER_VERBS, TOOLS, VEHICLES,
} from './grammarWords'
import type { SplitData, Token, WordUse } from './parts'

export interface Part {
  text: string
  /** The places of the part in the sentence. */
  start: number
  end: number
  /** Empty when the site has no such word. */
  meaning: string
  why: string[]
  /** What can be wrong with the part. */
  warning?: string
  /** The site does not have the part, but nothing is wrong with a name. */
  note?: string
  /** A page that explains more. */
  link?: { href: string; text: string }
}

export interface PatternInfo {
  slug: string
  pattern: string
  level: JlptLevel
  meaning: string
  /** The text search of the Grammar Pattern; empty for none. */
  match: string
}

export interface Explanation {
  parts: Part[]
  /** The Grammar Patterns of the sentence, in the order of the sentence. */
  patterns: PatternInfo[]
}

export interface ExplainData extends SplitData {
  patterns: PatternInfo[]
}

// ---- Tokens ----

const STEMS = /stem$/
const formsOf = (token: Token | undefined) => token?.uses[0]?.forms ?? []
export const has = (token: Token | undefined, test: (form: WordForm) => boolean) => formsOf(token).some(test)
export const isWord = (token: Token | undefined): token is Token => token?.kind === 'word'
export const isCopula = (token: Token | undefined) => isWord(token) && token.uses[0].word.group === 'copula'
export const isParticle = (token: Token | undefined, text?: string) => token?.kind === 'fixed' && Boolean(token.fixed!.particle) && (text === undefined || token.text === text)
export const isTe = (token: Token | undefined) => isWord(token) && !isCopula(token) && !(isAdjective(token.uses[0]) && token.text.endsWith('で')) && has(token, (f) => f.kind === 'te-form')
export const isIAdjective = (group: string) => group === 'i-adjective' || group === 'ii'
export const isAdjective = ({ word }: WordUse) => isIAdjective(word.group) || word.group === 'na-adjective'
/** The meaning and the reason of a Particle, with its Grammar Pattern. */
const say = (meaning: string, why: string, slug?: string) => ({ meaning, why, slug })
/** What a Word that takes が means, but not いる “to be”, which reads as 要る “to need”. */
const whatTakesGa = (token: Token) => (readingOf(token) === 'いる' && token.uses[0].word.dictionary !== '要る' ? undefined : TAKES_GA[readingOf(token)])
const isBare = (token: Token | undefined) => isWord(token) && formsOf(token).every((f) => f.kind === 'bare form')
/** A noun, or a な-adjective that stands as one. */
export const isNoun = (token: Token | undefined) => token?.kind === 'noun' || token?.kind === 'number' || token?.kind === 'unknown' || isBare(token) || (token?.kind === 'fixed' && !token.fixed!.particle && /^(?:ほう|そう|わけ|多く|とおり|通り|たち|さん)$/.test(token.text))
/** A Word that can end a sentence: a verb, an い-adjective, or a な-adjective or a noun with だ. */
export const isPredicate = (token: Token | undefined) =>
  (isWord(token) && !isBare(token) && has(token, (f) => !STEMS.test(f.kind) && !['な form', 'に form', 'く form', 'bare form', 'te-form', 'nagara'].includes(f.kind))) || (token?.kind === 'fixed' && /^(?:でしょう|だろう|かもしれな|かもしれま|んで|んだ|ので|のだ|べき|ある$|である|みたい)/.test(token.text) && token.text !== 'ので')
const isPlainNonPast = (token: Token | undefined) => isWord(token) && has(token, (f) => !f.kind && !f.polite && !f.past)
const isPlain = (token: Token | undefined) => isWord(token) && !isCopula(token) && has(token, (f) => !f.kind && !f.polite)
const isPast = (token: Token | undefined) => isWord(token) && has(token, (f) => !f.kind && f.past)

const isNegative = (form: WordForm) => Boolean(form.negative) || form.kind === 'zu'
const readingOf = (token: Token) => token.uses[0]?.word.reading
const baseOf = (token: Token) => {
  const { word, forms } = token.uses[0]
  return forms.some((f) => f.kana === token.text) && !/\p{sc=Han}/u.test(token.text) ? word.reading : word.dictionary
}

// ---- Meanings ----

const stemmed = (word: string) => word.toLowerCase().replace(/(?:ies|ied)$/, 'y').replace(/(?:ing|ed|es|s)$/, '').replace(/e$/, '')
const SMALL = new Set('the and for one with some something someone thing that this what being not make made have has had one’s from into over under out off you your her his him she they them our who how when where know'.split(' '))
const englishWords = (text: string) => (text.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((word) => !SMALL.has(word)).map(stemmed)
const short = (meaning: string) => meaning.split('; ').slice(0, 3).join('; ')

/** The meaning that the learner's English proves, or else the first and most common one. */
function nounMeaning(text: string, nouns: Noun[], english: string): string {
  const own = new Set(englishWords(english))
  const meanings = [...(NOUN_MEANINGS[text] ? [NOUN_MEANINGS[text]] : []), ...nouns.flatMap((noun) => noun.meanings)]
  return short(meanings.find((meaning) => englishWords(meaning.replace(/\([^)]*\)/g, '')).some((word) => own.has(word))) ?? meanings[0] ?? '')
}

/** 辞める is only a job; やめる in kana is more often 止める, which is no Word of the site. */
const KANA_MEANINGS: Record<string, string> = { やめる: 'to stop; to quit' }
const wordMeaning = ({ key, word }: WordUse) => MEANINGS[key] ?? MEANINGS[word.dictionary] ?? word.meaning

/** 行った is 行く or 行う: を before it tells which. */
export function usesOf(token: Token, before: Token | undefined, english: string): WordUse[] {
  const uses = token.uses.filter((use, i) => token.uses.findIndex((one) => one.word.dictionary === use.word.dictionary && one.word.reading === use.word.reading) === i)
  if (uses.length < 2) return uses
  // 開けます is 開ける before it is the potential of 開く, and 見える is a verb of its own before it is a respectful 来る.
  if (uses.every((use) => use.word.meaning === uses[0].word.meaning || use.word.reading.replace('よい', 'いい') === uses[0].word.reading.replace('よい', 'いい'))) return [uses[0]]
  const direct = uses.filter((use) => use.forms.some((form) => !form.aux && !/(?:sonkeigo|kenjougo)$/.test(form.kind)))
  if (direct.length && direct.length < uses.length) return usesOf({ ...token, uses: direct }, before, english)
  const afterTe = isTe(before) && uses.find((use) => AFTER_TE[use.word.reading])
  if (afterTe) return [afterTe]
  const wants = isParticle(before, 'を') ? /^(?:おこなう|あける|いれる)$/ : isParticle(before, 'が') || isParticle(before, 'に') || isParticle(before, 'へ') ? /^(?:いく|はいる|あく)$/ : null
  const chosen = wants && uses.find((use) => wants.test(use.word.reading))
  if (chosen) return [chosen]
  // 待たされた is 待つ, and 待たす is rare.
  if (uses[0].word.level && uses.slice(1).every((use) => !use.word.level)) return [uses[0]]
  const own = new Set(englishWords(english))
  const meant = uses.filter((use) => englishWords(use.word.meaning.replace(/\([^)]*\)/g, '')).some((word) => own.has(word)))
  return meant.length === 1 ? meant : uses
}

function countMeaning(text: string): string {
  const counter = Object.keys(COUNTERS).filter((c) => text.endsWith(c)).sort((a, b) => b.length - a.length)[0]
  return counter ? COUNTERS[counter] : 'number'
}

// ---- Forms ----

const PROGRESSIVE = 'an action that goes on, or a state that stays'

/** What a Form of a Word is and means: “買いました is the polite past of 買う: “did ~”.” */
function formText(token: Token, use: WordUse, form: WordForm, isJoining = true): string {
  const { word } = use
  const name = formName(form)
  const base = baseOf({ ...token, uses: [use] })
  const kind = ADJECTIVE_NAMES[use.word.group]
  if (name === 'dictionary form') return kind ? `${token.text} is ${kind}.` : `${token.text} is the dictionary form: “do ~” or “will do ~”.`
  if (form.aux === 'progressive' && !form.kind) return `${token.text} is the ${nameOf(form)} of ${base}: ${PROGRESSIVE}.`
  const named = nameOf(form)
  // “do ~” is not true of ある and いる, and a te-form that a helper needs has no “and”.
  if (NO_GLOSS.has(word.reading) || (form.kind === 'te-form' && !isJoining)) return `${token.text} is the ${named} of ${base}.`
  const own = formGloss(name === 'polite form' ? 'polite' : name, use.word.group).replace(/, polite$/, '').replace(/ \(〜[^)]*\)/, '').replace(/; please.*$/, '')
  // "te-form" of a passive has no gloss of its own.
  return `${token.text} is the ${named} of ${base}${own ? `: “${own}”` : ''}.`
}
const NO_GLOSS = new Set(['ある', 'いる'])
const KIND_NAMES: Record<string, string> = { zu: '〜ず', tari: '〜たり', sou: '〜そう', nagara: '〜ながら' }
/** “polite past Form”, “te-form”, “〜ず Form”. */
const nameOf = (form: WordForm) => {
  const name = KIND_NAMES[form.kind] ?? formName(form)
  return /(?:form|stem)$/i.test(name) || form.kind === 'te-form' ? name : `${name} Form`
}
const ADJECTIVE_NAMES: Record<string, string> = { 'i-adjective': 'an い-adjective', ii: 'an い-adjective', 'na-adjective': 'a な-adjective' }

/** A Form that the site builds in two steps: 眠る → 眠れる → 眠れなかった. */
function stepsText(token: Token, use: WordUse, form: WordForm, rules: Rules, words: ExplainData['words']): string {
  if (!form.aux || use.helper || !words[use.key] || !(form.past || form.negative || form.kind)) return ''
  const middle = wordForms(use.key, words, rules).find((f) => f.aux === form.aux && !f.kind && !f.polite && !f.negative && !f.past)
  if (!middle) return ''
  const inKana = !/\p{sc=Han}/u.test(token.text)
  const first = baseOf(token)
  const second = inKana ? middle.kana : middle.kanji
  return `It is made in steps: ${first} → ${second} (${form.aux}) → ${token.text}.`
}

/** The Form that a spelling stands for. Two of them when nothing tells which: 見られる is the potential and the passive. */
function pickForms(use: WordUse, next: Token | undefined): WordForm[] {
  const forms = use.forms
  const stem = forms.filter((f) => STEMS.test(f.kind))
  const isHelped = next?.uses.some((one) => one.helper) || (next?.kind === 'noun' && next.text === '方') || isParticle(next, 'に') || next?.kind === 'mark' || next?.kind === 'fixed'
  const rest = forms.filter((f) => !STEMS.test(f.kind))
  const from = rest.length && !(stem.length && isHelped && !rest.some((f) => !f.kind)) ? rest : stem
  const seen = new Set<string>()
  return from.filter((f) => !seen.has(formName(f)) && seen.add(formName(f)))
}

const PATTERN_OF_AUX: Record<string, string> = { desire: 'tai', potential: 'eru-rareru-potential', passive: 'reru-rareru-passive', causative: 'seru-saseru', 'causative passive': 'serareru-saserareru', progressive: 'te-iru' }
const PATTERN_OF_KIND: Record<string, string> = { conditional: 'tara', provisional: 'ba', volitional: 'ou-you', nagara: 'nagara', tari: 'tari-tari-suru', sou: 'sou-da-appearance', obligation: 'nakereba-naranai-nakute-wa-ikenai', prohibition: 'te-wa-ikenai', sonkeigo: 'o-ni-naru', kenjougo: 'o-suru' }

// ---- The sentence ----

class Reader {
  parts: Part[] = []
  slugs: string[] = []
  tokens: Token[]
  english: string
  data: ExplainData
  constructor(tokens: Token[], english: string, data: ExplainData) {
    this.tokens = tokens
    this.english = english
    this.data = data
  }

  add(from: number, to: number, meaning: string, why: string[], more: Pick<Part, 'warning' | 'note' | 'link'> = {}) {
    const tokens = this.tokens.slice(from, to + 1)
    this.parts.push({ text: tokens.map((t) => t.text).join(''), start: tokens[0].start, end: tokens.at(-1)!.end, meaning, why: why.filter(Boolean), ...more })
  }
  found(...slugs: Array<string | undefined>) {
    for (const slug of slugs) if (slug) this.slugs.push(slug)
  }

  /** The verb or adjective that a Particle belongs to, or null when the sentence does not tell: 彼が買った|本. */
  predicateAfter(i: number): Token | null {
    for (let j = i + 1; j < this.tokens.length; j++) {
      const token = this.tokens[j]
      if (token.kind === 'mark' && !/[、,]/.test(token.text)) return null
      if (token.kind === 'broken' || token.kind === 'unknown') return null
      if (isWord(token) && has(token, (f) => f.kind === 'な form') && j > i + 1) return null
      if (!isWord(token) || isBare(token) || !has(token, (f) => !['に form', 'く form', 'な form'].includes(f.kind))) continue
      if (isCopula(token)) return null
      const next = this.tokens[j + 1]
      return j === i + 1 || !(isPlain(token) && (isNoun(next) || isParticle(next, 'の') || (next?.kind === 'fixed' && !/^(?:が|から|けど|けれど|ので|のに|し|と|か|よ|ね|な|わ)$/.test(next.text)))) ? token : null
    }
    return null
  }

  read(): void {
    for (let i = 0; i < this.tokens.length; i++) {
      const token = this.tokens[i]
      if (token.kind === 'mark') continue
      i = this.phrase(i) ?? this.one(i)
    }
  }

  /** A fixed expression of several parts, such as ことができる. Gives its last token, or null. */
  phrase(i: number): number | null {
    const { tokens } = this
    const before = tokens[i - 1]
    const texts = (from: number, ...wanted: string[]) => wanted.every((text, k) => tokens[from + k]?.text === text)
    const reads = (at: number, reading: string) => isWord(tokens[at]) && tokens[at].uses.some((use) => use.word.reading === reading)
    const say = (last: number, meaning: string, why: string, ...slugs: string[]) => {
      const use = tokens[last].uses.find((one) => one.word.reading !== 'する' || !/^でき/.test(tokens[last].text)) ?? tokens[last].uses[0]
      const form = use && pickForms(use, tokens[last + 1])[0]
      const change = form && !tokens[last].text.startsWith('でき') && !['dictionary form', 'bare form'].includes(formName(form)) ? formText(tokens[last], use, form) : ''
      this.add(i, last, meaning, [why, change])
      this.found(...slugs)
      return last
    }
    if (texts(i, 'こと', 'が') || texts(i, 'こと', 'は') || texts(i, 'こと', 'も')) {
      if (reads(i + 2, 'できる') && isPlainNonPast(before)) return say(i + 2, 'can ~', `ことができる after the dictionary form means “can ~”.`, 'koto-ga-dekiru')
      if (reads(i + 2, 'ある') && isPast(before)) return say(i + 2, 'to have (ever) done', 'ことがある after the past means that you have the experience.', 'ta-koto-ga-aru')
      // 他にすることがある is “something to do”.
      if (reads(i + 2, 'ある') && isPlainNonPast(before) && before!.uses[0].word.dictionary !== 'する') return say(i + 2, 'there are times when', 'ことがある after the dictionary form means that it happens sometimes.', 'koto-ga-aru')
    }
    if (texts(i, 'こと', 'に') && isPlainNonPast(before)) {
      if (reads(i + 2, 'する') || reads(i + 2, 'きめる')) return say(i + 2, 'to decide to ~', `こと makes a noun of the verb before it, and に marks what you decide on.`, 'koto-ni-suru')
      if (reads(i + 2, 'なる')) return say(i + 2, 'it is decided that; it turns out that', 'ことになる after a plain Form says how something was decided or how it ended.', 'koto-ni-naru')
    }
    if (texts(i, 'よう', 'に') && isPlainNonPast(before)) {
      if (reads(i + 2, 'なる')) return say(i + 2, 'to come to ~', 'ようになる after a plain Form means that something changes, little by little.', 'you-ni-naru')
      if (reads(i + 2, 'する')) return say(i + 2, 'to make sure to ~', 'ようにする after a plain Form means that you try to do it.', 'you-ni-suru')
    }
    if (texts(i, 'ほう', 'が') || texts(i, '方', 'が')) {
      if ((reads(i + 2, 'いい') || reads(i + 2, 'よい')) && isPast(before)) return say(i + 2, 'had better ~', 'ほうがいい after the past gives advice: “it is better to ~”.', 'hou-ga-ii')
    }
    if (texts(i, 'と') && has(before, (f) => f.kind === 'volitional') && reads(i + 1, 'する')) return say(i + 1, 'to try to ~; to be about to ~', 'とする after the volitional Form means that somebody tries to do it, or is about to do it.', 'you-to-suru')
    if (texts(i, 'ふり', 'を') && reads(i + 2, 'する')) return say(i + 2, 'to pretend to ~', 'ふりをする after a plain Form means “to pretend”.', 'furi-o-suru')
    if (texts(i, '必要') && (isParticle(tokens[i + 1], 'が') || isParticle(tokens[i + 1], 'は')) && reads(i + 2, 'ある') && isPlainNonPast(before)) {
      const no = has(tokens[i + 2], (f) => f.negative)
      return say(i + 2, no ? 'there is no need to ~' : 'to need to ~', `必要 is a noun, “need”, so the verb before it goes in the dictionary form.`)
    }
    if (texts(i, 'わけ', 'が') && isWord(tokens[i + 2]) && tokens[i + 2].text.startsWith('な')) return say(i + 2, 'there is no way that', 'わけがない after a plain Form says that something cannot be true.', 'wake-ga-nai')
    if (texts(i, 'わけ', 'に', 'は') && isWord(tokens[i + 3]) && reads(i + 3, 'いく')) return say(i + 3, 'cannot (it would be wrong)', 'わけにはいかない after the dictionary form says that you cannot do it, because it would not be right.', 'wake-ni-wa-ikanai')
    if ((texts(i, 'ところ') || texts(i, '所')) && isWord(before) && isCopula(tokens[i + 1])) {
      const moment = this.momentOf(i)
      if (moment) {
        this.add(i, i + 1, `${moment.meaning}${moment.isSure ? '' : '; or: the place where'}`, [moment.isSure ? moment.why : `${moment.why} It can also be a place.`])
        this.found(...(moment.isSure ? ['tokoro-da'] : []))
        return i + 1
      }
    }
    if (texts(i, 'そう') && isPredicate(before) && (before!.kind === 'fixed' || has(before, (f) => !f.kind && !f.polite))) {
      const last = isCopula(tokens[i + 1]) || isParticle(tokens[i + 1], 'で') ? i + 1 : i
      this.add(i, last, 'I hear that; they say that', ['そうだ after a plain Form says what you heard.'])
      this.found('sou-da-hearsay')
      return last
    }
    if (texts(i, 'つもり') && isPlainNonPast(before) && isCopula(tokens[i + 1])) return say(i + 1, 'to intend to ~', 'つもり after the dictionary form says what you plan to do.', 'tsumori')
    if (texts(i, 'はず') && isPredicate(before) && isCopula(tokens[i + 1])) return say(i + 1, 'should be; is expected to', 'はず after a plain Form says what you expect for a good reason.', 'hazu-da')
    if (texts(i, 'に') && (reads(i + 1, 'ちがいない') || (texts(i + 1, '違い') && reads(i + 2, 'ある')))) return say(reads(i + 1, 'ちがいない') ? i + 1 : i + 2, 'must be; without a doubt', 'に違いない after a plain Form or a noun says that you are sure.', 'ni-chigai-nai')
    if (texts(i, 'も') && isTe(before) && (reads(i + 1, 'いい') || reads(i + 1, 'よい'))) {
      const no = has(before, (f) => f.negative)
      return say(i + 1, no ? 'it is all right not to ~' : 'may ~; it is all right to ~', `もいい after the te-form ${no ? 'of the negative says that something is not necessary' : 'gives or asks for permission'}.`, no ? 'nakute-mo-ii' : 'te-mo-ii')
    }
    if (reads(i, 'いい') && isWord(before) && has(before, (f) => ['provisional', 'conditional'].includes(f.kind)) && has(tokens[i], (f) => f.past)) return say(i, 'should have ~; I wish I had ~', `よかった after “if” says that you are sorry about what did not happen.`, 'ba-yokatta')
    if (isWord(before) && before.text.endsWith('で') && isAdjective(before.uses[0])) {
      const last = texts(i, 'は') || texts(i, 'も') ? i + 1 : i
      if (reads(last, 'ある')) return say(last, 'to be', `${last > i ? `で${tokens[i].text}ある` : 'である'} is the written word for だ${last > i && tokens[i].text === 'は' ? ', with は for a contrast' : ''}.`)
    }
    if (texts(i, '前', 'に') && isPlainNonPast(before) && !isCopula(before)) return say(i + 1, 'before ~', '前に after the dictionary form means “before”. The verb stays in the dictionary form, also for the past.', 'mae-ni')
    if (texts(i, '後', 'で') && isPast(before)) return say(i + 1, 'after ~', '後で goes after the past Form of a verb.', 'ato-de')
    if (texts(i, 'ため', 'に')) {
      if (isParticle(before, 'の')) return say(i + 1, 'for; because of', 'ために after a noun and の gives a purpose or a cause.', 'tame-ni')
      if (isPlainNonPast(before)) return say(i + 1, 'in order to; because', 'ために after the dictionary form gives a purpose or a cause.', 'tame-ni')
    }
    if (texts(i, 'よう') && (isParticle(before, 'の') || isPredicate(before))) {
      if (isCopula(tokens[i + 1])) return say(i + 1, 'it seems that', 'よう after a plain Form, or after a noun and の, says what you think from what you see.', 'you-da')
      if (texts(i + 1, 'な')) return say(i + 1, 'like; such as', 'ような stands before a noun and says what it is like.', 'you-na-you-ni-like')
      if (texts(i + 1, 'に')) return say(i + 1, 'like; as; so that', '')
    }
    if (texts(i, 'に') && has(before, (f) => f.kind === 'sou') && isWord(tokens[i + 1])) return say(i, '(how)', 'に after 〜そう goes with the verb after it.', 'sou-da-appearance')
    if (texts(i, 'でも') && reads(i + 1, 'ある') && isNoun(before)) return say(i + 1, 'to be ~ too', 'でもある is である, the written word for だ, with も, “also”.')
    if (texts(i, 'お') && texts(i + 2, 'ください')) {
      const asked = tokens[i + 1]
      this.add(i, i + 2, `please ~: ${asked.uses.length ? wordMeaning(asked.uses[0]) : nounMeaning(asked.text, asked.nouns, this.english)}`, ['お, the ます stem of a verb and ください make a very polite request.'])
      return i + 2
    }
    if (texts(i, 'より', 'も')) return say(i + 1, 'than', 'より marks what you compare with, and も makes it stronger.', 'yori')
    return null
  }

  /** The moment that ところだ after a verb names. Only a word such as 今 or the English proves it: ここは私が働くところだ is a place. */
  momentOf(i: number): { meaning: string; why: string; isSure: boolean } | null {
    const before = this.tokens[i - 1]
    const place = this.tokens[i + 1]
    const text = this.tokens.slice(0, i).map((token) => token.text).join('')
    const isPlace = /(?:[こそあど]こ|これ|それ|あれ)[はが]/.test(text) || /\b(?:where|place|spot)\b/i.test(this.english) || ['すむ', 'はたらく', 'いる', 'ある'].includes(readingOf(before))
    const say = (meaning: string, why: string, english: RegExp, japanese = NOW) => ({ meaning, why, isSure: !isPlace && (japanese.test(text) || english.test(this.english)) })
    if (isAdjective(before.uses[0]) || isCopula(before)) return null
    if (has(before, isNegative)) return null
    if (isPast(before) && has(before, (f) => f.aux === 'progressive')) return say('to have been in the middle of ~ing', 'ところだ after 〜ていた means that it went on at that moment.', /\bin the middle\b|\bjust\b/i)
    if (isPast(before)) return say('to have just done', 'ところだ after the past means that it ended a moment ago.', /\bjust\b/i)
    if (!isPlainNonPast(before)) return null
    if (has(before, (f) => f.aux === 'progressive')) return say('to be in the middle of ~ing', isPast(place) ? 'ところだった after 〜ている means that it went on at that moment.' : 'ところだ after 〜ている means that it goes on right now.', /\bin the middle\b|\bright now\b|\bjust\b/i)
    if (isPast(place)) return say('almost did ~; was about to ~', `${this.tokens[i].text}${place.text} after the dictionary form means that it nearly happened, or was about to.`, /\balmost\b|\bnearly\b|\babout to\b/i, /もう少し|もうちょっと|危うく|あやうく|危なく/)
    return say('to be about to ~', 'ところだ after the dictionary form means that it is about to start.', /\babout to\b|\bjust\b/i)
  }

  one(i: number): number {
    const token = this.tokens[i]
    const next = this.tokens[i + 1]
    if (token.kind === 'broken') {
      const { word } = token.uses[0]
      this.add(i, i, word.meaning, [], { warning: `${token.text} is not a Form of ${word.dictionary}. The translator made a mistake here.${token.right ? ` The right Form is ${token.right}.` : ''}` })
      return i
    }
    if (token.kind === 'unknown') {
      const isName = /^[\p{sc=Katakana}ー]+$/u.test(token.text)
      const last = this.particles(i)
      this.add(i, last.end, '', last.why, { ...(isName ? { note: `The site does not have ${token.text}. It can be a name.` } : { warning: `The site does not know ${token.text}. It can be a mistake of the translator, so check it in another dictionary.` }), link: last.link })
      return last.end
    }
    if (isNoun(token) && !(token.kind === 'fixed' && !next)) return this.noun(i)
    if (token.kind === 'fixed') return this.fixed(i)
    return this.word(i)
  }

  /** The Particles after a noun, which stand in one part with it. A が of 好き stands with 好き. */
  particles(i: number): { end: number; why: string[]; link?: Part['link'] } {
    const why: string[] = []
    let end = i
    let link: Part['link']
    while (end < i + 2) {
      const next = this.tokens[end + 1]
      if (isCopula(next) && end === i) return { end: end + 1, why: [this.copula(end + 1)], link }
      if (!next || !isParticle(next) || (this.takesGa(end + 1) && isParticle(next, 'が'))) break
      const one = this.particle(end + 1)
      why.push(one.why)
      this.found(one.slug)
      link ??= one.link
      end++
    }
    return { end, why, link }
  }

  copula(i: number): string {
    const token = this.tokens[i]
    const form = pickForms(token.uses[0], this.tokens[i + 1])[0]
    this.found(form.negative ? (form.past ? undefined : 'de-wa-arimasen-ja-nai') : form.past && form.polite ? 'deshita' : form.polite ? 'desu' : form.kind || form.past ? undefined : 'da')
    const gloss = formName(form) === 'dictionary form' ? 'is' : formGloss(formName(form) === 'polite form' ? 'polite' : formName(form), 'copula').replace(' ~', '').replace(/ \(〜.*\)/, '')
    return `${token.text} after a noun means “${gloss}”${form.polite ? ', in polite speech' : ''}.`
  }

  takesGa(i: number): boolean {
    const pred = this.tokens[i + 1]
    if (!isParticle(this.tokens[i], 'が') || !isWord(pred) || !isNoun(this.tokens[i - 1])) return false
    return Boolean(whatTakesGa(pred))
  }

  /** 三日 is “three days” and “the 3rd”: one of them when the words around it or the English prove it, or else both. */
  dayMeaning(i: number): string | null {
    const all = this.tokens[i].nouns.flatMap((noun) => noun.meanings)
    const days = all.find((meaning) => /\bdays?$/.test(meaning))
    const date = all.find((meaning) => /^(?:\d+(?:st|nd|rd|th)|first) day of the month/.test(meaning))?.split('; ')[0]
    if (!days || !date) return null
    const next = this.tokens[i + 1]?.text ?? ''
    if (/月$/.test(this.tokens[i - 1]?.text ?? '') || /\b\d+(?:st|nd|rd|th)\b/.test(this.english)) return date
    if (/^(?:で$|間|ほど|くらい|ぐらい|以内|以上|後|前|目|ごと|おき|かか)/.test(next) || /\bdays\b|\b(?:a|one|all|whole) day\b/i.test(this.english)) return days
    return `${days}; or: ${date}`
  }

  noun(i: number): number {
    const token = this.tokens[i]
    const { end, why, link } = this.particles(i)
    const meaning =
      this.dayMeaning(i) ??
      (token.kind === 'number' ? (token.nouns.length ? nounMeaning(token.text, token.nouns, this.english) : countMeaning(token.text)) : token.kind === 'fixed' ? token.fixed!.meaning : token.nouns.length || !token.uses.length ? nounMeaning(token.text, token.nouns, this.english) : wordMeaning(token.uses[0]))
    const own: string[] = []
    if (token.kind === 'number' && !token.nouns.length && COUNTERS[token.text.replace(/^[0-9０-９.一二三四五六七八九十百千万何数半]+/, '')]) own.push(`After a number, ${token.text.replace(/^[0-9０-９.一二三四五六七八九十百千万何数半]+/, '')} means “${meaning}”.`)
    if (token.kind === 'fixed') own.push(token.fixed!.why ?? '')
    if (token.text === 'こと' && isPlain(this.tokens[i - 1])) own.push(`こと turns ${this.tokens[i - 1].text} into a noun.`)
    this.found(token.text === 'とき' || token.text === '時' ? 'toki' : token.fixed?.slug)
    this.add(i, end, meaning, [...own, ...why], { link })
    return end
  }

  fixed(i: number): number {
    const token = this.tokens[i]
    const { fixed } = token
    if (!fixed!.particle) {
      this.found(fixed!.slug)
      this.add(i, i, fixed!.meaning, [fixed!.why ?? ''])
      return i
    }
    if (this.takesGa(i)) return this.word(i + 1, i)
    const { why, slug, meaning, link } = this.particle(i)
    // の and the Particle after it are one step: 弾くの|が.
    const after = this.tokens[i + 1]
    const both = token.text === 'の' && isParticle(after) && !this.takesGa(i + 1) ? this.particle(i + 1) : null
    this.found(slug, both?.slug)
    this.add(i, both ? i + 1 : i, meaning, [why, both?.why ?? ''], { link: link ?? both?.link })
    return both ? i + 1 : i
  }

  word(i: number, from = i): number {
    const token = this.tokens[i]
    const before = this.tokens[i - 1]
    const next = this.tokens[i + 1]
    const uses = usesOf(token, before, this.english)
    const helper = token.uses.find((use) => use.helper && has(before, (f) => STEMS.test(f.kind)))
    const use = helper ?? uses.find((one) => !one.helper) ?? uses[0]
    const why: string[] = []
    if (from < i) {
      const what = TAKES_GA[use.word.reading]
      why.push(`The person or thing that ${what} takes が, not を.`)
      this.found({ すきだ: 'ga-suki-ga-kirai', だいすきだ: 'ga-suki-ga-kirai', きらいだ: 'ga-suki-ga-kirai', だいきらいだ: 'ga-suki-ga-kirai', じょうずだ: 'ga-jouzu-ga-heta', へただ: 'ga-jouzu-ga-heta', ほしい: 'ga-hoshii' }[use.word.reading])
    }

    const object = isParticle(before) ? this.tokens[i - 2]?.text : before?.text
    let meaning = PAIRS[`${object} ${use.word.reading}`] ?? (/\p{sc=Han}/u.test(token.text) ? undefined : KANA_MEANINGS[use.word.reading]) ?? wordMeaning(use)
    const afterTe = isTe(before) && !helper ? AFTER_TE[use.word.reading] : undefined
    if (use.helper && HELPERS[use.key]) {
      why.push(HELPERS[use.key].why)
      this.found(HELPERS[use.key].slug)
      if (isCopula(token)) why.push(this.copulaAfter(i))
    } else if (afterTe) {
      const isPlease = token.text === 'ください' || token.text === '下さい'
      const isLet = has(before, (f) => f.aux === 'causative')
      const said = isLet && isPlease ? LET_ME_KUDASAI : isPlease ? KUDASAI : { ...afterTe, ...(isLet ? AFTER_CAUSATIVE_TE[use.word.reading] : undefined) }
      meaning = said.meaning
      why.push(said.why)
      this.found(isPlease && has(before, (f) => f.negative) ? 'naide-kudasai' : said.slug)
    }
    if (token.unsure) {
      this.add(from, i, `${meaning}?`, [], { warning: `${token.text} can be ${use.word.dictionary} in kana, but the site is not sure. Check it in another dictionary.` })
      return i
    }
    if (uses.length > 1 && !helper && !afterTe && use === uses[0] && uses[1].word.reading !== uses[0].word.reading && !uses[1].helper) {
      // Two verbs with one spelling, and nothing tells which.
      this.add(from, i, `${meaning}, or ${wordMeaning(uses[1])}`, [`${token.text} can come from ${use.word.dictionary} (${use.word.reading}) or ${uses[1].word.dictionary} (${uses[1].word.reading}).`])
      return i
    }

    const forms = pickForms(use, next)
    const auxes = [...new Set(forms.map((f) => f.aux))]
    const form = forms[0]
    if (isCopula(token)) {
      this.add(from, i, 'to be', why)
      return i
    }
    if (auxes.length > 1 && auxes.every(Boolean)) {
      why.push(`${token.text} can be the ${auxes.map((aux) => `${aux} (“${formGloss(aux)}”)`).join(' or the ')} of ${baseOf(token)}.`)
    } else {
      const reason = this.place(i, use, form)
      // Why the Form stands here says more than the name of the dictionary form.
      if (!/^(?:ください|下さい)$/.test(token.text) && !(formName(form) === 'dictionary form' && (reason || afterTe || from < i))) why.push(formText(token, use, form, !(next && ((isWord(next) && AFTER_TE[readingOf(next)]) || isParticle(next) || !/^[、,]/.test(next.text)))))
      if (!/^(?:ください|下さい)$/.test(token.text)) why.push(stepsText(token, use, form, this.data.rules, this.data.words), reason)
      this.found(form.aux === 'progressive' && has(token, (f) => f.negative) ? 'te-iru' : PATTERN_OF_AUX[form.aux], this.kindPattern(form, use, next))
    }
    this.add(from, i, meaning, why)
    return i
  }

  copulaAfter(i: number): string {
    return this.tokens[i].uses[0].word.group === 'copula' ? this.copula(i).replace('after a noun ', '') : ''
  }

  kindPattern(form: WordForm, use: WordUse, next: Token | undefined): string | undefined {
    if (use.helper) return undefined
    if (form.kind === 'conditional' && form.kanji.endsWith('なら')) return 'nara'
    if (form.kind === 'volitional' && isParticle(next, 'と')) return this.tokens[this.tokens.indexOf(next!) + 1]?.uses.some(({ word }) => word.reading === 'おもう') ? 'you-to-omou' : undefined
    if (form.kind === 'volitional' && form.polite) return 'mashou'
    if (form.kind === 'zu') return isParticle(next, 'に') ? 'zu-ni' : undefined
    if (isAdjective(use)) {
      if (form.polite && !form.kind) this.found(form.negative || form.past ? undefined : 'desu')
      if (form.kind === 'な form') return 'na-na-adjective'
      if (['conditional', 'provisional', 'sou'].includes(form.kind)) return PATTERN_OF_KIND[form.kind]
      if (!form.kind && !form.polite && use.word.group !== 'na-adjective' && (form.past || form.negative)) return 'ku-nai-katta-ku-nakatta'
      return undefined
    }
    if (form.kind) return PATTERN_OF_KIND[form.kind]
    if (form.polite && !/ま(?:す|した|せん|せんでした)$/.test(form.kana)) return form.past ? undefined : 'desu'
    if (form.polite) return form.negative ? (form.past ? 'masen-deshita' : 'masen') : form.past ? 'mashita' : 'masu'
    return form.past ? 'ta' : form.negative ? 'nai' : undefined
  }

  /** Why the Form stands at this place: what comes after it needs it. */
  place(i: number, use: WordUse, form: WordForm): string {
    const { tokens } = this
    const token = tokens[i]
    const next = tokens[i + 1]
    const isVerb = !isAdjective(use)
    const { group } = use.word
    if (!next) return ''
    if (form.kind === 'te-form') {
      if (/^[、,]/.test(next.text)) {
        this.found('te')
        return 'The te-form joins it to the next part: “~ and…”. It can also give the reason.'
      }
      if (isWord(next) && AFTER_TE[readingOf(next)]) return `The verb before ${baseOf(next)} goes in the te-form.`
      return ''
    }
    if (STEMS.test(form.kind)) {
      if (next.kind === 'mark') return 'The ます stem joins two parts of a sentence, like the te-form, but in written Japanese.'
      if (next.text === '方') return `方 after the ます stem means “way of ~ing”.`
      if (next.kind === 'fixed' && isParticle(next, 'に')) return 'に after the ます stem gives the purpose of going or coming.'
      return ''
    }
    if (form.kind === 'な form') return isNoun(next) || isPlain(next) || isWord(next) ? `${use.word.dictionary.replace(/だ$/, '')} is a な-adjective, so it takes な before a noun.` : ''
    if (form.kind === 'に form' || form.kind === 'く form') {
      const target = tokens.slice(i + 1).find((t) => isWord(t) && !isBare(t))
      if (form.kind === 'く form' && isWord(next) && readingOf(next) === 'なる') this.found('ku-naru-ni-naru')
      const what = form.kind === 'に form' ? 'A な-adjective takes に' : 'An い-adjective changes い to く'
      return next.kind === 'mark' || !target || isParticle(next) ? '' : `${what} to go with a verb${target === next ? ` (${baseOf(target)})` : ''}.`
    }
    if (form.kind || form.polite) return ''
    // Plain Forms.
    if (isNoun(next) && next.kind !== 'unknown' && !next.fixed && form.kind === '') {
      if (group === 'na-adjective') return ''
      if (isIAdjective(group)) return form.past || form.negative ? `It goes straight before the noun ${next.text}.` : `${token.text} is an い-adjective, so it goes straight before a noun.`
      return `A verb goes in a plain Form straight before the noun that it describes (${next.text}).`
    }
    if (isVerb && isParticle(next, 'の')) return ''
    if (isParticle(next, 'と') && this.isQuote(i + 1)) return `Before と and ${baseOf(this.quoteVerb(i + 1)!)}, a verb goes in a plain Form.`.replace('a verb', isVerb ? 'a verb' : 'an adjective')
    return ''
  }

  quoteVerb(i: number): Token | null {
    const after = isParticle(this.tokens[i + 1], 'は') || isParticle(this.tokens[i + 1], 'も') ? this.tokens[i + 2] : this.tokens[i + 1]
    return isWord(after) && !isBare(after) && QUOTE_VERBS.has(readingOf(after)) ? after : null
  }
  isQuote(i: number): boolean {
    const before = this.tokens[i - 1]
    return Boolean(this.quoteVerb(i)) && (isPredicate(before) || isParticle(before, 'か') || before?.kind === 'fixed')
  }

  /** What a Particle does at its place. Without a why, the site cannot tell which of its uses this is. */
  particle(i: number): { meaning: string; why: string; slug?: string; link?: Part['link'] } {
    const { tokens } = this
    const token = tokens[i]
    const fixed = token.fixed!
    const before = tokens[i - 1]
    const next = tokens[i + 1]
    const noun = before && isNoun(before) ? before.text : ''
    const pred = this.predicateAfter(i)
    const verb = pred ? baseOf(pred) : ''
    const isEnd = !next || (next.kind === 'mark' && !/[、,]/.test(next.text)) || isParticle(next, 'ね') || isParticle(next, 'よ')
    const NO_REASON = { meaning: fixed.meaning, why: '', link: { href: `/particles/${PAGES[token.text]}`, text: `${token.text} has more than one use` } }

    switch (token.text) {
      case 'は':
        if (isParticle(before) && !isParticle(before, 'の')) return say('as for', `は after ${before.text} makes that part the topic.`, 'wa')
        if (!noun && before?.kind !== 'fixed') return isPredicate(before) || isWord(before) ? NO_REASON : say('as for', 'は marks the topic: what the sentence is about.', 'wa')
        return say('as for', 'は marks the topic: what the sentence is about.', 'wa')
      case 'も':
        if (isTe(before)) return say('even if', 'も after the te-form means “even if”.', 'te-mo-de-mo')
        if (noun === '誰' && pred && has(pred, isNegative)) return say('nobody', 'With a negative, 誰も means “nobody”. “To nobody” is 誰にも.', 'nani-mo-nai-dare-mo-nai')
        if (QUESTION_WORDS.test(noun) && pred && has(pred, isNegative)) return say('(not) any', `も after ${noun}, with a negative, means “nothing”, “nobody” or “nowhere”.`, 'nani-mo-nai-dare-mo-nai')
        if (/^一/.test(noun) && pred && has(pred, (f) => f.negative)) return say('not even', `も after ${noun}, with a negative, means “not even one”.`)
        return say('also; even', 'も means “also” or “even”.', 'mo')
      case 'が': {
        if (!noun && !isParticle(before)) return isPredicate(before) ? say('but', 'が after a whole sentence means “but”, or leads to the next one.', 'ga-but') : NO_REASON
        const slug = 'ga-subject'
        if (pred && whatTakesGa(pred)) return say('subject', `The person or thing that ${whatTakesGa(pred)} takes が, not を.`)
        if (pred && ['ある', 'いる'].includes(readingOf(pred)) && !formsOf(pred)[0].aux) return say('subject', `が marks what there is, with ${verb}.`, 'ga-aru-ga-iru')
        if (pred && formsOf(pred).every((f) => f.aux === 'potential')) return say('subject', `With the potential ${pred.text}, が marks who can do it or what can be done.`, slug)
        if (pred && formsOf(pred).every((f) => f.aux === 'desire')) return say('subject', `With 〜たい, が marks who wants it or what is wanted.`, slug)
        const question = QUESTION_WORDS.test(noun) ? ` A question word such as ${noun} takes が, never は.` : ''
        return say('subject', `が marks the subject${pred ? ` of ${pred.text}` : ''}.${question}`, slug)
      }
      case 'を':
        if (next && /^(?:ください|下さい)$/.test(next.text)) return say('object', 'を with ください asks for a thing: “please give me ~”.', 'o-kudasai')
        if (pred && PATH_VERBS.has(readingOf(pred))) return say('through; along', `With ${verb}, を marks the place that you move through.`, 'o')
        if (pred && LEAVE_VERBS.has(readingOf(pred))) return say('from', `With ${verb}, を marks what you leave.`, 'o')
        if (pred && has(pred, (f) => f.aux === 'passive')) return say('object', 'を marks what the action is done to.', 'o')
        return say('object', pred ? `を marks the object of ${pred.text}.` : 'を marks the object of a verb.', 'o')
      case 'に':
        return this.ni(i, noun, pred, NO_REASON)
      case 'で':
        return this.de(i, noun, pred, NO_REASON)
      case 'と': {
        const quote = this.quoteVerb(i)
        if (quote && this.isQuote(i)) return say('that', `と marks what somebody says or thinks, before ${baseOf(quote)}.`, { おもう: 'to-omou', いう: 'to-iu-say' }[readingOf(quote)])
        if (isPlainNonPast(before) && next?.kind === 'mark') return say('if; when', 'と after a plain Form means “if” or “when”: the second part always follows.', 'to')
        if (noun && (next?.text === '一緒に' || next?.text === 'いっしょに' || next?.text === '一緒')) return say('with', 'と with 一緒に marks the person that you do it with.', 'to-with')
        if (noun && next === pred && pred && TOGETHER_VERBS.has(readingOf(pred))) return say('with', `と marks the person that you do it with, before ${verb}.`, 'to-with')
        if (noun && next && isNoun(next)) return say('and; with', 'と between two nouns means “and”. After a person it can also mean “with”.')
        return NO_REASON
      }
      case 'の':
        if (noun) {
          if (next && (isNoun(next) || (isWord(next) && !isCopula(next)) || (next.kind === 'fixed' && !next.fixed!.particle))) return say('of; ’s', PRONOUNS.has(noun) || QUESTION_WORDS.test(noun) || before!.kind !== 'noun' ? `の joins ${noun} to the noun after it.` : `${noun} is a noun, so it takes の before another noun.`, 'no')
          return say('of; ’s', `The noun after の is left out: “the one of ${noun}”.`, 'no')
        }
        if (isParticle(before)) return say('of', `の joins the part before it to a noun.`, 'no')
        if (isPredicate(before) || (isWord(before) && has(before, (f) => f.kind === 'な form'))) {
          if (next?.text === 'か') return say('(question)', 'の before か asks for an explanation.')
          if (isEnd) return say('(question)', 'の at the end asks a soft question in casual speech.')
          if (next?.text.startsWith('かもしれ')) return NO_REASON
          if (isWord(before) && isAdjective(before.uses[0])) return say('the one; that', 'の after an adjective stands for a noun: “the ~ one” or “that it is ~”.', 'no-koto-nominalizer')
          return say('~ing; that', `の turns ${before!.text} into a noun.`, 'no-koto-nominalizer')
        }
        return NO_REASON
      case 'か': {
        if (isEnd) return say('(question)', 'か at the end makes a question.', 'ka-question')
        const asked = isParticle(next) ? tokens[i + 2] : next
        const question = tokens.slice(0, i).some((t) => QUESTION_WORDS.test(t.text))
        if (!noun && question && isWord(asked) && ASK_VERBS.has(readingOf(asked))) return say('(question)', `か closes the question that is a part of the sentence, before ${baseOf(asked)}.`, 'ka-embedded-question')
        if (!noun && question) return say('(question)', 'か closes the question that is a part of the sentence.', 'ka-embedded-question')
        if (noun && next && isNoun(next)) return say('or', 'か between two nouns means “or”.', 'ka-or')
        return NO_REASON
      }
      case 'から':
        if (isTe(before)) return say('after ~', 'から after the te-form means “after”.', 'te-kara')
        if (isPredicate(before)) return say('because; so', 'から after a sentence gives the reason.', 'kara-reason')
        return noun ? say('from', 'から marks where or when something starts, or who or what it comes from.', 'kara-from') : NO_REASON
      case 'のに':
        return next?.kind === 'mark' && !(isPlainNonPast(before) && has(before, (f) => !f.negative && !f.aux) && !isAdjective(before!.uses[0])) ? say('although', 'のに between two sentences means “although”, often with surprise or regret.', 'noni-although') : { ...NO_REASON, link: undefined }
      case 'くらい':
      case 'ぐらい':
        return before?.kind === 'number' ? say('about', `${token.text} after a number means “about”.`, 'kurai-gurai') : NO_REASON
      case 'ばかり':
        if (isPast(before)) return say('just now', 'ばかり after the past means that it happened a short time ago.', 'ta-bakari')
        return noun ? say('only; nothing but', 'ばかり after a noun means “nothing but”.', 'bakari') : NO_REASON
      case 'でも':
        return QUESTION_WORDS.test(noun) ? say('any', `でも after ${noun} means “any”.`) : NO_REASON
      default:
        return say(fixed.meaning, fixed.why ?? '', fixed.slug)
    }
  }

  ni(i: number, noun: string, pred: Token | null, none: ReturnType<Reader['particle']>): ReturnType<Reader['particle']> {
    const { tokens } = this
    const next = tokens[i + 1]
    const before = tokens[i - 1]
    if (isWord(before) && has(before, (f) => f.kind === 'zu')) return say('without ~ing', 'に after 〜ず means “without ~ing”.', 'zu-ni')
    if (!noun) return isWord(before) && pred && MOVE_VERBS.has(readingOf(pred)) && has(before, (f) => f.kind === 'ます stem') ? say('to; in order to', `に after the ます stem gives the purpose of ${baseOf(pred)}.`, 'ni-iku') : none
    if (next?.kind === 'number' && /[回度]$/.test(next.text)) return say('per', `に before ${next.text} says how often: “per ${nounMeaning(noun, before!.nouns, this.english) || 'time'}”.`, 'ni-frequency')
    const isPlaceOrTime = /^(?:前|後|中|間)$/.test(noun)
    if (!isPlaceOrTime && (TIME_WORDS.test(noun) || (before!.kind === 'number' && TIME_WORDS.test(noun)))) return say('at; on; in', 'に marks when it happens.', 'ni-time')
    if (!pred) return none
    const verb = baseOf(pred)
    const after = tokens[tokens.indexOf(pred) + 1]
    if (isTe(pred) && isWord(after) && ['もらう', 'いただく'].includes(readingOf(after))) return say('by', `With ${baseOf(after)}, に marks the person who does it for you.`, 'te-morau')
    const forms = formsOf(pred)
    if (forms.every((f) => f.aux === 'passive') && !this.isPlace(before!)) return say('by', `With the passive ${pred.text}, に marks who or what does it.`, 'reru-rareru-passive')
    if (forms.some((f) => ['causative', 'causative passive', 'passive'].includes(f.aux))) return none
    // With a second に on the way, the sentence does not tell which one belongs to the verb.
    const between = tokens.slice(i + 1, tokens.indexOf(pred))
    if (between.some((t) => isParticle(t, 'に') || isParticle(t, 'へ') || has(t, (f) => f.kind === 'に form')) || (between.length && readingOf(pred) === 'なる')) return none
    const found = NI_VERBS.find(([words]) => words.includes(readingOf(pred)))
    if (!found) return none
    // A place does not answer or give: 学校に電話する is fine, but the text speaks of a person.
    if (found[1].includes('the person') && this.isPlace(before!)) return none
    const goal = found[2] === 'ni-destination' && MOVE_VERBS.has(readingOf(pred)) && !this.isPlace(before!)
    if (goal) return PURPOSES.test(noun) ? say('for', `に marks what you ${verb === '来る' ? 'come' : 'go'} for, with ${verb}.`) : say('to', `に marks the goal of ${verb}.`, found[2])
    return say('to; in; at', found[1].replace('#', verb), found[2])
  }

  isPlace(token: Token): boolean {
    return PLACE_MEANING.test(token.kind === 'noun' ? nounMeaning(token.text, token.nouns, '') : '')
  }

  de(i: number, noun: string, pred: Token | null, none: ReturnType<Reader['particle']>): ReturnType<Reader['particle']> {
    const next = this.tokens[i + 1]
    const before = this.tokens[i - 1]
    if (!noun) return none
    if (next && /^(?:最も|もっとも|一番|いちばん)$/.test(next.text)) return say('in; of', `で marks the group or the place that ${next.text} compares in.`)
    if (noun.endsWith('出身')) return say('is ~, and', `で after ${noun} is the te-form of だ: “is ~, and…”.`)
    if (VEHICLES.has(noun) && pred && MOVE_VERBS.has(readingOf(pred))) return say('by', `で marks how you travel, before ${baseOf(pred)}.`, 'de-means')
    if (TOOLS.has(noun)) return say('with; in', 'で marks the tool, the language or the way to do it.', 'de-means')
    if (CAUSES.has(noun)) return say('because of', 'で marks the cause.')
    if (/^(?:人|ひとり|一人|二人|みんな|皆|全部)$/.test(noun) || (before!.kind === 'number' && noun.endsWith('人'))) return say('(how many)', 'で after a number of people says how many do it together.')
    if (this.isPlace(before!) && !/^(?:中|内|間)$/.test(noun)) return say('at; in', `で marks the place where it happens${pred ? `: where ${pred.text} takes place` : ''}.`.replace(/: where .*/, '.'), 'de-place')
    return none
  }
}

/** Words that put the sentence at this moment. */
const NOW = /今(?![日年月週度朝晩夜])|(?:^|[、。])いま(?![すしせ])|ちょうど|これから|まさに|そのとき|その時/
const PAGES: Record<string, string> = { は: 'wa', が: 'ga', を: 'o', に: 'ni', で: 'de', と: 'to', も: 'mo', の: 'no', か: 'ka', から: 'kara', くらい: 'kurai', ぐらい: 'kurai', ばかり: 'bakari', でも: 'demo' }

/** Every sentence has these, so the page shows them last and small. */
export const BASIC = new Set('wa o no desu da deshita masu masen mashita masen-deshita ta nai ga-subject mo ka-question ne yo ni-time ni-destination ni-location ni-indirect-object de-place de-means kara-from kono-sono-ano-dono kore-sore-are-dore koko-soko-asoko-doko te'.split(' '))

/** The text of a pattern inside another word: らしい in 素晴らしい, だけ in だけど. */
function standsAlone(start: number, end: number, text: string, tokens: Token[]): boolean {
  const first = tokens.find((t) => t.start <= start && t.end > start)
  const last = tokens.find((t) => t.start < end && t.end >= end)
  if (!first || !last) return false
  const isLetter = (char: string) => /[\p{sc=Han}\p{sc=Katakana}ー]/u.test(char)
  const stem = (first.uses[0] ? baseOf(first).length : 0) - 1 || 1
  const startsWell = first.start === start || isLetter(text[start]) || (first.kind === 'word' && start >= first.start + stem)
  const endsWell = last.end === end || isLetter(text[end - 1]) || last.kind === 'word'
  return startsWell && endsWell && first.kind !== 'broken' && last.kind !== 'broken' && first.kind !== 'unknown'
}

const NEEDS_PROOF = new Set([...BASIC, ...Object.values(PATTERN_OF_AUX), ...Object.values(PATTERN_OF_KIND)])
for (const slug of ['kono-sono-ano-dono', 'kore-sore-are-dore', 'koko-soko-asoko-doko']) NEEDS_PROOF.delete(slug)

const regexes = new Map<string, RegExp>()
const regexOf = (match: string) => regexes.get(match) ?? regexes.set(match, new RegExp(match, 'g')).get(match)!

/** The Grammar Patterns that the parts prove, and those that the text search of the site finds at whole words. は in ではない is no topic, so a basic one needs a proof. */
function patternsIn(text: string, tokens: Token[], proved: string[], patterns: PatternInfo[]): PatternInfo[] {
  const found = new Set(proved)
  for (const { slug, match } of patterns) {
    if (!match || NEEDS_PROOF.has(slug)) continue
    for (const hit of text.matchAll(regexOf(match))) {
      if (hit[0] && standsAlone(hit.index, hit.index + hit[0].length, text, tokens)) found.add(slug)
    }
  }
  return patterns.filter(({ slug }) => found.has(slug))
}

/** How a Japanese sentence is built, from its tokens. The English is what the learner typed: it helps to choose between the meanings of a noun. */
export function explainTokens(japanese: string, tokens: Token[], english: string, data: ExplainData): Explanation {
  const reader = new Reader(tokens, english, data)
  reader.read()
  return { parts: reader.parts, patterns: patternsIn(japanese, tokens, reader.slugs, data.patterns) }
}
