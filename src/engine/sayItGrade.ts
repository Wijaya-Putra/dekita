// The grade of a Say It reply (issue #214): checkSayIt finds the right replies, and this file names what is wrong with the others.
import { formGloss } from './formFamilies'
import { formLabel } from './formTable'
import { rubyParts, toHiragana, wordWithParenReading, type RubyPart } from './furigana'
import { glossedMeaning } from './meaningQuiz'
import { checkSayIt, GOES_ON, isClose, matchesAll, PARTICLE, plain, sayItText, source, styleOf, type SayItQuestion } from './sayIt'
import type { FormStep } from './renderQuestion'
import type { Rules, Word, WordsMap } from './types'
import { findWords, formName, stemFits, WITH_PATTERN, wordForms, type FoundWord, type WordForm } from './wordForms'

export interface SayItGrade {
  /** 'different': real grammar that is not the Target Pattern. 'unknown': the site cannot check the reply. Neither is a mistake. */
  result: 'correct' | 'wrong' | 'different' | 'unknown'
  note: string
  /** A wrong reply whose only mistake is the style: its pattern is right (issue #217). */
  style?: true
  /** The wrong part of the reply, for a wrong one. */
  marked?: { start: string; wrong: string; end: string }
}

/** What the grade needs to name Forms. */
export interface SayItGrammar {
  words: WordsMap
  rules: Rules
}

type Asked = Pick<SayItQuestion, 'ja' | 'others' | 'style' | 'en' | 'pattern' | 'patternName' | 'patternMeaning' | 'same' | 'source'>

/** What tells which Form a spelling stands for. */
type Naming = Pick<Asked, 'pattern' | 'patternName' | 'en'>

// ---- The Target Pattern as a Word in a Form and the words around it ----

/** A part of a text in the "kanji(reading)" notation, by its characters without the readings. */
function cut(parts: RubyPart[], start: number, end = Infinity): string {
  let at = 0
  return parts
    .map(({ text, ruby }) => {
      const from = at
      at += text.length
      if (at <= start || from >= end) return ''
      if (ruby && from >= start && at <= end) return `${text}(${ruby})`
      return text.slice(Math.max(0, start - from), end - from)
    })
    .join('')
}

interface Target {
  /** The Word that the pattern stands on, or that is in its Form: 使う in 使ってもいい. */
  main: FoundWord
  form: WordForm
  /** The words of the pattern after the Word, with their readings: もいい. */
  tail: string
  /** The last Word of the tail, which has the style and the past: ある in たことがあります. */
  last?: { found: FoundWord; form: WordForm; before: string; after: string }
  /** The sentence before the Word and after the pattern, with readings. */
  before: string
  after: string
  text: string
  /** The Word in its Form, with its reading. */
  notation: string
}

/** The Form that a pattern is about, or ''. 〜ものなら is "if one can". */
function auxOf({ pattern, patternName }: Pick<Naming, 'pattern' | 'patternName'>): string {
  if (pattern === 'mono-nara') return 'potential'
  const name = `${pattern} ${patternName}`
  return ['causative passive', 'causative', 'passive', 'potential'].find((aux) => name.includes(aux)) ?? (/させられる/.test(name) ? 'causative passive' : /させる/.test(name) ? 'causative' : '')
}

/** "is heated", "nearly run over", "unless spoken to": the English of 温められる when it is the passive. "is hot" and "is easy to learn" are not. */
const IS_DONE = /\b(?:be|is|are|was|were|being|been)(?: nearly| almost)? (?:hit|run over|[a-z]+ed)\b|\bspoken to\b/i

/** 立てない as the negative of 立てる, not as the potential of 立つ; 見える not as the honorific 来る: when neither the pattern nor the English has that Form, a Word that is spelled so by itself counts. In kana the reading is enough: かれる is 枯れる, not the potential of 刈る. */
function byItself(found: FoundWord, inKana: boolean, asked: Naming, { words, rules }: SayItGrammar): FoundWord {
  const form = formOf(found.forms, asked)
  const honorific = form.kind === 'sonkeigo'
  if (!(honorific || ['potential', 'causative'].includes(form.aux)) || auxOf(asked) || asked.pattern === 'sonkeigo' || (form.aux === 'potential' && AUX_EN.potential.test(asked.en))) return found
  const base = honorific ? form : wordForms(found.key, words, rules).find((f) => f.aux === form.aux && !f.kind && !f.polite && !f.negative && !f.past)
  const key = base && Object.keys(words).find((k) => (inKana || words[k].dictionary === base.kanji) && words[k].reading === base.kana && !words[k].unverified)
  const forms = key ? wordForms(key, words, rules).filter((f) => !f.aux && (inKana || f.kanji === form.kanji) && f.kana === form.kana) : []
  return forms.length ? { ...found, key: key!, word: words[key!], forms } : found
}

/** The one Form that a spelling stands for: 見られる is the passive in the pattern 〜れる / 〜られる（passive）, and the potential in "I can see it". */
function formOf(forms: WordForm[], { pattern, patternName, en }: Naming): WordForm {
  const wanted = auxOf({ pattern, patternName }) || (AUX_EN.potential.test(en) ? 'potential' : IS_DONE.test(en) ? 'passive' : '')
  const score = (f: WordForm) => (wanted && f.aux === wanted ? 0 : f.kind.endsWith('stem') ? 2 : 1)
  return forms.reduce((best, f) => (score(f) < score(best) ? f : best))
}

/** Patterns that are one fixed expression: なる in のみならず and 言う in とは言え have no Form that a learner picks. */
const FIXED = new Set(['nomi-narazu', 'to-wa-ie', 'muki-muke', 'de-are-de-are-de-are', 'tsu-tsu'])

/** Before a Word in kana: a verb that the Dictionary does not have (訊いてくる), or a noun of the pattern itself (わけがない). The Word is then not the one that the pattern stands on. */
const NOT_THE_MAIN = /\p{sc=Han}(?![はがをにもでとのへか])[ぁ-ん]|わけ|しょう|よう|はず|こと|ほか|どころ|しか|せい|おかげ|次第|限り/u

function targetsOf(asked: Pick<Asked, 'ja'> & Naming, { words, rules }: SayItGrammar): Array<Target | null> {
  const marked = asked.ja.split(/[【】]/)
  const pieces = marked.map((piece) => piece.replace(PARTICLE, '$1'))
  return pieces.flatMap((piece, i) => {
    if (i % 2 === 0) return []
    const parts = rubyParts(piece)
    const text = parts.map((part) => part.text).join('')
    const kanaAt = (start: number, end: number) => {
      const slice = rubyParts(cut(parts, start, end))
      const whole = slice.map((part) => part.text).join('') === text.slice(start, end) && !slice.some((part) => !part.ruby && parts.some((p) => p.ruby && p.text !== part.text && p.text.includes(part.text)))
      return whole ? toHiragana(slice.map((part) => part.ruby ?? part.text).join('')) : null
    }
    const found = findWords(text, words, rules, kanaAt)
    const main = found[0] && byItself(found[0], !/\p{sc=Han}/u.test(text.slice(found[0].start, found[0].end)), asked, { words, rules })
    if (!main || FIXED.has(asked.pattern) || (/^[ぁ-ん]/.test(text[main.start]) && NOT_THE_MAIN.test(text.slice(0, main.start)))) return [null]
    const last = found.length > 1 ? found.at(-1)! : main
    return [
      {
        main,
        form: formOf(main.forms, asked),
        tail: cut(parts, main.end),
        last: last !== main ? { found: last, form: formOf(last.forms, asked), before: cut(parts, main.end, last.start), after: cut(parts, last.end) } : undefined,
        before: marked.slice(0, i).join('') + cut(parts, 0, main.start),
        after: marked.slice(i + 1).join(''),
        text,
        notation: cut(parts, main.start, main.end),
      },
    ]
  })
}

// ---- The Forms of the Word in a reply ----

interface Used {
  form: WordForm
  start: number
  end: number
}

const sourceOf = ({ kanji, kana }: WordForm) => source(wordWithParenReading(kanji, kana))
/** A part of the sentence in kanji and in kana, with は and へ also as they sound. */
const spellings = (ja: string) => [sayItText(ja), ...[ja, ja.replace(PARTICLE, '$1')].map((text) => rubyParts(text).map(({ text, ruby }) => ruby ?? text).join(''))].map(plain)
/** The two characters before a Word. */
const contexts = (before: string) => spellings(before).map((text) => text.slice(-2)).filter(Boolean)
/** True when the reply goes on as the sentence does after the Target Pattern. One character proves it only at the end: か is also the start of かった. */
const goesOnAs = (rest: string, after: string) => spellings(after).some((text) => (text.length > 1 ? rest.startsWith(text.slice(0, 2)) : text !== '' && rest === text))

/** Every place where the reply has the Word, each as its longest Form. In kana, the place must fit too: しました is also in 話しました. */
function usesOf(reply: string, { main, form: needed, before, tail, after }: Target, { words, rules }: SayItGrammar): Used[] {
  const near = contexts(before)
  const uses: Used[] = []
  for (const form of wordForms(main.key, words, rules)) {
    for (const match of reply.matchAll(new RegExp(sourceOf(form), 'gu'))) {
      const start = match.index
      const lead = reply.slice(0, start)
      const inPlace = start === 0 || near.some((text) => lead.endsWith(text))
      // 訳した in 翻訳した, and 合いました in 知り合いました.
      if (!inPlace && /^\p{sc=Han}/u.test(match[0]) && /\p{sc=Han}[いきしちみりぎびえけせめれげべ]?$/u.test(lead)) continue
      const inKana = !/\p{sc=Han}/u.test(match[0])
      // 諦め is the ます stem and the ない stem: the ない stem counts where the pattern needs it, as in 諦めざるを得ない.
      if (WITH_PATTERN.includes(form.kind) || (form.kind === 'ない stem' && needed.kind !== form.kind) || (form.aux && !stemFits(form.kind, reply.slice(start + match[0].length)))) continue
      // 歩くながら is 歩く and ながら, not 歩くな.
      if (form.kind === 'imperative' && form.negative && !END.test(reply.slice(start + match[0].length))) continue
      const fits = !inKana || inPlace || (main.word.reading.length > 2 && /[はわがおにでともへ]/.test(reply[start - 1]))
      if (fits) uses.push({ form, start, end: start + match[0].length })
    }
  }
  // 見られる is the potential and the passive: the one that the sentence needs counts, or else the plainest.
  const score = ({ form }: Used) => Number(form.aux !== needed.aux) * 2 + Number(form.kind !== needed.kind) * 2 + Number(!!form.aux || !!form.kind)
  // 引き受けた in ひきうけたいじょう and ついた in ついたらしい, although ひきうけたい and ついたら are longer.
  const isPattern = ({ form, end }: Used) => {
    const words = sameForm(needed, form) && new RegExp(`^${source(tail)}`, 'u').exec(reply.slice(end))
    return !!words && (words[0].length > 1 || goesOnAs(reply.slice(end + words[0].length), after))
  }
  const sure = new Set(uses.filter(isPattern).map(({ start }) => start))
  const longest = uses.filter((use) => (sure.has(use.start) ? isPattern(use) : !uses.some((other) => other.start === use.start && other.end > use.end))).sort((a, b) => a.start - b.start || score(a) - score(b))
  return longest.filter((use, i) => use.start !== longest[i - 1]?.start)
}

const PLAIN_KIND = ''
const isPlain = (f: WordForm) => f.kind === PLAIN_KIND
/** The same Form, but for the style. */
const sameForm = (a: WordForm, b: WordForm) => a.aux === b.aux && a.kind === b.kind && a.negative === b.negative && a.past === b.past

// ---- What the English says ----

const NEGATIVE_EN = /n't\b|n’t\b|\b(?:not|no|never|nothing|nobody|none|without|cannot|nor|neither|hardly|unable)\b/i
const isQuestion = (en: string) => /\?\s*["”]?$/.test(en)
/** The simple past in English, from words that are never the present too. */
const PAST_EN = new RegExp(String.raw`\b(?:was|were|did|didn['’]t|wasn['’]t|weren['’]t|went|came|saw|took|got|gave|made|said|told|found|left|lost|bought|ate|drank|forgot|became|began|broke|caught|fell|felt|heard|knew|met|paid|ran|sang|sat|slept|spoke|stole|stood|thought|woke|won|wrote|yesterday|ago|[a-z]{3,}ed)\b`, 'i')
const PERFECT_EN = /\b(?:have|has|had|['’]ve|be|is|are|am|['’]re|['’]m|['’]s|get|gets)\b/i

const LETS_EN = /\blet['’]?s\b|\blet us\b|\bshall we\b/i
/** The English for the Forms that change what the Word means. Without it, the sentence can do without the Form too: 読まれましたか is also a polite 読みましたか. */
const AUX_EN: Record<string, RegExp> = {
  passive: /\b(?:be|is|are|am|was|were|been|being|get|gets|got|had)\b|['’](?:s|re|m)\b/i,
  potential: /\b(?:can|can['’]?t|cannot|could|couldn['’]t|able|unable)\b/i,
  causative: /\b(?:makes?|made|lets?|allow(?:s|ed)?|forced?)\b/i,
  'causative passive': /\b(?:made|forced|had to)\b/i,
  progressive: /\b(?:am|is|are|was|were|been)\b[^.?!]*\b(?!going|coming|leaving)[a-z]+ing\b|['’](?:m|s|re)\b[^.?!]*\b(?!going|coming|leaving)[a-z]+ing\b/i,
  desire: /\b(?:want|wants|wanted|like to|love to|wish|hope|feel like|would)\b|['’]d\b/i,
}
/** "I can't see it" is often 見えない or 見ない, without the potential. */
const SENSES = /^(?:見|聞|分|判|解|わか)/

// ---- Notes ----

const aForm = (form: WordForm) => {
  const name = formName(form)
  return `the ${name}${/(?:form|stem|past)$/.test(name) ? '' : ' form'}`
}
const bare = (name: string) => name.replace(/（.*?）/g, '')

/** What the Word means in a Form, such as “can use”, when the site has a rule for the English. */
function meaningOf(word: Word, form: WordForm): string {
  if (form.kind) return ''
  const plainName = formName({ ...form, polite: false }).replace(/ form$/, '')
  const text = formGloss(plainName, word.group) ? glossedMeaning(word, plainName) : null
  return text && !/[(/;,]|\bbe\b/.test(text) ? `, “${text}”` : ''
}

/** A Form in kana when the sentence has the Word in kana. */
const spell = ({ kanji, kana }: WordForm, inSentence: string) => (/\p{sc=Han}/u.test(inSentence) ? kanji : kana)

const NOT_A_MISTAKE = 'It can also be correct, so it does not count as a mistake.'

/** Patterns that say something the sentence cannot lose. Without a pattern such as 〜てしまう or 〜んです the sentence can still say the same. */
const NEEDED = new Set([
  'te-mo-ii', 'te-wa-ikenai', 'nakereba-naranai-nakute-wa-ikenai', 'nai-to-ikenai-nakucha', 'nakute-mo-ii', 'ta-koto-ga-aru', 'koto-ga-dekiru', 'naide-kudasai', 'hou-ga-ii', 'beki-da-beki-de-wa-nai',
  'te-hoshii', 'tagaru', 'sugiru', 'te-kudasai', 'ba-yokatta', 'zaru-o-enai', 'te-mo-kamawanai', 'tokoro-datta', 'hazu-ga-nai', 'wake-ga-nai', 'kamo-shirenai',
]) // prettier-ignore
/** Patterns that take only the past, and only the dictionary form (or the negative). */
const TAKES_PAST = new Set(['ta-koto-ga-aru', 'ta-bakari', 'ta-totan-ta-totan-ni', 'ato-de', 'kiri', 'ta-tokoro', 'ta-tokoro-de'])
const TAKES_DICTIONARY = new Set(['koto-ga-dekiru', 'mae-ni', 'koto-naku', 'tabi-ni', 'beki-da-beki-de-wa-nai', 'hoka-nai', 'shika-nai-no-choice', 'nari', 'made-mo-nai'])

/** True when the words after the Word are real grammar with the other Form too, such as 行くほうがいい for 行ったほうがいい. */
function alsoReal(needed: WordForm, used: WordForm, tail: string, before: string): boolean {
  if (/^(?:ほう|方が)/.test(tail)) return true
  // お待ちください
  if (used.kind === 'ます stem' && /[おごご御]$/.test(before) && /^(?:くだ|下さ)/.test(tail)) return true
  if (used.kind === 'te-form' && /^(?:な|から|は|も$|の|ね|よ|ばかり|い|く|み|お|し|あ|ほし|$)/.test(tail) && !['te-form'].includes(needed.kind)) return true
  // 行きますか for 行きましょうか
  if (needed.kind === 'volitional') return /^[とか]/.test(tail) && isPlain(used)
  // 忘れに行く for 忘れずに, 生まれたの for 生まれながらの
  if (needed.kind === 'zu' || needed.kind === 'nagara') return tail.length < 2 && (used.kind === 'ます stem' || isPlain(used))
  if (['provisional', 'conditional'].includes(needed.kind)) return ['provisional', 'conditional', 'te-form'].includes(used.kind) || (needed.kind === 'conditional' && isPlain(used))
  if (isPlain(needed)) {
    if (used.kind === 'ます stem') return /^(?:に|そう|方|まで|が|と|の|は|も|を|や|か$|よう|次第|合|た|て)/.test(tail)
    if (used.kind === 'bare form') return /^(?:に|の|から|まで|は|も|が|で|と|を|や|だ|ほど|くらい|ぐらい|か|よ|ね|さ|し|な|ば|こそ|さえ|って|みた|らし|じゃ)/.test(tail)
    if (used.kind === 'な form') return /^(?:の|だけ|ほど|くらい|ぐらい|ん|よう|はず|わけ|こと|とき|時|もの|ところ|気|人|まま|ばかり)/.test(tail)
    if (used.kind === 'に form' || used.kind === 'く form') return /^(?:な|し|す|も|は|て|と|よ|さ|か)/.test(tail)
    if (used.kind === 'い-adjective stem') return /^(?:そう|さ|み|げ|め|が)/.test(tail)
    if (used.kind === '') return true
    if (used.kind === 'te-form') return /^(?:と|って|くれ|ん)/.test(tail)
    return tail.length < 3 || !['nagara', 'volitional', 'imperative', 'zu', 'tari'].includes(used.kind)
  }
  if (needed.kind === 'ます stem') return (/^(?:方|に|そう|よう|まで|合|次第|気)/.test(tail) && isPlain(used)) || (used.kind === 'te-form' && /^(?:な|出|い|く|直|続)/.test(tail))
  if (needed.kind === 'bare form') return used.kind !== 'な form' || /^(?:だけ|の|ほど|くらい|ん|ところ)/.test(tail)
  // 静かので for 静かなので; 大きいなる for 大きくなる
  if (needed.kind === 'な form') return !(used.kind === 'bare form' || (isPlain(used) && !used.past && !used.negative))
  if (needed.kind === 'に form' || needed.kind === 'く form') return !/^[なす]/.test(tail) || !(isPlain(used) || used.kind === 'な form') || used.past || used.negative
  return false
}

/** Ends of a pattern in both styles, for the ends that are no Word of their own. */
const STYLE_PAIRS: Array<[polite: string, casual: string]> = [
  ['しれません', 'しれない'],
  ['ありません', 'ない'],
  ['でしょう', 'だろう'],
  ['です', 'だ'],
]
/** The words after the Word in the other style: かもしれない for かもしれません. */
function otherTail(tail: string): string | null {
  for (const pair of STYLE_PAIRS) for (const [i, end] of pair.entries()) if (tail.endsWith(end)) return tail.slice(0, -end.length) + pair[1 - i]
  return null
}

// ---- The grade ----

const END = /^(?:(?:の|ん)?(?:です|だ)?(?:けれど|けど|から|もん|[かねよなわさぞのがし])*)$/

interface Verdict {
  /** 'fine': the pattern is there in the right Form. */
  result: 'wrong' | 'different' | 'fine'
  note: string
  /** True when the words of the pattern after the Word are in the reply: 飲むないといけない is a try at 〜ないといけない, and 飲む is not. */
  tried?: boolean
  /** How a right Form differs in its style. */
  style?: string
  start?: number
  end?: number
}

/** A part of the sentence as a RegExp that also takes it without its Particles は, が and を, or with another of them. In another voice they tell who does it, so they must stay. */
const loose = (ja: string, sameVoice: boolean) =>
  ja
    .split(/(は\(わ\)|を|(?<=[)\p{sc=Han}\p{sc=Katakana}ー])[はが])/u)
    .map((part, i) => (i % 2 === 0 ? source(part) : sameVoice ? '[はわがお]?' : { が: '[がお]', を: 'お?' }[part] ?? '[はわ]?'))
    .join('')

const TOPIC = /^.*?(?:は\(わ\)|(?<=[)\p{sc=Han}\p{sc=Katakana}ー])は)/u
const PERSON = /(?:私|僕|俺|彼|彼女|君|あなた)(?:\([^)]*\))?(?:たち|ら)?は(?:\(わ\))?$/
const I_AM = '(?:(?:私|わたし|僕|ぼく|俺|おれ)[はわ]?)?'

/** True when the reply is the sentence but for the Form at start to end. Any other word can turn the meaning round: 年より若く見える is 年に見えない. */
function onlyFormDiffers(reply: string, start: number, end: number, { before, after }: Target, sameVoice: boolean): boolean {
  const topic = (sameVoice && TOPIC.exec(before)?.[0]) || ''
  const lead = `(?:${loose(topic, true)})?${loose(before.slice(topic.length), sameVoice)}`
  const rest = reply.slice(end)
  return new RegExp(`^${I_AM}${lead}$`, 'u').test(reply.slice(0, start)) && ((END.test(rest) && !rest.includes('か')) || new RegExp(`^${loose(after, sameVoice)}$`, 'u').test(rest))
}

/** True when the Word without the Form of the pattern can still say the English: 走らない！ is also a command, and 何を食べますか also asks "what do you want to eat?". */
function canDoWithout(needed: WordForm, used: WordForm, { en, pattern }: Asked, before: string): boolean {
  if (needed.kind === 'volitional') return used.negative || isQuestion(en)
  if (needed.kind === 'imperative' || ['naide-kudasai', 'te-wa-ikenai'].includes(pattern)) return !used.polite && !used.past && (used.negative || !needed.negative)
  if (['potential', 'desire'].includes(needed.aux)) return isQuestion(en)
  // 夕食はもう作りました is also "dinner has been made": a topic that is no person can be what the action is done to.
  const topic = TOPIC.exec(before)?.[0]
  return needed.aux === 'passive' && !!topic && !PERSON.test(topic)
}

/** A Word of the Target Pattern that the reply has in another Form. */
interface Change {
  word: Word
  needed: WordForm
  used: WordForm
  neededText: string
  /** “You used the dictionary form 使う.” */
  usedText: string
  /** The rest of the reply is the sentence. */
  isOnly: boolean
}

/** What the reply lost with the other Form. Null: the Forms say the same. */
function compare({ word, needed, used, neededText, usedText, isOnly }: Change, { before, text }: Target, asked: Asked): { result: 'wrong' | 'different'; note: string } | null {
  if (sameForm(needed, used)) return null
  const name = bare(asked.patternName)
  const different = { result: 'different' as const, note: `${usedText} ${NOT_A_MISTAKE} The real sentence uses ${name}: ${text}.` }
  if (!isOnly) return different
  const wrong = { result: 'wrong' as const, note: `${usedText} This sentence needs ${aForm(needed)} ${neededText}.` }
  const lost = canDoWithout(needed, used, asked, before) ? different : { result: 'wrong' as const, note: `${usedText} This sentence needs ${name}, ${aForm(needed)} ${neededText}.` }
  if (used.aux || used.kind) {
    if (used.aux !== needed.aux || used.kind !== needed.kind) return different
  } else {
    // Without the passive, the causative and the others, the sentence says something else. 〜ている is often left out.
    if (needed.aux && !needed.kind) return AUX_EN[needed.aux]?.test(asked.en) && !(needed.aux === 'potential' && SENSES.test(word.dictionary)) ? lost : different
    if (needed.kind === 'volitional') return LETS_EN.test(asked.en) ? lost : different
    if (needed.kind === 'imperative') return isQuestion(asked.en) ? different : lost
    if (needed.aux !== used.aux || needed.kind !== used.kind) return different
  }
  if (needed.negative !== used.negative) return !isQuestion(asked.en) && NEGATIVE_EN.test(asked.en) === needed.negative ? wrong : different
  return needed.past && PAST_EN.test(asked.en) && !PERFECT_EN.test(asked.en) && !isQuestion(asked.en) ? wrong : different
}

/** The Form that a learner used in the other style, for a reply that is right but for its style. */
const styleNote = (needed: WordForm, used: WordForm, neededText: string) =>
  needed.polite === used.polite ? undefined : `You used ${aForm(used)} ${spell(used, neededText)}. The question asks for ${needed.polite ? 'polite' : 'casual'}, so it needs ${aForm(needed)} ${neededText}.`

/** The base that an ending joins, for a wrong join such as 飲むたい: the ending after the longest base that the Form starts with. */
function endingOf(needed: WordForm, forms: WordForm[]): { ending: string; base: string } | null {
  const own = plain(needed.kana)
  const bases = forms.filter((f) => !f.aux && /^(?:ます|ない) stem$/.test(f.kind)).map((f) => plain(f.kana))
  const past = forms.find((f) => !f.aux && !f.kind && f.past && !f.negative && !f.polite)
  if (past) bases.push(plain(past.kana).slice(0, -1))
  const base = bases.filter((b) => own.startsWith(b) && own !== b).sort((a, b) => b.length - a.length)[0]
  return base === undefined ? null : { base, ending: own.slice(base.length) }
}

function judge(reply: string, target: Target, asked: Asked, grammar: SayItGrammar): Verdict | null {
  const { main, form: needed, tail, last } = target
  const { word } = main
  const neededText = target.text.slice(main.start, main.end)
  const name = bare(asked.patternName)
  const tailSource = source(tail)
  const plainTail = plain(sayItText(tail))
  const verdicts: Verdict[] = []
  for (const { form: used, start, end } of usesOf(reply, target, grammar)) {
    const rest = reply.slice(end)
    const usedText = `You used ${aForm(used)} ${spell(used, neededText)}${meaningOf(word, used)}.`
    const isOnly = (to: number, sameVoice = needed.aux === used.aux) => onlyFormDiffers(reply, start, to, target, sameVoice)
    const change = { word, needed, used, neededText, usedText }
    const add = (verdict: Omit<Verdict, 'start' | 'end'> | null, to = end) => verdicts.push({ ...(verdict ?? { result: 'fine', note: '', style: styleNote(needed, used, neededText) }), start, end: to })
    const said =
      tail && sameForm(needed, used) && needed.polite === used.polite
        ? `You used ${aForm(used)} ${spell(used, neededText)} ${END.test(rest) ? `without ${sayItText(tail)}` : 'with other words after it'}.`
        : usedText
    const different = { result: 'different' as const, note: `${said} ${NOT_A_MISTAKE} The real sentence uses ${name}: ${target.text}.` }

    // きれい花 for きれいな花
    const next = plain(sayItText(target.after)).slice(0, 2)
    if (!tail && needed.kind === 'な form' && next && rest.startsWith(next) && !alsoReal(needed, used, next, '')) {
      add({ result: 'wrong', note: `${usedText} In front of a noun, it needs ${aForm(needed)} ${neededText}.` })
      continue
    }

    // The words of the pattern are there. Is the Word in front of them in the right Form?
    const found = tail ? new RegExp(`^${tailSource}`, 'u').exec(rest) : null
    // A pattern such as 〜よ ends its sentence: 聞こえるように does not have it.
    const tailMatch = found && (plainTail.length > 2 || plain(sayItText(target.after)) || END.test(rest.slice(found[0].length))) ? found : null
    // The same with another Form of the last Word: たことがある for たことがあります.
    const lastUse =
      last && !tailMatch
        ? wordForms(last.found.key, grammar.words, grammar.rules)
            .flatMap((form) => {
              if (form.kind.endsWith('stem')) return []
              const match = new RegExp(`^${source(last.before)}(${sourceOf(form)})`, 'u').exec(rest)
              return match ? [{ form, length: match[0].length, from: match[0].length - match[1].length }] : []
            })
            .sort((a, b) => b.length - a.length || Number(sameForm(last.form, b.form)) - Number(sameForm(last.form, a.form)))[0]
        : undefined
    if (tailMatch || lastUse) {
      const tailEnd = end + (tailMatch?.[0].length ?? lastUse!.length)
      const takesOnly = (TAKES_PAST.has(asked.pattern) && needed.past && !used.past) || (TAKES_DICTIONARY.has(asked.pattern) && !needed.past && used.past)
      if (!sameForm(needed, used)) {
        const sameKind = needed.kind === used.kind
        if (sameKind ? takesOnly && used.aux === needed.aux : !alsoReal(needed, used, plainTail, reply.slice(0, start))) add({ result: 'wrong', tried: true, note: `${usedText} ${name} needs ${aForm(needed)} ${neededText}.` })
        else if (sameKind) add(compare({ ...change, isOnly: isOnly(tailEnd) }, target, asked), tailEnd)
        else add(different, tailEnd)
      } else if (lastUse) {
        const lastText = sayItText(tail).slice(sayItText(last!.before).length)
        // いけません is not "can't go" here.
        const own = (form: WordForm) => (last!.found.word.reading === 'いく' && form.aux === 'potential' ? { ...form, aux: '' } : form)
        const [lastNeeded, lastUsed] = [own(last!.form), own(lastUse.form)]
        // Without its meaning: あげる after a te-form is not "to raise".
        const lastSaid = `You used ${aForm(lastUsed)} ${spell(lastUsed, lastText)}.`
        const verdict = compare({ word: last!.found.word, needed: lastNeeded, used: lastUsed, neededText: lastText, usedText: lastSaid, isOnly: isOnly(tailEnd, lastNeeded.aux === lastUsed.aux) }, target, asked)
        verdicts.push({ ...(verdict ?? { result: 'fine', note: '', style: styleNote(lastNeeded, lastUsed, lastText) }), start: end + lastUse.from, end: tailEnd })
      } else add(null, tailEnd)
      continue
    }

    const swapped = sameForm(needed, used) && otherTail(sayItText(tail))
    const inOtherStyle = swapped && new RegExp(`^${source(swapped)}`, 'u').exec(rest)
    if (inOtherStyle && END.test(rest.slice(inOtherStyle[0].length))) {
      verdicts.push({ result: 'fine', note: '', style: `You used ${swapped}. The question asks for ${asked.style}, so it needs ${sayItText(tail)}.`, start: end, end: end + inOtherStyle[0].length })
      continue
    }

    // The Form is not at its place, but its ending stands after another Form: 飲むたい, 使うてもいい.
    const joined = endingOf(needed, wordForms(main.key, grammar.words, grammar.rules))
    if (joined && !used.aux && ['', 'ます stem', 'te-form'].includes(used.kind) && !(used.kind === 'ます stem' && joined.base === plain(used.kana))) {
      const voiced = joined.ending.replace(/^[てで]/, '[てで]').replace(/^[ただ]/, '[ただ]').replace(/^れ/, 'ら?れ').replace(/^せ/, 'さ?せ')
      const match = joined.ending.length + plainTail.length >= 2 ? new RegExp(`^${voiced}${tailSource}`, 'u').exec(rest) : null
      // 話しない is also the noun 話 and しない.
      const noun = used.kind === 'ます stem' && /し$/.test(used.kana) && joined.ending.startsWith('な')
      if (match && !noun && !(used.kind === 'te-form' && /^[てでな]/.test(joined.ending))) {
        add({ result: 'wrong', tried: true, note: `You put ${joined.ending} after ${aForm(used)} ${spell(used, neededText)}. ${name} needs ${aForm(needed)} ${neededText}.` }, end + match[0].length)
        continue
      }
    }

    // 来 in 来れる is no Form that a learner wrote.
    if (used.kind === 'ます stem' && !stemFits(used.kind, rest) && !/^[にもはやが]/.test(rest)) continue
    if (needed.kind === 'く form' && isPlain(used) && !used.past && !used.negative && new RegExp(`^に${tailSource}`, 'u').test(rest)) {
      add({ result: 'wrong', note: `${usedText} ${name} needs ${aForm(needed)} ${neededText}, without に.` })
      continue
    }
    if (!tail && sameForm(needed, used) && (goesOnAs(rest, target.after) || !GOES_ON.some(([ending, goesOn]) => ending.test(reply.slice(start, end)) && goesOn.test(rest)))) add(null)
    else if (!END.test(rest)) add(different)
    else if (!tail) add(compare({ ...change, isOnly: isOnly(end) }, target, asked))
    else if (!used.aux && isPlain(used) && NEEDED.has(asked.pattern) && !isPlain(needed) && isOnly(end) && !canDoWithout(needed, used, asked, target.before)) add({ result: 'wrong', note: `${usedText} That leaves out ${name}, “${asked.patternMeaning}”: it needs ${aForm(needed)} ${neededText}.` })
    else add(different)
  }
  const order = ['fine', 'wrong', 'different']
  return verdicts.sort((a, b) => order.indexOf(a.result) - order.indexOf(b.result))[0] ?? null
}

const PARTICLES = '(?:から|まで|より|[はわがおにでへえとも])'
/** For a pattern of a noun and a Particle, such as 野菜を: the learner's own Particle after that noun. */
function otherParticle(reply: string, { ja }: Asked): string | null {
  for (const piece of ja.split(/[【】]/).filter((_, i) => i % 2 === 1)) {
    const parts = rubyParts(piece.replace(PARTICLE, '$1'))
    const text = parts.map((part) => part.text).join('')
    const noun = /^(.*[^ぁ-ん])([ぁ-ん]{1,3})$/u.exec(text)
    if (!noun) continue
    const match = new RegExp(`${source(cut(parts, 0, noun[1].length))}(${PARTICLES})`, 'u').exec(reply)
    if (match && plain(noun[2]) !== match[1]) {
      const used = { わ: 'は', お: 'を', え: 'へ' }[match[1]] ?? match[1]
      return `You used ${used} after ${noun[1]}. ${NOT_A_MISTAKE} The real sentence uses ${text}.`
    }
  }
  return null
}

/** Another Word in the Target Pattern: 借りてもいいですか for 使ってもいいですか, or 取られました for 盗まれました. */
function otherWord(reply: string, { form: needed, main, tail }: Target, asked: Asked, { words, rules }: SayItGrammar): string | null {
  // The past or the dictionary form of another Word is no sign of the pattern.
  if (!tail && !needed.aux && !needed.kind) return null
  const found = findWords(reply, words, rules, () => null).find(
    (hit) => hit.key !== main.key && hit.forms.some((form) => sameForm(needed, form) && needed.polite === form.polite) && new RegExp(`^${source(tail)}`, 'u').test(reply.slice(hit.end)),
  )
  return found ? `You used another Word with ${bare(asked.patternName)}: ${reply.slice(found.start, found.end)}. ${NOT_A_MISTAKE}` : null
}

/** The reply as the learner typed it, cut around the characters start to end of the plain text. */
function markedAt(response: string, start: number, end: number) {
  const chars = [...response]
  const lengths = chars.map((_, i) => plain(chars.slice(0, i + 1).join('')).length)
  const from = Math.max(0, lengths.findIndex((length) => length > start))
  const found = lengths.findIndex((length) => length >= end)
  const to = found < 0 ? chars.length : found + 1
  return { start: chars.slice(0, from).join(''), wrong: chars.slice(from, to).join(''), end: chars.slice(to).join('') }
}

/** なさい is neither polite nor casual. */
const HAS_POLITE = /なさい|です|ます|まし[たてょ]|ません|でし[たょ]|ください|下さい/
const POLITE_WORDS = /(?:です|でした|でしょう|ます|ました|ません|ませんでした|ましょう)(?=(?:けれど|けど|から|もん|って|っけ|ので|[かねよなわさぞのがし])*$)/

/** The end of a reply that is in the other style, or null. A reply with both styles is not clear, so it is no mistake. */
function wrongStyle(reply: string, { style }: Asked, { words, rules }: SayItGrammar): { start: number; end: number } | null {
  if (styleOf(reply) === style) return null
  if (style === 'casual') {
    const match = POLITE_WORDS.exec(reply)
    return match && { start: match.index, end: match.index + match[0].length }
  }
  if (HAS_POLITE.test(reply)) return null
  const last = findWords(reply, words, rules, () => null).at(-1)
  return { start: last && END.test(reply.slice(last.end)) ? last.start : reply.length - 1, end: reply.length }
}

/** How the Target Pattern is built, step by step: 使う → 使って → 使ってもいい. Empty for a pattern without a Word, such as 私の. */
export function sayItSteps(asked: Pick<Asked, 'ja'> & Naming, grammar: SayItGrammar): FormStep[] {
  const target = targetsOf(asked, grammar).find((t) => t !== null)
  // じゃありません is the negative of だ, not of ある.
  if (!target || asked.pattern === 'de-wa-arimasen-ja-nai') return []
  const { main, form, notation, tail } = target
  const forms = wordForms(main.key, grammar.words, grammar.rules)
  // A Word that the sentence has in kana stays in kana.
  const inKana = !/\p{sc=Han}/u.test(notation)
  const text = ({ kanji, kana }: WordForm) => (inKana ? kana : wordWithParenReading(kanji, kana))
  const name = (f: WordForm) => formLabel(formName(f))
  const steps: FormStep[] = [{ words: [text(forms[0])], caption: name(forms[0]) }]
  const add = (word: string, caption: string) => {
    if (steps.at(-1)!.words[0] !== word) steps.push({ words: [word], caption })
  }
  const verb = form.aux && forms.find((f) => f.aux === form.aux && !f.kind && !f.polite && !f.negative && !f.past)
  if (verb && name(verb) !== name(form)) add(text(verb), name(verb))
  add(notation, name(form))
  if (tail) add(notation + tail, `${name(form)} + ${sayItText(tail)}`)
  return steps
}

export function gradeSayIt(response: string, asked: Asked, grammar: SayItGrammar): SayItGrade {
  const grade = gradeAllWays(response, asked, grammar)
  // A sentence that AI wrote is not a real one (issue #227).
  return asked.source === 'ai' ? { ...grade, note: grade.note.replaceAll('real sentence', 'example sentence') } : grade
}

function gradeAllWays(response: string, asked: Asked, grammar: SayItGrammar): SayItGrade {
  const { tried: _, ...own } = gradeWith(response, asked, grammar)
  if (own.result === 'correct' || !asked.same) return own
  const { name, ways } = asked.same
  const grades = ways.map((way) => ({ way, ...gradeWith(response, { ...asked, others: [], ja: way.ja, pattern: way.pattern ?? '', patternName: way.name }, grammar) }))
  const same = grades.find((grade) => grade.result === 'correct')
  if (same) return { result: 'correct', note: `You used ${same.way.name}. In this sentence it says the same as ${name}.${matchesAll(plain(response), same.way.ja) ? '' : ' The other words differ from the real sentence.'}` }
  const wrong = own.result !== 'wrong' && grades.find((grade) => grade.result === 'wrong' && grade.tried)
  return wrong ? { result: 'wrong', style: wrong.style, note: wrong.note, marked: wrong.marked } : own
}

/** Grades a reply by one pattern in the sentence. tried: the reply has the words of that pattern. */
function gradeWith(response: string, asked: Asked, grammar: SayItGrammar): SayItGrade & { tried?: boolean } {
  const check = checkSayIt(response, asked)
  if (check.result === 'correct') return check
  const reply = plain(response)
  const targets = targetsOf(asked, grammar)
  const verdicts = targets.map((target) => target && judge(reply, target, asked, grammar))
  if (targets.every((target) => !target)) {
    const note = otherParticle(reply, asked)
    return note ? { result: 'different', note } : check
  }
  const close = isClose(reply, asked.ja)
  const wrong = close && verdicts.find((v) => v?.result === 'wrong')
  if (wrong) return { result: 'wrong', note: wrong.note, marked: markedAt(response, wrong.start!, wrong.end!), tried: wrong.tried }
  const different = verdicts.find((v) => v && v.result !== 'fine')
  if (different) return { result: 'different', note: different.note }
  if (close && verdicts.length && verdicts.every((v) => v?.result === 'fine')) {
    const style = wrongStyle(reply, asked, grammar)
    if (!style) return { result: 'correct', note: 'The grammar is correct. The other words differ from the real sentence.' }
    const last = verdicts.at(-1)!
    const other = asked.style === 'polite' ? 'casual' : 'polite'
    // The pattern ends the sentence, so its Form is the reason.
    if (last.style && END.test(reply.slice(last.end))) return { result: 'wrong', style: true, note: `The pattern is right, but this is ${other} Japanese. ${last.style}`, marked: markedAt(response, last.start!, last.end!), tried: true }
    return { result: 'wrong', style: true, note: `The pattern is right, but your sentence ends in ${other} Japanese. The question asks for ${asked.style}.`, marked: markedAt(response, style.start, style.end), tried: true }
  }
  const another = targets.length === 1 && verdicts[0] === null && targets[0] && otherWord(reply, targets[0], asked, grammar)
  return another ? { result: 'different', note: another } : check
}
