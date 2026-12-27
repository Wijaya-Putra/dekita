// Cuts a Japanese sentence into parts that the site can explain (issue #222): the cuts of the browser, corrected by the Words in all their Forms, the nouns and the small words.
import type { Rules, Word, WordsMap } from '@/engine'
import { stemFits, wordForms, type WordForm } from '@/engine/wordForms'
import type { Noun } from '@/lib/nouns'
import { COUNTERS, FIXED, HELPERS, NOT_NOUNS, NOT_WORDS, SHORT_KANA, type FixedWord } from './grammarWords'
import type { Splitter } from './splitter'

export interface WordUse {
  key: string
  word: Word
  forms: WordForm[]
  /** The word stands only after another Word: すぎる in 飲みすぎる. */
  helper?: true
}

export interface Token {
  text: string
  start: number
  end: number
  /** 'broken': a Word with an ending that makes no Form. 'unknown': the site has no such word. */
  kind: 'word' | 'noun' | 'fixed' | 'number' | 'broken' | 'unknown' | 'mark'
  uses: WordUse[]
  nouns: Noun[]
  fixed?: FixedWord
  /** A Word that is nearly always in kanji stands here in kana, so it can be another word. */
  unsure?: boolean
  /** The right Form of a broken one, when there is only one. */
  right?: string
}

export interface SplitData {
  words: WordsMap
  rules: Rules
  nouns: Map<string, Noun[]>
}

const HAN = /\p{sc=Han}/u
const KANA = /^[\p{sc=Hiragana}\p{sc=Katakana}ー]+$/u
const HIRAGANA = /^[\p{sc=Hiragana}ー]+$/u
const MARK = /^[^\p{L}\p{N}ー々%％]+$/u
/** Words that a sentence nearly always has in kana, by reading. Any other Word in short kana is more often a part of something else. */
const IN_KANA = new Set('する くる いく ある いる なる できる やる もらう くれる あげる くださる いただく しまう いい ほしい わかる いらっしゃる おっしゃる なさる みる おく いう かける うるさい おいしい きれいだ たくさんだ だめだ つく つける やめる すてきだ ひどい すごい うれしい かわいい うまい よい'.split(' '))
/** These Forms stand only before some words, so they are a last choice. */
const isStem = (kind: string) => kind.endsWith('stem')
/** A verb stem before these is a part of its own: 使い|方, 買い|に|行く. */
const AFTER_STEM = /^(?:方|かた|すぎ|過ぎ|やす|にく|づら|始め|出[さしすせそ]|だ[しすせそ]|合[いうわえっ]|なさい|はじめ|続け|つづけ|終わ|おわ|切[らりるれろっ]|き[らりるれろっ]|たが|、|に(?:[行来い]|出か))/

/** The part of a Word that all its Forms keep: 食べ, 勉強, 静か. */
function stemOf(text: string, group: string): string {
  if (group === 'suru' || group === 'aisuru' || group === 'zuru') return text.slice(0, -2)
  return text.slice(0, -1)
}
const ALWAYS = /^(?:kuru|aru|iru|ii|copula)$/

interface Entry {
  key: string
  word: Word
  inKana: boolean
  /** Null when the text can have the Word in any spelling: する, くる, いる. */
  stem: string | null
  kana: string
  /** The stem that a verb with a kanji has before a wrong ending. */
  verbStem: string | null
}
/** What a look at one sentence needs of every Word: once for all sentences, because the page reads one for each meaning that it can offer. */
const entries = new WeakMap<WordsMap, Entry[]>()
function entriesOf(words: WordsMap): Entry[] {
  const known = entries.get(words)
  if (known) return known
  const all = Object.entries(words).map(([key, word]): Entry => {
    const { dictionary, reading, group } = word
    const isVerb = (group === 'godan' || group === 'ichidan') && HAN.test(dictionary[0]) && dictionary.length > 1
    return { key, word, inKana: KANA.test(dictionary) || IN_KANA.has(reading), stem: ALWAYS.test(group) || dictionary === 'する' ? null : stemOf(dictionary, group), kana: stemOf(reading, group), verbStem: isVerb ? dictionary.slice(0, -1) : null }
  })
  entries.set(words, all)
  return all
}

/** Every Form that stands in the text, by spelling. */
export function formsIn(text: string, words: WordsMap, rules: Rules): Map<string, WordUse[]> {
  const found = new Map<string, WordUse[]>()
  const visit = (key: string, word: Word, all: WordsMap, helper?: true) => {
    if (NOT_WORDS.has(key) && !helper) return
    const { dictionary, reading, group } = word
    // 雨が降る is a Word of the site, but its parts explain more.
    if (/.[がを]\p{sc=Han}|^(?:こと|事|わけ|訳)[がはも]/u.test(dictionary)) return
    const inKana = KANA.test(dictionary) || IN_KANA.has(reading)
    if (!helper && !ALWAYS.test(group)) {
      const kana = stemOf(reading, group)
      const near = (dictionary === 'する' ? /[すしさせ]/.test(text) : text.includes(stemOf(dictionary, group))) || ((inKana || kana.length > 1) && text.includes(kana))
      if (!near) return
    }
    const here = new Map<string, WordForm[]>()
    for (const form of wordForms(key, all, rules)) {
      if (form.kind === 'ない stem') continue
      for (const spelling of new Set([form.kanji, form.kana])) {
        if (!text.includes(spelling)) continue
        // いる in kana is 居る, and にはいられない is は and いられない.
        if (!HAN.test(spelling) && (dictionary === '要る' || /^はい[られ]/.test(spelling))) continue
        // Without a kanji, a short text can be a part of something else.
        if (!HAN.test(spelling) && ((!inKana && (spelling.length < 3 || isStem(form.kind) || group === 'suru' || form.kind === 'bare form')) || (spelling.length < 2 && !helper))) continue
        here.set(spelling, [...(here.get(spelling) ?? []), form])
      }
    }
    for (const [spelling, forms] of here) found.set(spelling, [...(found.get(spelling) ?? []), { key, word, forms, helper }])
  }
  for (const { key, word, inKana, stem, kana } of entriesOf(words)) {
    if (word.unverified || (stem !== null && !text.includes(stem) && !((inKana || kana.length > 1) && text.includes(kana)))) continue
    visit(key, word, words)
  }
  for (const key in HELPERS) visit(key, HELPERS[key].word, HELPER_WORDS, true)
  return found
}
const HELPER_WORDS: WordsMap = Object.fromEntries(Object.entries(HELPERS).map(([key, { word }]) => [key, word]))

/** The spellings of a verb that is made of two and is no Word of the site, such as 書き留めて. The noun 書き留め and the two verbs prove it. The noun can mean something else (registered mail), so the meaning is that of the two verbs. */
function addCompounds(spellings: Map<string, WordUse[]>, nouns: Map<string, Noun[]>) {
  const stemUses = (text: string) => (spellings.get(text) ?? []).filter(({ helper, forms }) => !helper && forms.some(({ kind }) => kind === 'ます stem'))
  for (const [noun, [entry]] of nouns) {
    for (let cut = 1; cut < noun.length - 1; cut++) {
      if (!HAN.test(noun[cut])) continue
      const [opening] = stemUses(noun.slice(0, cut))
      if (!opening) continue
      for (const { key, word } of stemUses(noun.slice(cut))) {
        const stem = wordStem(spellings, noun.slice(cut), key)
        const reading = entry.readings.find((one) => stem && one.endsWith(stem))
        if (!stem || !reading) continue
        const first = { kanji: noun.slice(0, cut), kana: reading.slice(0, -stem.length) }
        const whole: Word = { ...word, dictionary: first.kanji + word.dictionary, reading: first.kana + word.reading, word: first.kanji + word.dictionary, meaning: `${opening.word.meaning} + ${word.meaning}`, level: undefined }
        for (const [spelling, uses] of [...spellings]) {
          const text = first.kanji + spelling
          const forms = uses.filter((use) => use.key === key && !use.helper).flatMap((use) => use.forms).filter(({ kind }) => !isStem(kind))
          if (!forms.length || !HAN.test(spelling) || spellings.has(text)) continue
          spellings.set(text, [{ key: whole.dictionary, word: whole, forms: forms.map((form) => ({ ...form, kanji: first.kanji + form.kanji, kana: first.kana + form.kana })) }])
        }
      }
    }
  }
}
const wordStem = (spellings: Map<string, WordUse[]>, text: string, key: string) => spellings.get(text)?.find((use) => use.key === key)?.forms.find(({ kind }) => kind === 'ます stem')?.kana

interface Edge extends Token {
  cost: number
}

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
/** The likely Word first: a low JLPT Level, and no second entry such as 開く(あく). */
export const rank = ({ key, word }: WordUse) => (LEVELS.includes(word.level ?? '') ? LEVELS.indexOf(word.level!) : 5) + (/[（(;～]/.test(key) ? 3 : 0)

/** 食べたら in 食べたらしい, みた in みたい and あるな in あるなら: a longer ending goes on. */
const goesOn = ({ kind, past, negative, kana }: WordForm, next: string) =>
  (kind === 'conditional' && /^しい|^しく/.test(next)) || (kind === '' && past && /^(?:い(?![るまたて])|り|ら(?!しい|しく))/.test(next)) || (kind === 'imperative' && negative && !/^(?:よ|[。！!]|$)/.test(next)) || (kind === 'に form' && next.startsWith('ん')) || (kana.endsWith('ないで') && next.startsWith('す'))

const NUMBER = /(?:[0-9０-９]+(?:[.．][0-9０-９]+)?|[一二三四五六七八九十百千万]+|何|数|半)/y
const COUNTER_TEXTS = Object.keys(COUNTERS).sort((a, b) => b.length - a.length)

/** The number at a place, with its counter: 三匹, 5年間. */
function numberAt(text: string, at: number): string | null {
  NUMBER.lastIndex = at
  const number = NUMBER.exec(text)?.[0]
  if (!number) return null
  const counter = COUNTER_TEXTS.find((c) => text.startsWith(c, at + number.length))
  // 一人 and 何時 are one word, but 十分 and 三日月 are not a number for sure: a longer noun wins later.
  if (counter) return number + counter
  return /^[0-9０-９]/.test(number) ? number : null
}

const VOWELS = ['わいうえお', 'かきくけこ', 'がぎぐげご', 'さしすせそ', 'たちつてと', 'なにぬねの', 'ばびぶべぼ', 'まみむめも', 'らりるれろ']
/** Endings that go after a stem, longest first: なければならない is wrong after 返し, ました after 書か. */
const AFTER_NAI = ['なければならない', 'なければなりません', 'なければいけない', 'なければいけません', 'なくてはいけない', 'なくてはならない', 'なくてもいい', 'なかった', 'なければ', 'なくて', 'ないで', 'ない']
const AFTER_MASU = ['ませんでした', 'ましょう', 'ました', 'ません', 'ます', 'たかった', 'たくない', 'たいです', 'たい', 'ながら']

/** A verb whose stem does not fit its ending: 返しなければならない for 返さなければならない. */
function brokenAt(text: string, at: number, { words }: SplitData, near: string[]): Array<{ text: string; use: WordUse; right: string }> {
  const out: Array<{ text: string; use: WordUse; right: string }> = []
  for (const key of near) {
    const word = words[key]
    const stem = word.dictionary.slice(0, -1)
    if (!text.startsWith(stem, at)) continue
    const rest = text.slice(at + stem.length)
    const add = (wrong: string, ending: string, right: string) => out.push({ text: stem + wrong + ending, use: { key, word, forms: [] }, right: stem + right + ending })
    if (word.group === 'godan') {
      const row = word.dictionary.endsWith('う') ? VOWELS[0] : VOWELS.find((v) => v[2] === word.dictionary.at(-1))
      if (!row) continue
      for (const [endings, own] of [[AFTER_NAI, 0], [AFTER_MASU, 1]] as const) {
        const ending = endings.find((e) => rest.startsWith(e, 1))
        const used = row.indexOf(rest[0])
        // 飲めない and 飲めます are the potential, and 飲もう has no ending like these.
        if (ending && used >= 0 && used !== own && used !== 3) add(rest[0], ending, row[own])
      }
    } else if (word.group === 'ichidan') {
      for (const [endings, extra] of [[AFTER_NAI, 'ら'], [AFTER_MASU, 'り']] as const) {
        const ending = rest[0] === extra || rest[0] === 'る' ? endings.find((e) => rest.startsWith(e, 1)) : undefined
        if (ending) add(rest[0], ending, '')
      }
    }
  }
  return out
}

/** The parts of the text, in order. Together they are the whole text. */
export function splitParts(text: string, data: SplitData, split: Splitter): Token[] {
  const own = split(text)
  const cuts = new Set([0])
  let at = 0
  for (const token of own) cuts.add((at += token.length))
  const spellings = formsIn(text, data.words, data.rules)
  addCompounds(spellings, data.nouns)
  const verbs = entriesOf(data.words).filter(({ verbStem }) => verbStem !== null && text.includes(verbStem)).map(({ key }) => key)
  const lengths = [...new Set([...spellings.keys(), ...data.nouns.keys(), ...Object.keys(FIXED).filter((word) => text.includes(word))].map((s) => s.length))].sort((a, b) => a - b)

  const edges: Edge[][] = Array.from({ length: text.length + 1 }, () => [])
  const add = (start: number, spelled: string, cost: number, kind: Token['kind'], more: Partial<Token> = {}) => {
    const end = start + spelled.length
    const agrees = cuts.has(start) && cuts.has(end)
    edges[end].push({ text: spelled, start, end, kind, uses: [], nouns: [], cost: cost - (agrees ? 0.1 : 0), ...more })
  }

  for (let start = 0; start < text.length; start++) {
    const isOwn = (spelled: string) => cuts.has(start) && cuts.has(start + spelled.length) && !Array.from({ length: spelled.length - 1 }, (_, i) => start + i + 1).some((cut) => cuts.has(cut))
    for (const length of lengths) {
      const spelled = text.slice(start, start + length)
      if (spelled.length < length) break
      const next = text.slice(start + length)
      const before = text.slice(0, start)
      const nouns = nounsOf(spelled, data.nouns)
      const uses = (spellings.get(spelled) ?? [])
        .map((use) => ({ ...use, forms: use.forms.filter((form) => fits(use, form, before, next)) }))
        .filter((use) => use.forms.length)
        .sort((a, b) => rank(a) - rank(b))
      const fixed = FIXED[spelled]
      if (fixed && fixedFits(spelled, before, next)) add(start, spelled, HIRAGANA.test(spelled) && spelled.length === 1 && /^$|[、。]$/.test(before) ? 2.5 : 1, 'fixed', { fixed, uses, nouns })
      if (uses.length) {
        const inKana = !HAN.test(spelled)
        const known = uses.filter((use) => !inKana || use.helper || KANA.test(use.word.dictionary) || IN_KANA.has(use.word.reading))
        const best = known.length ? known : uses
        const onlyStem = best.every((use) => use.forms.every((form) => isStem(form.kind)))
        // The noun 泳ぎ, not the stem of 泳ぐ, when nothing after it needs the stem.
        const isOneOf = (kind: string) => best.every((use) => use.forms.every((form) => form.kind === kind))
        const asNoun = nouns.length && ((onlyStem && !AFTER_STEM.test(next)) || (isOneOf('く form') && /^(?:に|まで|から|の|は|が|を|で)/.test(next)))
        // 彼女は|やめた, not 早めた in kana, and よう|に|なった, not 担った.
        const takesParticle = !known.length && ((/^[はがをにでとも]/.test(spelled) && /[\p{sc=Han}\p{sc=Katakana}ー]$/u.test(before)) || /^にな/.test(spelled))
        add(start, spelled, (known.length ? 1 : isOwn(spelled) ? 1.45 : 1.7) + (takesParticle ? 0.6 : 0) + (onlyStem && !asNoun ? 0.2 : 0), asNoun ? 'noun' : 'word', { uses: best, nouns, unsure: !known.length })
      } else if (nouns.length) {
        // One kanji beside another is more often a part of a longer word.
        const alone = spelled.length === 1 && HAN.test(spelled) && (HAN.test(before.at(-1) ?? '') || HAN.test(next[0] ?? ''))
        const kana = HIRAGANA.test(spelled)
        add(start, spelled, alone ? 1.3 : !kana ? 1 : SHORT_KANA.has(spelled) ? 1.05 : isOwn(spelled) ? 1.1 : 1.35, 'noun', { nouns })
      }
    }
    const number = numberAt(text, start)
    if (number && !/[0-9０-９]/.test(text[start - 1] ?? '')) add(start, number, 1, 'number', { nouns: data.nouns.get(number) ?? [] })
    for (const { text: spelled, use, right } of brokenAt(text, start, data, verbs)) {
      const all = brokenAt(text, start, data, verbs).filter((one) => one.text === spelled)
      add(start, spelled, 2.2, 'broken', { uses: [use], right: new Set(all.map((one) => one.right)).size === 1 ? right : undefined })
    }
    // A run of letters that no word covers. Kanji stay together, so that no part of an unknown word gets the meaning of another word.
    const run = /^(?:\p{sc=Han}+|[\p{sc=Katakana}ー]+|[\p{sc=Latin}\p{N}]+)/u.exec(text.slice(start))?.[0]
    if (run && !new RegExp(`${HAN.test(run) ? '\\p{sc=Han}' : '[\\p{sc=Katakana}ー\\p{sc=Latin}]'}$`, 'u').test(text.slice(0, start))) add(start, run, 2 + run.length * 0.3, 'unknown')
    const char = text.slice(start, start + ((text.codePointAt(start) ?? 0) > 0xffff ? 2 : 1))
    if (MARK.test(char)) add(start, char, 0.1, 'mark')
    else add(start, char, 4, 'unknown')
  }
  let place = 0
  for (const token of own) {
    if (!MARK.test(token)) add(place, token, (HIRAGANA.test(token) && token.length === 1 ? 3 : HIRAGANA.test(token) ? 2.7 : 2.1) + Math.max(0, token.length - 4) * 0.8, 'unknown')
    place += token.length
  }

  const best: Array<{ cost: number; edge?: Edge }> = [{ cost: 0 }]
  for (let end = 1; end <= text.length; end++) {
    for (const edge of edges[end]) {
      const before = best[edge.start]
      if (!before) continue
      const cost = before.cost + edge.cost + joinCost(before.edge, edge)
      if (!best[end] || cost < best[end].cost) best[end] = { cost, edge }
    }
  }
  const tokens: Token[] = []
  for (let end = text.length; end > 0; end = best[end].edge!.start) tokens.unshift(best[end].edge!)
  return joinSuru(joinUnknown(tokens)).map(({ text: spelled, start, end, kind, uses, nouns, fixed, unsure, right }) => ({ text: spelled, start, end, kind, uses, nouns, fixed, unsure, right }))
}

/** Pairs that do not stand side by side. */
function joinCost(before: Edge | undefined, edge: Edge): number {
  if (!before) return 0
  // が and を after を, or を after a verb: a cut is wrong somewhere.
  if (edge.kind === 'fixed' && /^[がを]$/.test(edge.text) && before.kind === 'fixed' && /^[がをはも]$/.test(before.text)) return 2
  // し of ムズムズしだした is no part of its own for the site.
  if (edge.uses.some((use) => use.helper) && before.text !== 'し' && !before.uses.some((use) => use.forms.some((form) => isStem(form.kind) || form.kind === 'bare form')) && edge.uses.every((use) => use.helper && !/^(?:らしい|だ)$/.test(use.word.dictionary))) return 2
  // 綺麗だし is だ and し: だす goes after the ます stem of a verb.
  if (/^(?:だす|出す|合う|始める|続ける|終わる|たがる)$/.test(edge.uses[0]?.word.dictionary ?? '') && edge.uses.every((use) => use.helper) && before.uses[0]?.forms.every((form) => form.kind === 'bare form')) return 2
  // ない after a noun without a Particle: 返し|ない.
  if (before.kind === 'noun' && edge.kind === 'word' && /^な[いかけくさ]/.test(edge.text) && HIRAGANA.test(before.text.at(-1)!)) return 1
  return 0
}

function fits(use: WordUse, form: WordForm, before: string, next: string): boolean {
  if (goesOn(form, next)) return false
  if (use.word.group === 'copula') return !/^(?:で|な|に|なら)$/.test(form.kanji) && before !== '' && form.kind !== 'bare form'
  // 雨だそうだ is だ and そうだ: だ cannot stand after a volitional.
  if (form.kind === 'volitional' && form.kana.endsWith('だそう') && /^(?:だ|です)/.test(next)) return false
  if (use.helper) return HAN.test(before.at(-1) ?? '') || /[\p{sc=Hiragana}\p{sc=Katakana}]$/u.test(before)
  // The last kana of the stem belongs to the ending: 食べ in 食べる.
  if (isStem(form.kind)) return (stemFits(form.kind, next) && next !== '') || /^[、,]/.test(next) || (form.kind === 'ます stem' && AFTER_STEM.test(next))
  // な and に belong to the Word only when something follows.
  if (form.kind === 'な form') return /^[^。、！？!?]/.test(next)
  // 転校したそう is hearsay. 食べたそう of 食べたい needs に or な after it.
  if (form.aux === 'desire' && form.kind === 'sou' && /たそう$/.test(form.kana) && !/^[になだ]/.test(next)) return false
  // 変えよい is a mistake for 変えよう, not 変え and よい.
  if (use.word.reading === 'よい' && form.kana.startsWith('よ') && !/(?:^|[もがはでばくて、。])$/.test(before)) return false
  // す and し alone are no word, and して in そして is not する.
  if (use.word.dictionary === 'する' && /(?:そ|ど)$/.test(before)) return false
  return true
}

function fixedFits(spelled: string, before: string, next: string): boolean {
  // A noun must follow, and nothing may stand before it that makes another word.
  if (spelled === '頃') return !before.endsWith('の') && /[0-9０-９時日月年]$/.test(before)
  if (spelled === 'な') return /(?:よう|みたい|そう)$/.test(before) || (before !== '' && /^(?:$|[。！？!?]|の[？?。]|ん(?:で|だ))/.test(next))
  // 行こうとして is とする after the volitional.
  if (/^とし(?:て|たら)$|^とすれば$/.test(spelled) && /[おこそとのほもよろごぞどぼぽ]う$/.test(before)) return false
  if (spelled === 'お' || spelled === 'ご') return /^\p{sc=Han}/u.test(next)
  if (spelled === 'わ') return before !== '' && /^(?:$|[。！!よね])/.test(next)
  if (spelled === 'なさい') return /[いきぎしちにびみりえけげせてねべめれ]$/.test(before)
  if (spelled === 'っぽい') return before !== ''
  if (spelled === 'さ') return before !== '' && /^[、。]/.test(next)
  if (spelled === 'し') return /[いだるすつくうむぬぶぐた]$/.test(before) && /^(?:$|[、。])/.test(next)
  if (spelled === 'つつ' || spelled === 'がち' || spelled === 'ながら' || spelled === 'くせに' || spelled === 'とおり' || spelled === 'っけ') return before !== ''
  if (spelled === 'す') return next.startsWith('べき')
  if (spelled === 'ある') return /^\p{sc=Han}/u.test(next) && /^$|[、。]$/.test(before)
  if (spelled === 'でも') return /^$|[、。]$/.test(before) || QUESTION_BEFORE.test(before) || (/[\p{sc=Han}\p{sc=Katakana}ー]$/u.test(before) && !next.startsWith('い'))
  if (/^(?:だから|しかし|そして|では)$/.test(spelled)) return /^$|[、。]$/.test(before)
  if (/^(?:さん|ちゃん|くん|たち|達)$/.test(spelled)) return /[\p{sc=Han}\p{sc=Katakana}ー]$/u.test(before)
  if (spelled === 'さえ' || spelled === 'かな') return before !== ''
  if (spelled === 'でしょう' || spelled === 'だろう') return before !== ''
  if (spelled === 'なら') return before !== '' && !/^(?:な|ば|ず)/.test(next)
  if (spelled === 'なんて' || spelled === 'って') return before !== ''
  return true
}
const QUESTION_BEFORE = /(?:何|誰|いつ|どこ|だれ|なん|どれ|どちら)$/

function nounsOf(spelled: string, nouns: Map<string, Noun[]>): Noun[] {
  if (NOT_NOUNS.has(spelled) || (HIRAGANA.test(spelled) && spelled.length < 3 && !SHORT_KANA.has(spelled))) return []
  return nouns.get(spelled) ?? []
}

/** A noun with する is one verb, also when it is no Word of the site: 称賛された. */
function joinSuru(tokens: Token[]): Token[] {
  const out: Token[] = []
  for (const token of tokens) {
    const last = out.at(-1)
    const suru = token.uses.find(({ word }) => word.dictionary === 'する')
    if (suru && last?.kind === 'noun' && last.text.length > 1 && (!/\p{sc=Hiragana}$/u.test(last.text) || /\p{sc=Han}.*\p{sc=Han}/u.test(last.text))) {
      const noun = last.text
      const kana = last.nouns[0].readings[0]
      const word: Word = { ...suru.word, dictionary: `${noun}する`, reading: `${kana}する`, word: noun, meaning: `${last.nouns[0].meanings[0]} (as a verb)`, level: undefined }
      const forms = suru.forms.map((form) => ({ ...form, kanji: noun + form.kanji, kana: kana + form.kana }))
      out[out.length - 1] = { ...last, text: noun + token.text, end: token.end, kind: 'word', uses: [{ key: noun, word, forms }] }
    } else out.push(token)
  }
  return out
}

/** Unknown letters side by side are one unknown part: 沈|く. */
function joinUnknown(tokens: Token[]): Token[] {
  const out: Token[] = []
  for (const token of tokens) {
    const last = out.at(-1)
    if (last?.kind === 'unknown' && token.kind === 'unknown') {
      last.text += token.text
      last.end = token.end
    } else if (last && token.kind === 'unknown' && /^\p{sc=Hiragana}/u.test(token.text) && isBrokenOff(last)) {
      // 変|えよい and 飲め|なし are each one wrong Form, so the first half must not read as a word.
      out[out.length - 1] = { ...token, text: last.text + token.text, start: last.start }
    } else if (last && isCompound(last, token)) {
      // 取り|やめた is one verb that the site does not have.
      out[out.length - 1] = { ...token, kind: 'unknown', uses: [], nouns: [], text: last.text + token.text, start: last.start }
    } else out.push({ ...token })
  }
  return out
}

/** The stem of a verb straight before another verb. お手伝いできる is not one: the noun takes する. */
const isCompound = (last: Token, token: Token) =>
  token.kind === 'word' &&
  (last.kind === 'noun' ? last.text !== '少し' && /^\p{sc=Han}[きぎしちにびみり]$/u.test(last.text) : /\p{sc=Han}\p{sc=Hiragana}+$/u.test(last.text) && last.uses.length > 0 && last.uses.every(({ forms }) => forms.some((form) => form.kind === 'ます stem') && forms.every((form) => isStem(form.kind)))) &&
  token.uses.every(({ word, helper }) => !helper && ['godan', 'ichidan'].includes(word.group) && !/^(?:できる|いただく|くださる|なさる|いたす|もらう)$/.test(word.reading))

/** A part that cannot stand before unknown kana: one kanji alone, or a stem or a command. */
const isBrokenOff = ({ kind, text, uses }: Token) =>
  (['noun', 'word'].includes(kind) && /^\p{sc=Han}$/u.test(text)) || (kind === 'word' && uses.every(({ forms }) => forms.every((form) => ['imperative', 'ます stem', 'ない stem', 'い-adjective stem'].includes(form.kind))))
