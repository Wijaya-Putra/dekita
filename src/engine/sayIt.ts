import { isJapanese, rubyParts, toHiragana, type RubyPart } from './furigana'
import type { JlptLevel } from './jlpt'
import { sentenceToKana } from './romaji'

export type SayItStyle = 'polite' | 'casual'

/**
 * A Say It question of data/say-it/ (issue #213). Its Japanese has the readings and the Target Pattern in one text:
 * この自転車(じてんしゃ)は(わ)【使(つか)ってもいい】ですか。 は(わ) and へ(え) are the Particles that romaji can spell as they sound.
 */
export interface SayItRecord {
  /** The Tatoeba ID of the real sentence. A sentence that AI wrote has none (issue #227). */
  tatoeba?: number
  /** Only for a sentence that AI wrote, for a pattern with too few real ones. It passed the AI check of ADR 0006. */
  source?: 'ai'
  /** The ID of a sentence that AI wrote: ai-1a2b3c4d. */
  id?: string
  /** The slug of the Target Pattern. */
  pattern: string
  style: SayItStyle
  en: string
  ja: string
  /** Every other known translation of the same English. */
  others: string[]
  /** The main words with the meaning that each has in this sentence: ["自転車(じてんしゃ)", "bike"]. A session saved before issue #215 has none. */
  words?: Array<[word: string, meaning: string]>
}

/** Another way to say the Target Pattern in the sentence of a question (issue #218). */
export interface SayItWay {
  /** The slug of the Grammar Pattern, or null for an expression that is none, such as 〜てもらえませんか. */
  pattern: string | null
  /** 〜ないといけない. */
  name: string
  /** The whole sentence with it, in the notation of the question. */
  ja: string
}

/** The Tatoeba ID, or the ID of a sentence that AI wrote. */
export const sayItId = ({ tatoeba, id }: Pick<SayItRecord, 'tatoeba' | 'id'>): string => String(tatoeba ?? id)

/** What these Example Sentences are called: one that AI wrote is not a real one (issue #227). */
export const sentenceName = (sources: Array<'ai' | undefined>) => (sources.includes('ai') ? 'example sentence' : 'real sentence')

export interface SayItQuestion extends SayItRecord {
  level: JlptLevel
  /** The Target Pattern as the site writes it, such as 〜てもいい, and its meaning. */
  patternName: string
  patternMeaning: string
  /** The Interchangeable Patterns of the sentence, and the name of the Target Pattern as the sentence has it. */
  same?: { name: string; ways: SayItWay[] }
  /** The Target Pattern among 3 patterns that are not correct for the sentence (issue #216). A session saved before has none. */
  hint?: SayItPattern[]
}

export interface SayItPattern {
  slug: string
  name: string
  meaning: string
}

export interface SayItOptions {
  /** The JLPT Levels that the learner turned off. */
  off: JlptLevel[]
  /** How each question starts. The learner can show and hide the main words on any question. */
  words: 'hidden' | 'shown'
}

export const DEFAULT_SAY_IT_OPTIONS: SayItOptions = { off: [], words: 'hidden' }

/** The content file of one JLPT Level. */
export interface SayItFile {
  patterns: Record<string, { pattern: string; meaning: string }>
  questions: SayItRecord[]
}

/** The hints of one JLPT Level: for each Target Pattern, the slugs of the 4 patterns by the ID of the sentence, in the order of the screen. */
export interface SayItHintsFile {
  patterns: SayItFile['patterns']
  hints: Record<string, Record<string, string[]>>
}

export const sayItQuestions = ({ patterns, questions }: SayItFile, level: JlptLevel, hintsFile?: SayItHintsFile): SayItQuestion[] =>
  questions.map((q) => ({
    ...q,
    level,
    patternName: patterns[q.pattern].pattern,
    patternMeaning: patterns[q.pattern].meaning,
    hint: hintsFile?.hints[q.pattern]?.[sayItId(q)]?.map((slug) => ({ slug, name: hintsFile.patterns[slug].pattern, meaning: hintsFile.patterns[slug].meaning })),
  }))

/** The Interchangeable Patterns of one JLPT Level (issue #218): for each Target Pattern and sentence ID, the way that the sentence has, then the other ways with their sentences. */
export interface SayItWaysFile {
  ways: Array<[pattern: string | null, name: string]>
  questions: Record<string, Record<string, [from: number, ...others: Array<[way: number, ja: string]>]>>
}

export const withWays = (questions: SayItQuestion[], { ways, questions: known }: SayItWaysFile): SayItQuestion[] =>
  questions.map((q) => {
    const [from, ...others] = known[q.pattern]?.[sayItId(q)] ?? []
    if (from === undefined) return q
    return { ...q, same: { name: ways[from][1], ways: others.map(([way, ja]) => ({ pattern: ways[way][0], name: ways[way][1], ja })) } }
  })

/** Random questions, each of another Grammar Pattern while there are enough of them: a common pattern must not fill the session. */
export function pickSayItQuestions(shuffled: SayItQuestion[], count: number): SayItQuestion[] {
  const turns = new Map<string, number>()
  // One question for each English sentence: a sentence can be there for two patterns.
  return [...new Map(shuffled.map((question) => [question.en, question])).values()]
    .map((question) => {
      const turn = turns.get(question.pattern) ?? 0
      turns.set(question.pattern, turn + 1)
      return { question, turn }
    })
    .sort((a, b) => a.turn - b.turn)
    .slice(0, count)
    .map(({ question }) => question)
}

export const PARTICLE = /([はへ])\([わえ]\)/g

/** The sentence for the screen: its parts with furigana, and which of them show the Target Pattern. */
export const sayItParts = (ja: string): Array<{ target: boolean; parts: RubyPart[] }> =>
  ja
    .replace(PARTICLE, '$1')
    .split(/[【】]/)
    .map((text, i) => ({ target: i % 2 === 1, parts: rubyParts(text) }))
    .filter(({ parts }) => parts.length > 0)

/** The sentence without readings and marks. */
export const sayItText = (ja: string) => sayItParts(ja).flatMap(({ parts }) => parts.map((part) => part.text)).join('')

// ---- The check of a reply ----

// The Particles は and へ, while a sentence turns into a RegExp.
const WA = '\u{e000}'
const HE = '\u{e001}'

const VOWEL_ROWS = ['あかさたなはまやらわがざだばぱぁゃ', 'いきしちにひみりぎじびぴぃ', 'うくすつぬふむゆるぐずぶぷぅゅゔ', 'えけせてねへめれげぜでべぺぇ', 'おこそとのほもよろごぞどぼぽぉょ']
const vowelOf = (kana: string) => 'あいうえお'[VOWEL_ROWS.findIndex((row) => row.includes(kana))]

/**
 * A text without the differences that never matter: romaji, width, katakana, spaces and punctuation. を and お, づ and ず, ぢ and じ are
 * one, because romaji writes them the same.
 */
export function plain(text: string): string {
  return toHiragana(sentenceToKana(text.normalize('NFKC').toLowerCase()))
    .replace(/(.)ー+/gu, (all, kana) => kana + (vowelOf(kana) ?? '').repeat(all.length - 1))
    .replace(/[\s\p{P}\p{S}]/gu, '')
    .replace(/を/g, 'お')
    .replace(/づ/g, 'ず')
    .replace(/ぢ/g, 'じ')
}

/** Words that a sentence has in kana and a keyboard often gives in kanji. */
const IN_KANJI: Record<string, string[]> = {
  ください: ['下さい'], でき: ['出来'], こと: ['事'], もの: ['物', '者'], とき: ['時'], ため: ['為'], いい: ['良い', 'よい'], よく: ['良く'], よかっ: ['良かっ'], ほし: ['欲し'], ほう: ['方'], ない: ['無い'], ある: ['有る'],
  いる: ['居る', '要る'], ごろ: ['頃'], たち: ['達'], あなた: ['貴方'], わたし: ['私'], ぼく: ['僕'], なぜ: ['何故'], たくさん: ['沢山'], すご: ['凄'], きれい: ['綺麗'], かわい: ['可愛'], おいし: ['美味し'], うれし: ['嬉し'], いろいろ: ['色々'],
  ちょうど: ['丁度'], また: ['又'], まだ: ['未だ'], すべて: ['全て'], すぐ: ['直ぐ'], ここ: ['此処'], どこ: ['何処'], いつ: ['何時'], だれ: ['誰'], みんな: ['皆'], みな: ['皆'], とても: ['迚も'], やめ: ['止め', '辞め'], わか: ['分か'], もう: ['既'], うち: ['家', '内'],
  しまっ: ['仕舞っ'], いただ: ['頂'], いっしょ: ['一緒'], ところ: ['所'], まま: ['儘'], くらい: ['位'], ほど: ['程'], いま: ['今'], いく: ['行く'], いっ: ['行っ', '言っ'], くる: ['来る'], みる: ['見る'], いう: ['言う'], おも: ['思'],
}
const KANA_WORDS = new RegExp(Object.keys(IN_KANJI).sort((a, b) => b.length - a.length).join('|'), 'g')
/** Other readings of a word that are right too. */
const ALSO_READ: Record<string, string[]> = { 私: ['わたくし', 'あたし'], 何: ['なに', 'なん'], 明日: ['あす', 'みょうにち'], 家: ['うち', 'いえ'], 日本: ['にっぽん'], 開: ['あ', 'ひら'], 方: ['かた', 'ほう'], 他: ['た', 'ほか'], 良: ['い', 'よ'], 後: ['のち', 'あと'], 言: ['ゆ'] }
const DIGITS = '一二三四五六七八九'

/** A number from 1 to 99 in digits and in kanji: 15 and 十五. Nothing for any other text. */
function numberTexts(text: string): string[] {
  const [, tens, ten, ones] = /^([二三四五六七八九]?)(十)([一二三四五六七八九]?)$/u.exec(text) ?? /^()()([一二三四五六七八九])$/u.exec(text) ?? []
  const digitOf = (kanji: string) => DIGITS.indexOf(kanji) + 1
  const number = /^[1-9]\d?$/.test(text) ? Number(text) : ones === undefined ? 0 : (ten ? (digitOf(tens) || 1) * 10 : 0) + digitOf(ones)
  if (!number) return []
  const [high, low] = [Math.floor(number / 10), number % 10]
  return [String(number), `${high > 1 ? DIGITS[high - 1] : ''}${high ? '十' : ''}${low ? DIGITS[low - 1] : ''}`]
}

/** RegExp source for one text of a sentence, in kanji or in kana. A known sentence has no RegExp characters left after plain(). */
const kanaSource = (text: string) => plain(text).replace(KANA_WORDS, (word) => `(?:${[word, ...IN_KANJI[word]].join('|')})`)

export function source(ja: string): string {
  const marked = ja.replace(PARTICLE, (_, particle) => (particle === 'は' ? WA : HE))
  return rubyParts(marked)
    .map(({ text, ruby }) => {
      if (!ruby) return kanaSource(text)
      const base = plain(text)
      return `(?:${[...new Set([base, plain(ruby), ...(ALSO_READ[text] ?? []), ...numberTexts(base)])].join('|')})`
    })
    .join('')
    .replaceAll(WA, '[はわ]')
    .replaceAll(HE, '[へえ]')
}

/** True when the reply is this whole sentence. */
export const matchesAll = (reply: string, ja: string) => new RegExp(`^${source(ja.replace(/[【】]/g, ''))}$`, 'u').test(reply)

/** Text after a word that makes it another Form: 食べた is not in 食べたい, and 使って is not in 使っている. */
export const GOES_ON: Array<[ending: RegExp, next: RegExp]> = [
  [/[ただ]$/, /^(?:い|く|かっ|がっ|がら|がり|ら|り|っ|ろう)/],
  [/(?:て|[んい]で)$/, /^(?:い[るたまてな]|[るたなはも]|ます|まし|くれ|くだ|しま|ほし|欲し|から|み[るたま]|お[くいき])/],
  [/ない$/, /^で(?!す|し)/],
  [/ません$/, /^でし/],
  [/[うくぐすつぬぶむる]$/, /^(?:な(?:$|よ)|べき|まい)/],
]

/** True when the reply has every part of the Target Pattern, in order, with the words that they stand on and in the same Form. */
function hasTarget(reply: string, ja: string): boolean {
  const pieces = ja.split(/[【】]/)
  let from = 0
  for (let i = 1; i < pieces.length; i += 2) {
    const after = plain(sayItText(pieces.slice(i + 1).join(''))).slice(0, 2)
    const found = [...reply.slice(from).matchAll(new RegExp(source(pieces[i]), 'gu'))].find((match) => {
      const rest = reply.slice(from + match.index + match[0].length)
      return (after && rest.startsWith(after)) || !GOES_ON.some(([ending, next]) => ending.test(match[0]) && next.test(rest))
    })
    if (!found) return false
    from += found.index + found[0].length
  }
  return true
}

const POLITE_END = /(?:です|ます|でした|ました|ません|でしょう|ましょう|ください|下さい)$/
const ENDINGS = /(?:けれど|けど|から|もん|って|っけ|ので|のに|[かねよなわさぞのがし])+$/
/** The style of a sentence by its end, without か, よ and けど. */
export const styleOf = (text: string): SayItStyle => (POLITE_END.test(text) || POLITE_END.test(text.replace(ENDINGS, '')) ? 'polite' : 'casual')

/** The length of the longest common subsequence. */
function shared(a: string, b: string): number {
  let row = Array<number>(b.length + 1).fill(0)
  for (const ch of a) {
    const next = [0]
    for (let j = 0; j < b.length; j++) next.push(ch === b[j] ? row[j] + 1 : Math.max(next[j], row[j + 1]))
    row = next
  }
  return row[b.length]
}

/** True when the reply shares at least half of the sentence. A short pattern such as それ is also in sentences that say something else. */
export function isClose(reply: string, ja: string): boolean {
  const kana = ja.replace(PARTICLE, '$1').replace(/[【】]/g, '')
  const reading = rubyParts(kana).map(({ text, ruby }) => ruby ?? text).join('')
  return [plain(sayItText(ja)), plain(reading)].some((text) => shared(reply, text) * 2 >= text.length)
}

export interface SayItResult {
  /** 'unknown': the site has no sentence to compare the reply with. It is not a mistake. */
  result: 'correct' | 'unknown'
  note: string
}

const otherStyle = (style: SayItStyle): SayItStyle => (style === 'polite' ? 'casual' : 'polite')

/**
 * Compares a reply with the known translations and the Target Pattern. It never says that Japanese it does not know is wrong.
 * shortcut: a mistake outside the Target Pattern passes as "other words"; the note sends the learner to the real sentence. Check the other words when learners take such a reply for a right one.
 */
export function checkSayIt(response: string, { ja, others, style }: Pick<SayItQuestion, 'ja' | 'others' | 'style'>): SayItResult {
  const reply = plain(response)
  if (matchesAll(reply, ja)) return { result: 'correct', note: 'It matches the real sentence.' }
  const other = others.find((text) => matchesAll(reply, text))
  const sameStyle = (text: string) => styleOf(text) === styleOf(plain(sayItText(ja)))
  if (other) {
    return { result: 'correct', note: `It matches another translation of the same English.${sameStyle(plain(sayItText(other))) ? '' : ` It is ${otherStyle(style)}; the real sentence is ${style}.`}` }
  }
  if (sameStyle(reply) && isClose(reply, ja) && hasTarget(reply, ja)) return { result: 'correct', note: 'The grammar is correct. The other words differ from the real sentence.' }
  return { result: 'unknown', note: 'The site does not know this way to say it. It can still be correct, so it does not count as a mistake. Compare it with the real sentence below.' }
}

/** False for a reply with no Japanese, or with a letter that is no part of it, such as the m of たべmす: most likely a typing mistake. */
export function isSayItReply(response: string, { ja, others }: Pick<SayItQuestion, 'ja' | 'others'>): boolean {
  const known = [ja, ...others].map((text) => sayItText(text).normalize('NFKC').toLowerCase()).join('')
  return isJapanese(response) && [...response.normalize('NFKC').toLowerCase()].every((ch) => !/[a-z]/.test(ch) || known.includes(ch))
}
