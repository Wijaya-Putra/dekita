// Every Form of a Word with its parts, and the Words of a Japanese text: what Say It needs to name the Form that a learner used (issue #214).
import { calculateAllConjugations, calculateAllReadingConjugations, getVerbForms } from './conjugate'
import { toHiragana } from './furigana'
import type { Rules, Word, WordsMap } from './types'

/** One Form of a Word as its parts: "polite passive past" is the passive, plain, polite and past. */
export interface WordForm {
  /** The verb that the Word turns into: passive, potential, causative, causative passive, desire or progressive. '' for the Word itself. */
  aux: string
  /** What the Form does: '' for the dictionary form with its past and negative, or te-form, conditional, ます stem and so on. */
  kind: string
  polite: boolean
  negative: boolean
  past: boolean
  kanji: string
  kana: string
}

export interface FoundWord {
  key: string
  word: Word
  /** The place in the text. */
  start: number
  end: number
  /** The Forms that have this spelling: 見られる is the potential and the passive. */
  forms: WordForm[]
}

const AUXES = ['causative passive', 'causative', 'passive', 'potential', 'progressive', 'desire']

/** The rule key "polite passive past negative" as its parts. */
function partsOf(form: string) {
  const words = form === 'dictionary' ? [] : form.split(' ')
  const core = words.filter((w) => !['polite', 'negative', 'past'].includes(w)).join(' ')
  const aux = AUXES.find((a) => core === a || core.startsWith(`${a} `)) ?? ''
  return { aux, kind: core.slice(aux.length).trim(), polite: words.includes('polite'), negative: words.includes('negative'), past: words.includes('past') }
}

/** The name of a Form as the site writes it: "polite passive past", "te-form". */
export function formName({ aux, kind, polite, negative, past }: Omit<WordForm, 'kanji' | 'kana'>): string {
  const name = [polite && 'polite', aux, kind, past && 'past', negative && 'negative'].filter(Boolean).join(' ')
  if (!name || name === 'polite') return name ? 'polite form' : 'dictionary form'
  return name
}

/** A Word that a Form makes, and its Verb Group: 盗まれる is an ichidan verb, 飲みたい an い-adjective. */
const AUX_GROUPS: Record<string, string> = { passive: 'ichidan', potential: 'ichidan', causative: 'ichidan', 'causative passive': 'ichidan', progressive: 'iru', desire: 'i-adjective' }
/** The Forms that such a Word has too. No passive of a passive. */
const AGAIN = ['negative', 'polite', 'polite negative', 'past', 'past negative', 'polite past', 'polite past negative', 'te-form', 'te-form negative', 'conditional', 'conditional negative', 'provisional', 'provisional negative', 'tari', 'tari negative', 'zu', 'nagara', 'volitional', 'polite volitional', 'imperative', 'sou', 'polite sou'] // prettier-ignore

const ADJECTIVES = ['i-adjective', 'ii']

function conjugated(key: string, group: string, kanji: string, kana: string, rules: Rules, base?: Word) {
  const words = { [key]: { ...base, group, dictionary: kanji, reading: kana, notes: [], tags: [], sentences: ['', ''], meaning: '', word: key } as Word }
  const { kanji: k, hiragana } = getVerbForms(calculateAllConjugations(words, rules)[key], calculateAllReadingConjugations(words, rules)[key])
  return Object.keys(k).flatMap((form) => k[form].map((text, i) => ({ form, kanji: text, kana: hiragana[form]?.[i] ?? text })))
}

function allForms(key: string, word: Word, rules: Rules): WordForm[] {
  const own = conjugated(key, word.group, word.dictionary, word.reading || word.dictionary, rules, word)
  const forms: WordForm[] = own.map(({ form, kanji, kana }) => ({ ...partsOf(form), kanji, kana }))
  const add = (parts: Partial<WordForm>, kanji: string, kana: string) => {
    if (kanji && !forms.some((f) => f.kanji === kanji && f.kana === kana && f.aux === (parts.aux ?? '') && f.kind === (parts.kind ?? ''))) forms.push({ aux: '', kind: '', polite: false, negative: false, past: false, ...parts, kanji, kana })
  }
  const cut = (form: WordForm, end: string): [string, string] => [form.kanji.slice(0, -end.length), form.kana.slice(0, -end.length)]
  for (const form of [...forms]) {
    const { aux, kind, polite, negative, past, kanji, kana } = form
    if (aux && !kind && !polite && !negative && !past) {
      // いる has whole Forms as its rules, so it conjugates alone.
      const lead = aux === 'progressive' ? 2 : 0
      const [start, startKana] = [kanji.slice(0, -lead || undefined), kana.slice(0, -lead || undefined)]
      const own = lead ? conjugated('いる', 'iru', 'いる', 'いる', rules) : conjugated(kanji, AUX_GROUPS[aux], kanji, kana, rules)
      for (const f of own) if (AGAIN.includes(f.form)) add({ ...partsOf(f.form), aux }, lead ? start + f.kanji : f.kanji, lead ? startKana + f.kana : f.kana)
    }
  }
  for (const form of [...forms]) {
    const { aux, kind, polite, negative, past, kanji, kana } = form
    if (polite && !kind && !negative && !past && kanji.endsWith('ます')) add({ aux, kind: 'ます stem' }, ...cut(form, 'ます'))
    if (polite && !kind && !negative && past && kanji.endsWith('ました')) {
      add({ aux, kind: 'conditional', polite }, kanji + 'ら', kana + 'ら')
      add({ aux, kind: 'te-form', polite }, kanji.slice(0, -1) + 'て', kana.slice(0, -1) + 'て')
    }
    if (!polite && !kind && negative && !past && kanji.endsWith('ない')) {
      if (aux || !word.group.includes('adjective')) add({ aux, kind: 'ない stem' }, ...cut(form, 'ない'))
      // 使わなくちゃ and 使わなきゃ, short for なくては and なければ.
      add({ aux, kind: 'provisional', negative }, cut(form, 'い')[0] + 'きゃ', cut(form, 'い')[1] + 'きゃ')
    }
    // 食べてる, short for 食べている.
    if (aux === 'progressive' && /[てで]い/.test(kanji)) add(form, kanji.replace(/([てで])い(?!.*[てで]い)/, '$1'), kana.replace(/([てで])い(?!.*[てで]い)/, '$1'))
  }
  if (ADJECTIVES.includes(word.group)) {
    const negative = forms.find((f) => f.negative && !f.polite && !f.kind && !f.past)
    if (negative) {
      add({ kind: 'く form' }, ...cut(negative, 'ない'))
      add({ kind: 'い-adjective stem' }, ...cut(negative, 'くない'))
    }
  }
  if (word.group === 'na-adjective' || word.group === 'copula') {
    const stem = forms[0].kanji.replace(/だ$/, '')
    const kana = forms[0].kana.replace(/だ$/, '')
    add({ kind: 'bare form' }, stem, kana)
    add({ kind: 'な form' }, stem + 'な', kana + 'な')
    add({ kind: 'に form' }, stem + 'に', kana + 'に')
  }
  return forms.filter((f) => f.kanji && f.kana)
}

const cache = new WeakMap<WordsMap, Map<string, WordForm[]>>()
/** Every Form of a Word, also those that no question asks for, such as the past of the potential and the ます stem. */
export function wordForms(key: string, words: WordsMap, rules: Rules): WordForm[] {
  const known = cache.get(words) ?? cache.set(words, new Map()).get(words)!
  return known.get(key) ?? known.set(key, allForms(key, words[key], rules)).get(key)!
}

/** Words that are nearly always written in kana. Any other Word in kana can be a part of another word: the だけ of 週末だけ is also 抱け. */
const IN_KANA = new Set(['する', 'くる', 'いく', 'ある', 'いる', 'なる', 'できる', 'やる', 'もらう', 'くれる', 'あげる', 'くださる', 'いただく', 'しまう', 'いい', 'ほしい', 'わかる', 'おっしゃる', 'いらっしゃる', 'なさる', 'かかる', 'やめる', 'つける', 'みる', 'いう', 'おもう'])
const NOT_A_WORD = /^(?:だけ|よう|そう|ような|ように|そうに|しか|なく|くらい|ぐらい|こと|もの|ところ|まで|から|ので|のに|って|とか|ばかり|ほど|など|だから|だか|だが|でも|あまり|かも|はず|ため|まま|つもり|とき|たび|うち|みたい|らしい|ついで|はかない|あるけ)$|^すみま/
/** What can follow a stem. Without it the stem is a part of a noun: 言い in 言い訳. */
const AFTER_STEM: Record<string, RegExp> = {
  'ます stem': /^(?:すぎ|過ぎ|やす|にく|難|づら|辛|がた|方|かた|始|はじめ|終|おわ|続|つづ|合|直|なお|切|きれ|出|だし|だす|だそ|だせ|だし|かけ|掛け|に[い行来く]|にま|なさい|なさ|っぱなし|っ放し|っぽ|がち|気味|ぎみ|つつ|次第|しだい|得|うる|え[るなま]|かね|よう|っこ|が(?:た|て|り)|抜|ぬ[くいか]|そう|ま[すし]|たい|たが|ても?$)/,
  'ない stem': /^(?:な[いくけかきさ]|ず|ざる|ぬ|んば|んが|[らさ]?[れせ](?!い))/,
  'い-adjective stem': /^(?:すぎ|過ぎ|さ|そう|げ|が[らりるっれ]|み|くな|くて|くは|くも)/,
}
/** Forms that hold a whole Grammar Pattern: 食べてはいけない is the te-form of 食べる and はいけない. */
export const WITH_PATTERN = ['obligation', 'prohibition']
/** False for a stem with something after it that no stem takes. */
export const stemFits = (kind: string, next: string) => AFTER_STEM[kind]?.test(next) ?? true
/** What stands in front of a Word in kana. Anything else makes it a part of another word: います in ございます, and ない in しれない. */
const BEFORE: Record<string, RegExp> = {
  する: /(?:^|[はがをもにとりへのや]|^[おご御]\p{sc=Han}|\p{sc=Han}{2}|\p{sc=Katakana}ー?|[^ま]で)$/u,
  ある: /(?:^|[はがをもにの]|[でか]|しか)$/,
  なる: /(?:^|[にくともば]|から)$/,
  いう: /(?:^|[とて])$/,
  くる: /(?:^|[はがをもにとてへ])$/,
  なさる: /(?:^|[をは])$/,
}
const startsInKana = (reading: string, before: string, spelling: string) => (BEFORE[reading] ?? /(?:^|[はがをもにとてでへ])$/).test(before) && !(/で$/.test(before) && /^し[たょ]/.test(spelling))
/** The 楽 of 音楽 and the 変 of 変異. */
const isPartOfNoun = (forms: WordForm[], before = '', next: string) => forms.every((f) => f.kind === 'bare form') && (/\p{sc=Han}/u.test(before) || /^\p{sc=Han}/u.test(next))
/** したら in したらしい, みた in みたい, ないで in ないです, いく in いくつ, and あるな in あるなら. */
const goesOn = ({ kind, past, negative, kana }: WordForm, next: string) =>
  (kana.endsWith('いく') && next.startsWith('つ')) ||
  (kana.endsWith('ないで') && next.startsWith('す')) ||
  (kind === 'conditional' && next.startsWith('しい')) || (kind === '' && past && next.startsWith('い')) || (kind === 'imperative' && negative && !/^(?:よ|$)/.test(next))
const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
const levelOf = (word: Word) => (LEVELS.indexOf(word.level ?? '') + 6) % 6

/** Keys such as 開く(あく) and ～だす are a second entry for a Word. */
const isSecond = (key: string) => /[（(～;]/.test(key)

/**
 * The Words of a text, from its start, each as the longest Form that fits. kanaAt gives the reading of a part, or null when the part cuts a reading.
 */
export function findWords(text: string, words: WordsMap, rules: Rules, kanaAt: (start: number, end: number) => string | null): FoundWord[] {
  const kana = toHiragana(text)
  const near = Object.keys(words).filter((key) => {
    const { dictionary, reading, group, unverified } = words[key]
    if (unverified) return false
    if (dictionary === 'する') return /[すしさせ]/.test(kana)
    if (group === 'aru') return /[あな]/.test(kana)
    if (group === 'ii') return /[いよ]/.test(kana)
    if (group === 'kuru') return /[来くきこ]/.test(kana)
    if (/\p{sc=Han}/u.test(dictionary[0]) && text.includes(dictionary[0])) return true
    // In kana: a Word such as みる has one kana that every Form keeps, and a longer one two.
    return IN_KANA.has(reading) ? kana.includes(reading[0]) : kana.startsWith(reading.slice(0, Math.max(1, Math.min(2, reading.length - 1))))
  })
  const hits: FoundWord[] = []
  for (const key of near) {
    const byText = new Map<string, WordForm[]>()
    for (const form of wordForms(key, words, rules).filter((f) => !WITH_PATTERN.includes(f.kind))) for (const spelling of new Set([form.kanji, form.kana])) byText.set(spelling, [...(byText.get(spelling) ?? []), form])
    for (const [spelling, forms] of byText) {
      const inKana = !/\p{sc=Han}/u.test(spelling)
      if (inKana && (NOT_A_WORD.test(spelling) || spelling.length < 2)) continue
      for (let at = text.indexOf(spelling); at >= 0; at = text.indexOf(spelling, at + 1)) {
        const reading = kanaAt(at, at + spelling.length)
        const next = text.slice(at + spelling.length)
        if (inKana ? !startsInKana(words[key].reading, text.slice(0, at), spelling) : isPartOfNoun(forms, text[at - 1], next)) continue
        const fits = forms.filter((f) => (reading === null || toHiragana(f.kana) === reading) && stemFits(f.kind, next) && !goesOn(f, next))
        if (!fits.length) continue
        if (inKana && !IN_KANA.has(words[key].reading) && (at > 0 || spelling.length < 3)) continue
        hits.push({ key, word: words[key], start: at, end: at + spelling.length, forms: fits })
      }
    }
  }
  const rank = (hit: FoundWord) => Number(hit.forms.every((f) => f.aux)) * 5 + Number(isSecond(hit.key)) * 100 + levelOf(hit.word) * 10 + Number(/\p{sc=Han}/u.test(hit.word.dictionary) && !/\p{sc=Han}/u.test(text.slice(hit.start, hit.end)))
  hits.sort((a, b) => a.start - b.start || b.end - a.end || rank(a) - rank(b))
  const found: FoundWord[] = []
  for (const hit of hits) if (hit.start >= (found.at(-1)?.end ?? 0)) found.push(hit)
  return found
}
