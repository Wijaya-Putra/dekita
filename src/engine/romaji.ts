import { toHiragana } from './furigana'

// Converts romaji typed into the answer box to hiragana as-you-type, checking
// the 1-3 characters immediately before the cursor on every keystroke (so
// e.g. "wakaranakatta" becomes "わからなかった" progressively).

const REPLACE_1: Record<string, string> = {
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  '-': 'ー',
}

const REPLACE_2: Record<string, string> = {
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  sa: 'さ', si: 'し', su: 'す', se: 'せ', so: 'そ',
  ta: 'た', ti: 'ち', tu: 'つ', te: 'て', to: 'と',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', hu: 'ふ', he: 'へ', ho: 'ほ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  za: 'ざ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',

  qa: 'くぁ', qi: 'くぃ', qu: 'く', qe: 'くぇ', qo: 'くぉ',
  wa: 'わ', wi: 'うぃ', wu: 'う', we: 'うぇ', wo: 'を',
  ya: 'や', yi: 'い', yu: 'ゆ', ye: 'いぇ', yo: 'よ',
  fa: 'ふぁ', fi: 'ふぃ', fu: 'ふ', fe: 'ふぇ', fo: 'ふぉ',
  ja: 'じゃ', ji: 'じ', ju: 'じゅ', je: 'じぇ', jo: 'じょ',
  la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ',
  xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',
  ca: 'か', ci: 'し', cu: 'く', ce: 'せ', co: 'こ',
  va: 'ヴぁ', vi: 'ヴぃ', vu: 'ヴ', ve: 'ヴぇ', vo: 'ヴぉ',

  nn: 'ん', "n'": 'ん',

  nb: 'んb', nc: 'んc', nd: 'んd', nf: 'んf', ng: 'んg',
  nh: 'んh', nj: 'んj', nk: 'んk', nl: 'んl', nm: 'んm',
  np: 'んp', nq: 'んq', nr: 'んr', ns: 'んs', nt: 'んt',
  nv: 'んv', nw: 'んw', nx: 'んx', nz: 'んz',

  aa: 'っa', bb: 'っb', cc: 'っc', dd: 'っd', ee: 'っe',
  ff: 'っf', gg: 'っg', hh: 'っh', ii: 'っi', jj: 'っj',
  kk: 'っk', ll: 'っl', mm: 'っm', oo: 'っo', pp: 'っp',
  qq: 'っq', rr: 'っr', ss: 'っs', tt: 'っt', uu: 'っu',
  vv: 'っv', ww: 'っw', xx: 'っx', yy: 'っy', zz: 'っz',
}

const REPLACE_3: Record<string, string> = {
  kya: 'きゃ', kyi: 'きぃ', kyu: 'きゅ', kye: 'きぇ', kyo: 'きょ',
  sha: 'しゃ', shi: 'し', shu: 'しゅ', she: 'しぇ', sho: 'しょ',
  cha: 'ちゃ', chi: 'ち', chu: 'ちゅ', che: 'ちぇ', cho: 'ちょ',
  nya: 'にゃ', nyi: 'にぃ', nyu: 'にゅ', nye: 'にぇ', nyo: 'にょ',
  hya: 'ひゃ', hyi: 'ひぃ', hyu: 'ひゅ', hye: 'ひぇ', hyo: 'ひょ',
  mya: 'みゃ', myi: 'みぃ', myu: 'みゅ', mye: 'みぇ', myo: 'みょ',
  rya: 'りゃ', ryi: 'りぃ', ryu: 'りゅ', rye: 'りぇ', ryo: 'りょ',
  gya: 'ぎゃ', gyi: 'ぎぃ', gyu: 'ぎゅ', gye: 'ぎぇ', gyo: 'ぎょ',
  zya: 'じゃ', zyi: 'じぃ', zyu: 'じゅ', zye: 'じぇ', zyo: 'じょ',
  dya: 'ぢゃ', dyi: 'ぢぃ', dyu: 'ぢゅ', dye: 'ぢぇ', dyo: 'ぢょ',
  bya: 'びゃ', byi: 'びぃ', byu: 'びゅ', bye: 'びぇ', byo: 'びょ',
  pya: 'ぴゃ', pyi: 'ぴぃ', pyu: 'ぴゅ', pye: 'ぴぇ', pyo: 'ぴょ',
  jiu: 'じゅう', jyu: 'じゅ', jyo: 'じょ',

  tsu: 'つ',
}

interface RomajiConversion {
  value: string
  cursorPos: number
}

// Hiragana (U+3041-U+3096) and katakana (U+30A1-U+30F6) are a fixed +0x60 apart in Unicode,
// so shifting codepoints converts one to the other. Characters outside that range (e.g. ヴ,
// which REPLACE_2 above already writes as katakana since standard hiragana has no equivalent)
// are left untouched rather than shifted again into an unrelated, invalid codepoint.
function hiraganaToKatakana(text: string): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0)!
      return code >= 0x3041 && code <= 0x3096 ? String.fromCodePoint(code + 0x60) : char
    })
    .join('')
}

function sharedStart(a: string, b: string): number {
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return i
}

/**
 * New kana after `before`, each in the script that the answer has at that place: katakana for コントロール, hiragana for したい.
 * Of several answers, the one that starts like the typed text counts.
 */
function inScriptOfAnswer(kana: string, before: string, answers: string[]): string {
  const typed = toHiragana(before + kana)
  const shared = answers.map((answer) => sharedStart(typed, toHiragana(answer)))
  const answer = answers[shared.indexOf(Math.max(...shared))] ?? ''
  return Array.from(kana, (char, i) => (/[゠-ヿ]/.test(answer[before.length + i] ?? '') ? hiraganaToKatakana(char) : char)).join('')
}

/**
 * Given the full input value and the cursor position, checks the 3/2/1
 * characters immediately before the cursor for a romaji match (longest
 * match wins) and returns the replaced value + new cursor position, or null
 * if nothing before the cursor matches.
 *
 * `answers` are the Accepted Answers. Each kana gets the script that they have
 * at its place, so that the answer of a loanword verb (サボった, コントロールしたい)
 * can be typed in romaji. Without them, everything becomes hiragana.
 */
export function convertRomajiAtCursor(value: string, pos: number, answers: string[] = []): RomajiConversion | null {
  const last1 = value.slice(pos - 1, pos)
  const last2 = value.slice(pos - 2, pos)
  const last3 = value.slice(pos - 3, pos)

  const replacement = REPLACE_3[last3] ?? REPLACE_2[last2] ?? REPLACE_1[last1]
  const matchLength = REPLACE_3[last3] ? 3 : REPLACE_2[last2] ? 2 : REPLACE_1[last1] ? 1 : 0

  if (!replacement) return null

  const before = value.slice(0, pos - matchLength)
  const finalReplacement = inScriptOfAnswer(replacement, before, answers)

  return {
    value: before + finalReplacement + value.slice(pos),
    cursorPos: before.length + finalReplacement.length,
  }
}

/** Typing turns "n" into ん only when the next letter arrives, so a final "n" is still romaji. */
export function convertFinalN(value: string, answers: string[] = []): string {
  return value.endsWith('n') ? value.slice(0, -1) + inScriptOfAnswer('ん', value.slice(0, -1), answers) : value
}

/** A whole romaji string as kana, as if typed one letter at a time with romaji-assist. A final "n" becomes ん. */
export function romajiToKana(text: string, answers: string[] = []): string {
  let value = ''
  for (const ch of text) {
    value += ch
    const result = convertRomajiAtCursor(value, value.length, answers)
    if (result) value = result.value
  }
  return convertFinalN(value, answers)
}

/**
 * convertRomajiAtCursor for a whole sentence, which has spaces, capitals and Hepburn spelling: "hon " → ほん, "Kono" → この, "onna" → おんな.
 * In a single Word "nn" is ん, as in a Japanese keyboard; here the second n starts the next kana.
 */
export function convertSentenceAtCursor(value: string, pos: number): RomajiConversion | null {
  const before = value.slice(0, pos)
  const pair = before.slice(-2).toLowerCase()
  const kana = { nn: 'んn', 'n ': 'ん ', tc: 'っc' }[pair]
  if (kana) return { value: before.slice(0, -2) + kana + value.slice(pos), cursorPos: pos - 2 + kana.length }
  return convertRomajiAtCursor(before.slice(0, -3) + before.slice(-3).toLowerCase() + value.slice(pos), pos)
}

/** A whole typed sentence with its romaji as kana, whatever the width of the letters. An n that no vowel follows is ん. */
export function sentenceToKana(text: string): string {
  let value = ''
  for (const ch of text.replace(/[Ａ-Ｚａ-ｚ＇－]/g, (c) => c.normalize('NFKC'))) {
    value += ch
    value = convertSentenceAtCursor(value, value.length)?.value ?? value
  }
  return value.replace(/n(?![a-z'])/gi, 'ん').replace(/んん+/g, 'ん')
}
