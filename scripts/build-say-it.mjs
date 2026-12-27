// Builds the questions of Say It (issue #213) from Tatoeba, under ADR 0006.
//   npm run build-say-it                      (uses the cached Tatoeba export)
//   npm run build-say-it -- --refresh         (downloads the latest Tatoeba export first)
//   npm run build-say-it -- --pattern te-mo-ii (prints the questions of these Grammar Patterns, and writes nothing)
// 1. Reads each sentence of 8 to 40 characters that a native speaker owns and nobody marks as not OK, with its English, and every
//    trusted Japanese sentence that translates the same English. This step is cached, so that a change to a filter runs in seconds.
// 2. Finds the Grammar Patterns of each sentence with their `match`, and gives the sentence to one of them, its Target Pattern: the rarest first,
//    so that a rare pattern does not lose its only sentence to a common one.
// 3. Marks the Target Pattern together with the word it stands on, and adds the readings and the style.
// 4. Adds the main words with the meaning that each has in the sentence (main-words.mjs), from JMdict.
// 5. Leaves out each question that failed the AI check (say-it-check.mjs), and takes the next sentence for it.
// Writes data/say-it/<level>.json and scripts/say-it-report.md. The same export gives the same output.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readDir } from './build-grammar-sentences.mjs'
import { download, lines, loadTrust } from './build-sentences.mjs'
import { loadJmdict } from './check-words.mjs'
import { loadSwap, writeWays } from './interchangeable.mjs'
import { LEVELS, readPatterns } from './jlpt-patterns.mjs'
import { makeWordsOf } from './main-words.mjs'
import { readNumber } from './number-reading.mjs'
import { makeTokenizer, tokenKana } from './reading.mjs'
import { dropper, readStore } from './say-it-check.mjs'
import { writeHints } from './say-it-hints.mjs'
import { asSentence, readWritten } from './say-it-written.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'data', 'say-it')
const reportPath = join(root, 'scripts', 'say-it-report.md')
const tatoebaDir = join(root, 'scripts', '.cache', 'tatoeba')
const pairsPath = join(tatoebaDir, 'say-it-pairs.json')
export const MIN_LENGTH = 8
export const MAX_LENGTH = 40
/** Enough that two sessions rarely ask the same sentence, and small enough to load all levels at once. */
const PER_PATTERN = 30
/** The report names the patterns with fewer sentences, and AI-written ones fill up to this number. */
export const FEW = 10

const KANJI = /[\p{Script=Han}々]/u
/** Quotes and brackets: a quoted sentence has its own style, and brackets hold the readings in the data. */
const BRACKETS = /[()（）「」『』【】⟨⟩[\]"“”]/g
/** kuromoji reads these in a way that a learner does not expect. */
const READ_AS = {
  この間: 'このあいだ', 町中: 'まちじゅう', 洗面所: 'せんめんじょ', 時の間: 'じのあいだ', 日本: 'にほん', 日本人: 'にほんじん', 米: 'こめ', 白髪: 'しらが', 何時: 'なんじ', 何分: 'なんぷん', 夜中: 'よなか', 大勢: 'おおぜい', 鶏肉: 'とりにく', 啄木鳥: 'きつつき', 稲妻: 'いなずま',
  山道: 'やまみち', 港町: 'みなとまち',
  目と: 'めと', 仏: 'ほとけ', 甲: 'こう', 角: 'かど', 朝: 'あさ', 奴: 'やつ',
}
/** What a learner plays, not flicks: 弾く is ひく. */
const INSTRUMENT = /ギター|ピアノ|バイオリン|ヴァイオリン|チェロ|オルガン|楽器|曲|ショパン|ベートーベン|モーツァルト|三味線|琴/

// ---- Pure logic (exported for tests) ----

const FOUR_SEVEN_NINE = { 四: 'よ', '4': 'よ', '４': 'よ', 七: 'しち', '7': 'しち', '７': 'しち', 九: 'く', '9': 'く', '９': 'く' }

/** The kana of token i. kuromoji guesses between two readings of one spelling, and these guesses are often wrong. */
function kanaOf(ja, tokens, i, surface) {
  const t = tokens[i]
  const start = t.word_position - 1
  const [before, after] = [ja.slice(0, start), ja.slice(start + surface.length)]
  const next = tokens[i + 1]?.surface_form ?? ''
  if (surface === '何' && /^(?:だ|です|でし|でも|の|な[のん]|て|と(?!何))/.test(after)) return 'なん'
  // As in readTokens of build-sentences.mjs: 会を行って is おこなって, 駅に行って is いって.
  if (surface === '行っ') return /[^道]を$/.test(before) && !after.startsWith('たり') ? 'おこなっ' : 'いっ'
  // 専門家 is one token, so 家 alone is a house, except after a noun such as 努力.
  if (surface === '家' && !/(?:政治|専門|小説|芸術|音楽|建築|写真|評論)$/.test(before) && (/^[にへをが]/.test(after) || !(tokens[i - 1]?.pos === '名詞' && ['一般', 'サ変接続', '形容動詞語幹'].includes(tokens[i - 1].pos_detail_1)))) return 'いえ'
  // 病気の間に and この間 are あいだ, いつの間に is ま.
  if (surface === '間' && (before.endsWith('の') || ['動詞', '助動詞', '形容詞'].includes(tokens[i - 1]?.pos)) && !/(?:いつの|という)$/.test(before)) return 'あいだ'
  // Money, except beside another metal and in the price of gold.
  if (surface === '金' && (t.pos_detail_1 === '一般' || t.reading === 'キム')) return /[銀鉄鉛]|金の(?:値段|価格|相場)/.test(ja) ? 'きん' : 'かね'
  // そんな風に is ふう; the wind is かぜ.
  if (surface === '風' && /(?:[こそあど]んな|という|[こそあど]ういう)$/.test(before)) return 'ふう'
  // 晴れ後曇り.
  if (surface === '後' && /(?:晴れ|雨|曇り|雪)$/.test(before)) return 'のち'
  // kuromoji splits 今夜遊びに into 今 and 夜遊び.
  if (surface === '夜遊び' && before.endsWith('今')) return 'やあそび'
  if (surface === '後' && /^に(?:戻|引)/.test(after)) return 'あと'
  // その後 is そのご, but その後で is そのあとで.
  if (surface === '後' && (t.reading === 'ノチ' || (t.pos_detail_1 !== '接尾' && /^[でにはかを]/.test(after)))) return 'あと'
  if (surface === '他' && (tokens[i + 1]?.pos !== '名詞' || (next === 'の' && !before.endsWith('その')))) return 'ほか'
  if (surface === '方' && /(?:どんな|ともあろう)$/.test(before)) return 'かた'
  // Only 罰が当たる, a punishment from heaven, is ばち.
  if (surface === '罰' && !/^[がは]?(?:当|あ)た/.test(after)) return 'ばつ'
  if (surface === '行' && t.pos === '名詞') return 'ぎょう'
  if (surface === 'その後' && after.startsWith('で')) return 'そのあと'
  if (surface === '次' && t.reading === 'ジ' && !/^(?!何|誰|私|彼)\p{Script=Han}/u.test(after)) return 'つぎ'
  // kuromoji takes these for a prefix or a suffix, and then reads them as in a compound: 今あまり, 一日中船に, 一番上.
  if (surface === '今' && next.startsWith('学期')) return 'こん'
  if (surface === '今' && t.reading === 'コン' && next !== '夜遊び') return 'いま'
  if (surface === '水' && t.reading === 'スイ' && /^[はがをにでも]/.test(after)) return 'みず'
  if (surface === '船' && t.reading === 'セン') return 'ふね'
  if (surface === '親' && t.reading === 'シン' && !KANJI.test(after[0] ?? '')) return 'おや'
  if (surface === '兄' && t.reading === 'ケイ' && !KANJI.test(before.at(-1) ?? '') && !KANJI.test(after[0] ?? '')) return 'あに'
  if (surface === '人' && t.reading === 'ジン' && after.startsWith('のせい')) return 'ひと'
  if (surface === '車' && t.reading === 'シャ' && /^[はがをにでもの、。]/.test(after) && !/[\p{sc=Han}ァ-ヶー]$/u.test(before)) return 'くるま'
  if (/^[上下]$/.test(surface) && /(?:一番|つ)$/.test(before)) return surface === '上' ? 'うえ' : 'した'
  if (surface === '中' && /(?:日本|世界|町|街|国|今日)$/.test(before)) return 'じゅう'
  if (surface === '人' && /料理$/.test(before)) return 'にん'
  if (surface === '大' && next.startsWith('助かり')) return 'おお'
  if (surface === '者' && /(?:人気|正直|幸せ|たる|ともあろう)$/.test(before)) return 'もの'
  if (surface === '物' && /洗濯$/.test(before)) return 'もの'
  // 読み辛い.
  if (surface.startsWith('辛') && tokens[i - 1]?.pos === '動詞' && tokens[i - 1].conjugated_form === '連用形') return tokenKana({ ...t, surface_form: surface }).replace(/^(?:つら|から)/, 'づら')
  if (surface === '雨' && t.reading === 'ウ' && !KANJI.test(before.at(-1) ?? '')) return 'あめ'
  if (surface === '入ろう') return 'はいろう'
  if (surface === '供' && before.endsWith('お')) return 'とも'
  if (surface === '夜' && after.startsWith('が明け')) return 'よ'
  if (surface === '実' && /^(?:を言う|は)/.test(after)) return 'じつ'
  if (surface === '所' && t.pos === '名詞' && t.reading === 'ショ' && !KANJI.test(before.at(-1) ?? '')) return 'ところ'
  if (surface === '辺' && /[こそあど]の$/.test(before)) return 'へん'
  if (surface === '頃' && before.endsWith('いつ')) return 'ごろ'
  if (surface === '日' && after.startsWith('ごと')) return 'ひ'
  if (surface === '年' && /^に(?:数|何|[一二三四五六1-6１-６])/.test(after) && !/[\d０-９一二三四五六七八九十毎]$/.test(before)) return 'ねん'
  if (surface === '来る' && !/^(?:[\d０-９]|.?月|.?日)/.test(after)) return 'くる'
  if (surface === '怒りっぽい' || (surface === '怒り' && after.startsWith('っぽ'))) return surface.replace('怒', 'おこ')
  const { basic_form: verb } = t
  if (verb === '来る' && t.reading.startsWith('キタラ')) return 'こら'
  if (verb === '来る' && (surface === '来ん' || (surface === '来' && next === 'よう'))) return surface.replace('来', 'こ')
  if (verb === '空く' && /[腹なか]が?$/.test(before)) return surface.replace('空', 'す')
  if (verb === '開く' && t.reading.startsWith('ヒラ') && /店|館|銀行|郵便局|デパート|スーパー/.test(before)) return surface.replace('開', 'あ')
  if (verb === '描く' && /絵|漫画/.test(ja)) return surface.replace('描', 'か')
  if (verb === '降りる' && surface === '降り' && next === 'そう' && /[雨雪]/.test(before)) return 'ふり'
  // 聞くに堪えない. 寒さがこたえる is written in kana.
  if (surface === '降ろ' && /[雨雪]が$/.test(before)) return 'ふろ'
  if (verb === '堪える' && /に[はも]?(?:十分)?$/.test(before)) return tokenKana({ ...t, surface_form: surface }).replace(/^こた/, 'た')
  if (verb === '放す') return surface.replace('放', 'はな')
  if (['弾く', '弾ける'].includes(t.basic_form) && INSTRUMENT.test(ja)) return tokenKana({ ...t, surface_form: surface }).replace(/^はじ/, 'ひ')
  if (t.pos_detail_1 === '数' && next.startsWith('時') && FOUR_SEVEN_NINE[surface]) return FOUR_SEVEN_NINE[surface]
  return READ_AS[surface] ?? tokenKana({ ...t, surface_form: surface })
}

/** A number and its counter that sound different together: kuromoji reads 一人 as いち and にん. */
const COUNTED = { 一人: 'ひとり', 二人: 'ふたり', 一歩: 'いっぽ', 一回: 'いっかい', 一杯: 'いっぱい', 一本: 'いっぽん', 一匹: 'いっぴき', 一冊: 'いっさつ' }
const inKanji = (text) => text.replace('１', '一').replace('２', '二')

const NUMERAL = /^[\d０-９一二三四五六七八九十]+$/

/** The kana of each number and its counter that number-reading.mjs knows, by the place of the token. */
function numbersOf(ja, tokens) {
  const out = new Map()
  for (const [i, t] of tokens.entries()) {
    const counter = tokens[i + 1]
    // 7時 has its reading in kanaOf. 2、3日 is にさんにち, not みっか.
    if (t.pos_detail_1 !== '数' || counter?.pos_detail_2 !== '助数詞' || (tokens[i - 1]?.surface_form === '、' && tokens[i - 2]?.pos_detail_1 === '数')) continue
    if (EVEN_COUNTERS.includes(counter.surface_form) && t.surface_form.length === 1) continue
    const kana = readNumber(t.surface_form, counter.surface_form, ja.slice(counter.word_position - 1 + counter.surface_form.length))
    if (kana) out.set(i, kana[0]).set(i + 1, kana[1])
  }
  return out
}

/** The tokens of a sentence with their places and their kana. */
export function tokensOf(ja, tokenize) {
  const tokens = []
  for (const t of tokenize(ja)) {
    // kuromoji takes 15 for two numbers.
    if (t.pos_detail_1 === '数' && NUMERAL.test(t.surface_form) && tokens.at(-1)?.pos_detail_1 === '数' && NUMERAL.test(tokens.at(-1).surface_form)) {
      const { surface_form, reading, ...last } = tokens.pop()
      const both = surface_form + t.surface_form
      tokens.push({ ...last, surface_form: both, basic_form: both, reading: reading + t.reading, pronunciation: reading + t.reading })
      continue
    }
    const last = tokens.at(-1)
    const both = last && last.surface_form + t.surface_form
    const kana = both && t.pos_detail_2 === '助数詞' && COUNTED[inKanji(both)]
    if (kana && tokens.at(-2)?.pos_detail_1 !== '数') {
      tokens[tokens.length - 1] = { ...last, surface_form: both, basic_form: both, pos_detail_1: '一般', reading: kana, pronunciation: kana }
    // kuromoji takes 勝てっこない for the noun 勝 and てる.
    } else if (both === '勝てっ') {
      tokens[tokens.length - 1] = { ...t, surface_form: both, basic_form: '勝てる', reading: 'カテッ', pronunciation: 'カテッ', word_position: last.word_position }
    } else tokens.push(t)
  }
  const counted = numbersOf(ja, tokens)
  return tokens.map((t, i) => {
    const start = t.word_position - 1
    const surface = ja.slice(start, start + t.surface_form.length)
    return {
      start,
      end: start + surface.length,
      surface,
      kana: counted.get(i) ?? kanaOf(ja, tokens, i, surface),
      // は is は in kana but "wa" in romaji.
      sound: t.pronunciation,
      basic: t.basic_form,
      pos: t.pos,
      detail: t.pos_detail_1,
      conjugated: t.conjugated_form,
      // トム and 田中 have no meaning to show.
      isName: t.pos_detail_2 === '人名',
      // A number without a sure reading: 数日, 1895年 or the 2 of 2、3日.
      isUnsureNumber: t.pos_detail_1 === '数' && !counted.has(i) && !(EVEN_COUNTERS.includes(tokens[i + 1]?.surface_form) && surface.length === 1),
      isCounter: tokens[i - 1]?.pos_detail_1 === '数' && t.pos_detail_2 === '助数詞',
    }
  })
}

const POLITE = ['です', 'ます', 'すみません', 'すいません']
const isPolite = (t) => POLITE.includes(t.basic) || ['ください', '下さい'].includes(t.surface)
/** A word that only ends the word before it, or joins it to the next one. */
const isDependent = (t) => ['助詞', '助動詞'].includes(t.pos) || ['接尾', '非自立'].includes(t.detail)

/** 'polite' or 'casual' by the end of the sentence. Null when the sentence mixes both, so that the question can name one. */
export function styleOf(tokens) {
  let end = tokens.length
  while (end > 0 && (tokens[end - 1].pos === '記号' || isDependent(tokens[end - 1]))) end--
  // The last word itself: ください stands alone in 水をください.
  const last = tokens.slice(Math.max(0, end - 1))
  if (last.some(isPolite)) return 'polite'
  return tokens.some(isPolite) ? null : 'casual'
}

/**
 * The part of the sentence that shows the pattern in its Form: the fixed words of the pattern, the word that they stand on, and the
 * whole ending. もいい in 使ってもいいですか gives 使ってもいい, and ことができ in 読むことができました gives 読むことができました.
 */
export function targetOf(tokens, [start, end]) {
  let i = tokens.findIndex((t) => t.end > start)
  let j = tokens.findLastIndex((t) => t.start < end)
  while (i > 0 && isDependent(tokens[i]) && tokens[i - 1].pos !== '記号') i--
  if (i > 0 && ['する', 'できる'].includes(tokens[i].basic) && tokens[i - 1].detail === 'サ変接続') i--
  if (i > 0 && tokens[i - 1].pos === '接頭詞') i--
  for (; j + 1 < tokens.length; j++) {
    const next = tokens[j + 1]
    const politePast = next.basic === 'です' && tokens[j].surface === 'ん' && tokens[j - 1]?.basic === 'ます'
    const isEnding = (next.pos === '助動詞' && (!['です', 'だ'].includes(next.basic) || politePast)) || (next.pos === '動詞' && next.detail === '接尾')
    const joins = /^(?:連用|未然|仮定)/.test(tokens[j].conjugated) && next.detail === '接続助詞' && /^(?:て|で|ば|ちゃ|じゃ)$/.test(next.surface)
    if (!isEnding && !joins) break
  }
  return [tokens[i].start, tokens[j].end]
}

/** The targets of all marked parts, in order; parts that touch or overlap are one. */
export function targetsOf(tokens, ranges) {
  const out = []
  for (const [start, end] of ranges.map((range) => targetOf(tokens, range)).sort((a, b) => a[0] - b[0])) {
    const last = out.at(-1)
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else out.push([start, end])
  }
  return out
}

/**
 * The sentence with its readings and its target in one text: この自転車(じてんしゃ)を【使(つか)ってもいい】ですか。
 * は(わ) and へ(え) are the Particles that sound different from their kana. src/engine/sayIt.ts reads this text.
 */
export function notate(tokens, targets = [], align) {
  const starts = new Set(targets.map(([start]) => start))
  const ends = new Set(targets.map(([, end]) => end))
  return tokens
    .map(({ start, end, surface, kana, sound }) => {
      const particle = { は: ['ワ', 'わ'], へ: ['エ', 'え'] }[surface.at(-1)]
      const text = KANJI.test(surface) || /[\d０-９]/.test(surface) ? align(surface, kana) : surface
      const read = particle && sound?.endsWith(particle[0]) ? `${text}(${particle[1]})` : text
      return `${starts.has(start) ? '【' : ''}${read}${ends.has(end) ? '】' : ''}`
    })
    .join('')
}

/** Counters that never change the sound of the number: いちまい, but いっぷん and みっか. kuromoji reads a number and its counter apart. */
const EVEN_COUNTERS = ['時', '時間', '度', '番', '枚', '台', '円', 'つ']

/** Sex, suicide, drugs and crude words have no place on a site for every learner. Milder cases, such as an insult, are for the AI check (say-it-check.mjs). */
const UNSUITED = [
  /\b(?:sex(?:y|ual(?:ly)?|uality)?|nudes?|naked|porn\w*|prostitut\w*|whores?|sluts?|rap(?:ed?|ists?|ing)|virgin(?:ity)?|penis|vagina\w*|breasts?|boobs?|masturbat\w*|orgasms?|erections?|condoms?|menstruat\w*|fuck\w*|(?:bull)?shit\w*|bitch\w*|bastards?|assholes?|piss\w*|farts?|farted|suicid\w*|kill(?:ed)? (?:your|him|her|my|them)sel\w*|heroin|cocaine|marijuana|nigger\w*|fag(?:got)?s?|retard\w*|hentai|erotic\w*|brothels?|incest|furry|undershirt|underwear)\b/i,
  /セックス|セクシー|おっぱい|巨乳|ちんこ|ちんぽ|チンコ|まんこ|オナニー|生理(?!学|的)|売春|遊女|風俗嬢|強姦|レイプ|童貞|処女|自殺|糞|うんこ|うんち|おなら|勃起|精子|避妊|コンドーム|大麻|覚醒剤|ヘロイン|コカイン|変態|ケモナー|下着/,
]
export const isUnsuited = (ja, en) => UNSUITED[0].test(en) || UNSUITED[1].test(ja)

/** Why a sentence gives no question, or null. lastResort: the pattern has too few better sentences, so quotes, a second sentence and a number with a sure reading are fine. */
export function dropReason(ja, tokens, lastResort = false) {
  if (/[()（）【】⟨⟩[\]]/.test(ja)) return 'has brackets'
  if (!lastResort && ja.search(BRACKETS) >= 0) return 'has quotes'
  if (!lastResort && /[。！？!?…].*[\p{L}\p{N}]/u.test(ja)) return 'is more than one sentence'
  const hasHardNumber = /[\d０-９]{2}|[一二三四五六七八九]十|十[一二三四五六七八九]/.test(ja) || tokens.some((t) => t.isCounter && !EVEN_COUNTERS.includes(t.surface))
  if (hasHardNumber && (!lastResort || tokens.some((t) => t.isUnsureNumber))) return 'has a number that kuromoji misreads'
  if (tokens.some((t) => KANJI.test(t.kana) || (t.basic === '*' && /^\p{Script=Hiragana}{4,}$/u.test(t.surface)))) return 'has a word that kuromoji does not know'
  // お金は + いりません: kuromoji takes it for 入る.
  if (/[^にへが]はいりません/.test(ja)) return 'has a word that kuromoji misreads'
  if (/[A-Za-zＡ-Ｚａ-ｚ]/.test(ja)) return 'has Latin letters'
  if (!styleOf(tokens)) return 'mixes polite and casual'
  return null
}

/**
 * Gives each sentence to one pattern. found: slug → the sentences that match it, the best first. The pattern with the fewest sentences chooses first.
 * build(slug, sentence, lastResort) returns a question, or null when the sentence does not fit; keyOf(sentence): sentences with the same key are asked once.
 */
export function shareOut(found, build, keyOf, limit = PER_PATTERN) {
  const used = new Set()
  const questions = {}
  for (const slug of Object.keys(found).sort((a, b) => found[a].length - found[b].length || (a < b ? -1 : 1))) {
    questions[slug] = []
    for (const sentence of found[slug]) {
      if (questions[slug].length === limit) break
      const keys = keyOf(sentence)
      if (keys.some((key) => used.has(key))) continue
      const question = build(slug, sentence)
      if (!question) continue
      questions[slug].push(question)
      for (const key of keys) used.add(key)
    }
  }
  // A pattern with too few takes the sentences that the rules refuse at first. The AI check sees them too.
  for (const slug of Object.keys(found).filter((s) => questions[s].length && questions[s].length < Math.min(FEW, limit))) {
    for (const sentence of found[slug]) {
      const keys = keyOf(sentence)
      if (keys.some((key) => used.has(key))) continue
      const question = build(slug, sentence, true)
      if (!question) continue
      for (const key of keys) used.add(key)
      if (questions[slug].push(question) === Math.min(FEW, limit)) break
    }
  }
  // A pattern that got nothing takes one sentence that the rules above refuse: a quote, or the sentence of another pattern.
  for (const slug of Object.keys(found).filter((s) => !questions[s].length)) {
    for (const sentence of found[slug]) {
      const question = build(slug, sentence, true)
      if (question && questions[slug].push(question) === FEW) break
    }
  }
  return questions
}

/** Fills the patterns with fewer than FEW questions with AI-written sentences (issue #227), in the order of their file. */
export function fillUp(questions, written, build) {
  for (const { pattern, ...sentence } of written) {
    if ((questions[pattern]?.length ?? 0) >= FEW) continue
    const question = build(pattern, sentence)
    if (question) (questions[pattern] ??= []).push(question)
  }
}

/** Adds to each Japanese sentence its English, the lowest ID first, and the other Japanese sentences of the same English. */
export function pairUp({ japanese, links, english }) {
  const enOf = new Map()
  const jaOf = new Map()
  for (const [jpn, eng] of [...links].sort((a, b) => a[1] - b[1])) {
    const en = english.get(eng)
    if (!en || !japanese.has(jpn)) continue
    if (!enOf.has(jpn)) enOf.set(jpn, en)
    if (!jaOf.has(en)) jaOf.set(en, new Set())
    jaOf.get(en).add(jpn)
  }
  return [...enOf]
    .filter(([id]) => [...japanese.get(id)].length >= MIN_LENGTH && [...japanese.get(id)].length <= MAX_LENGTH)
    .map(([id, en]) => {
      const ja = japanese.get(id)
      const others = [...new Set([...jaOf.get(en)].map((other) => japanese.get(other)))].filter((text) => text !== ja).sort()
      return { id, ja, en, others }
    })
    // The shortest first, because the learner types the whole sentence; then the lowest ID.
    .sort((a, b) => a.ja.length - b.ja.length || a.id - b.id)
}

const POLITE_END = /(?:です|でした|でしょう|ます|ました|ません|ましょう|ください|下さい)[^\p{Script=Han}]{0,3}$/u

/** The sentences with one polite and one casual in turn, each in their order: the short sentences alone are nearly all casual. */
export function takeTurns(sentences) {
  const polite = sentences.filter(({ ja }) => POLITE_END.test(ja))
  const casual = sentences.filter(({ ja }) => !POLITE_END.test(ja))
  return Array.from({ length: Math.max(polite.length, casual.length) }, (_, i) => [polite[i], casual[i]]).flat().filter(Boolean)
}

// ---- Script ----

/** The pairs of the cached export. Reading the export takes most of the time, so the result is stored next to it, with the files it came from. */
export async function readPairs() {
  const files = ['eng_sentences.tsv.bz2', 'jpn-eng_links.tsv.bz2', 'jpn_sentences_detailed.tsv.bz2', 'user_languages.tar.bz2', 'users_sentences.csv']
  const sources = [...files.map((file) => join(tatoebaDir, file)), fileURLToPath(import.meta.url)].map((file, i) => (i < files.length ? `${statSync(file).size}:${statSync(file).mtimeMs}` : pairUp.toString())).join('|')
  if (existsSync(pairsPath)) {
    const cached = JSON.parse(readFileSync(pairsPath, 'utf8'))
    if (cached.sources === sources) return cached.pairs
  }
  const trust = await loadTrust()
  const japanese = new Map()
  for await (const line of lines('jpn')) {
    const [id, , text, user] = line.split('\t')
    if (!trust.reason({ id: Number(id), user })) japanese.set(Number(id), text)
  }
  const links = []
  for await (const line of lines('links')) {
    const link = line.split('\t').map(Number)
    if (japanese.has(link[0])) links.push(link)
  }
  const wanted = new Set(links.map(([, eng]) => eng))
  const english = new Map()
  for await (const line of lines('eng')) {
    const [id, , text] = line.split('\t')
    if (wanted.has(Number(id))) english.set(Number(id), text)
  }
  const pairs = pairUp({ japanese, links, english })
  writeFileSync(pairsPath, JSON.stringify({ sources, pairs }))
  return pairs
}

/** The site's own search for the words of a pattern in a sentence, and its furigana. */
export async function loadSite() {
  // The search reads content/ from the working folder.
  process.chdir(root)
  const { runnerImport } = await import('vite')
  const load = async (file) => (await runnerImport(join(root, 'src', file), { configFile: false, logLevel: 'error', resolve: { alias: [{ find: '@/data', replacement: join(root, 'data') }, { find: '@', replacement: join(root, 'src') }] } })).module
  const [{ highlightOf }, { wordWithParenReading }] = await Promise.all([load('features/grammar/highlight.ts'), load('engine/furigana.ts')])
  return { highlightOf, align: wordWithParenReading }
}

/** Words that have the text of a Grammar Pattern by chance, such as だけ in いただける. */
const NOT_THE_PATTERN = new Set(['素晴らしい', 'すばらしい', '可愛らしい', 'いやらしい', '愛らしい', 'かわいらしい', 'いただける', 'やけど', 'ごめんなさい', 'さえずる', 'さえずり', 'さえぎる', 'おさえる', 'おおきに', 'だいたい', '何時の間にか', 'こそこそ', '根こそぎ', '気味が悪い', '頑として', '時として', 'できるだけ'])

/** build(pattern, sentence) → a question, or null; the reasons are counted in `drops`. */
export function makeBuilder({ tokenize, highlightOf, align, wordsOf = () => [], isDropped = () => false, drops = {} }) {
  const cache = new Map()
  const tokensFor = (ja) => cache.get(ja) ?? cache.set(ja, tokensOf(ja, tokenize)).get(ja)
  return (pattern, { id, source, ja, en, others }, lastResort) => {
    const tokens = tokensFor(ja)
    // Counted at the first try.
    const drop = (why) => lastResort || (drops[why] = (drops[why] ?? 0) + 1)
    const reason = isUnsuited(ja, en) ? 'is not suited for every learner' : dropReason(ja, tokens, lastResort)
    if (reason) {
      drop(reason)
      return null
    }
    const match = pattern.re.exec(ja)
    if (!match) {
      drop('does not have the pattern')
      return null
    }
    const whole = [match.index, match.index + match[0].length]
    if (tokens.some((t) => NOT_THE_PATTERN.has(t.basic) && t.start <= whole[0] && t.end >= whole[1] && t.surface !== match[0])) {
      drop('has the pattern only inside another word')
      return null
    }
    // The match proves that the pattern is there; the highlight names its words. One outside the match is another word.
    const words = highlightOf(pattern, ja).filter(([start, end]) => start < whole[1] && end > whole[0])
    const marked = words.length ? words : [whole]
    const targets = targetsOf(tokens, marked)
    const question = {
      ...(source === 'ai' ? { source, id } : { tatoeba: id }),
      pattern: pattern.slug,
      style: styleOf(tokens),
      en,
      ja: notate(tokens, targets, align),
      others: others.map((text) => notate(tokensFor(text), [], align)),
      words: wordsOf(tokens, en, marked),
    }
    if (isDropped(question)) {
      drop('failed the AI check')
      return null
    }
    return question
  }
}

function mainWordsReport(questions) {
  const words = questions.flatMap((q) => q.words).length
  return [`Main words (main-words.mjs): ${words} in ${questions.length} questions. ${questions.filter((q) => !q.words.length).length} questions have none, because no meaning could be proved or the only word is the answer.`]
}

function writeReport(patterns, questions, found, drops) {
  const writtenOf = (p) => (questions[p.slug] ?? []).filter((q) => q.source === 'ai').length
  const rows = (list) => list.map((p) => `| ${p.pattern} | ${p.slug} | ${found[p.slug]?.length ?? 0} | ${count(p) - writtenOf(p)} | ${writtenOf(p)} |`)
  const count = (p) => questions[p.slug]?.length ?? 0
  const table = (list) => ['| Grammar Pattern | Slug | Tatoeba sentences | Real questions | AI-written questions |', '|---|---|---|---|---|', ...rows(list)]
  const text = [
    '# Say It: questions for each Grammar Pattern',
    '',
    `Written by scripts/build-say-it.mjs. A pattern gets up to ${PER_PATTERN} questions, and each sentence has one Target Pattern. AI-written sentences (say-it-written.mjs) fill a pattern up to ${FEW} where real ones are too few.`,
    '',
    '| Level | Patterns | With a question | With fewer than ' + FEW + ' | Questions | Of these AI-written |',
    '|---|---|---|---|---|---|',
    ...LEVELS.map((level) => {
      const of = patterns.filter((p) => p.level === level)
      return `| ${level} | ${of.length} | ${of.filter(count).length} | ${of.filter((p) => count(p) < FEW).length} | ${of.reduce((sum, p) => sum + count(p), 0)} | ${of.reduce((sum, p) => sum + writtenOf(p), 0)} |`
    }),
    '',
    ...mainWordsReport(Object.values(questions).flat()),
    '',
    'Sentences that the build left out, counted once for each pattern that wanted them. A pattern with too few sentences still takes those with quotes, a second sentence or a number with a sure reading:',
    '',
    ...Object.entries(drops).sort((a, b) => b[1] - a[1]).map(([reason, n]) => `- ${n}: the sentence ${reason}`),
    '',
    `## Grammar Patterns with fewer than ${FEW} questions`,
    '',
    'Every pattern has a text search. A pattern with 0 Tatoeba sentences has none that a native speaker owns, with an English translation and 8 to 40 characters.',
    '',
    ...LEVELS.flatMap((level) => {
      const few = patterns.filter((p) => p.level === level && count(p) < FEW).sort((a, b) => count(a) - count(b))
      return [`- ${level}: ${few.length ? few.map((p) => `${p.pattern} (${count(p)})`).join(', ') : 'none'}`]
    }),
    ...LEVELS.flatMap((level) => ['', `## ${level}`, '', ...table(patterns.filter((p) => p.level === level).sort((a, b) => count(a) - count(b)))]),
  ]
  writeFileSync(reportPath, text.join('\n') + '\n')
}

async function main() {
  const args = process.argv.slice(2)
  const only = args.includes('--pattern') ? args.slice(args.indexOf('--pattern') + 1) : null
  download(args.includes('--refresh'))
  const patterns = readPatterns(readDir(join(root, 'content', 'grammar')))
  const [pairs, site, tokenize] = await Promise.all([readPairs(), loadSite(), makeTokenizer()])

  const bySlug = Object.fromEntries(patterns.map((p) => [p.slug, p]))
  const found = {}
  for (const { slug, re, exclude } of patterns.filter((p) => p.re && (!only || only.includes(p.slug)))) found[slug] = takeTurns(pairs.filter((s) => re.test(s.ja) && !exclude.includes(s.id)))
  const drops = {}
  const suruWords = Object.assign({}, ...['jmdict-common', 'words'].map((file) => JSON.parse(readFileSync(join(root, 'data', `${file}.json`), 'utf8'))))
  const wordsOf = makeWordsOf({ entries: loadJmdict().words, suruWords, pairs: pairs.map(({ ja, en }) => ({ tokens: tokensOf(ja, tokenize), en })), align: site.align })
  const build = makeBuilder({ ...site, tokenize, wordsOf, isDropped: dropper(readStore()), drops })
  const questions = shareOut(found, (slug, sentence, lastResort) => build(bySlug[slug], sentence, lastResort), (s) => [s.ja, s.en])
  // say-it-written.mjs keeps the rules of these sentences.
  fillUp(questions, readWritten().filter((s) => !only || only.includes(s.pattern)).map((s) => ({ pattern: s.pattern, ...asSentence(s) })), (slug, sentence) => build(bySlug[slug], sentence, true))

  if (only) {
    for (const [slug, list] of Object.entries(questions)) {
      console.log(`\n${bySlug[slug].pattern} (${slug}): ${found[slug].length} sentences, ${list.length} questions`)
      for (const q of list) console.log(`  ${q.style.padEnd(6)} ${q.ja}  ${q.en}${q.others.length ? `  (+${q.others.length})` : ''}`)
    }
    console.log('\nLeft out:', drops)
    return
  }
  mkdirSync(outDir, { recursive: true })
  for (const level of LEVELS) {
    const used = patterns.filter((p) => p.level === level && questions[p.slug]?.length).sort((a, b) => (a.slug < b.slug ? -1 : 1))
    const names = used.map((p) => `${JSON.stringify(p.slug)}:${JSON.stringify({ pattern: p.pattern, meaning: p.meaning })}`)
    const list = used.flatMap((p) => questions[p.slug]).map((q) => JSON.stringify(q))
    // One question per line: a rebuild gives a readable diff.
    writeFileSync(join(outDir, `${level.toLowerCase()}.json`), `{"patterns":{\n${names.join(',\n')}\n},"questions":[\n${list.join(',\n')}\n]}\n`)
    console.log(`${level}: ${list.length} questions for ${used.length} Grammar Patterns.`)
  }
  writeReport(patterns, questions, found, drops)
  writeWays(await loadSwap())
  writeHints(patterns)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
