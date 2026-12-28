// The kana of a number and its counter, which sound different together: 10分 is じゅっぷん, not いちゼロふん as kuromoji reads it (issue #227).
// shortcut: only numbers from 1 to 99 and the counters below, and the caller leaves a sentence with any other one out; add numbers or counters when a pattern runs short of sentences.

const ONES = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']
const KANJI_DIGITS = '〇一二三四五六七八九'

/** 二十四, 24 or ２４ → 24. Null for another number, such as 二三. */
export function numberOf(text) {
  const digits = text.normalize('NFKC')
  if (/^[1-9]\d?$/.test(digits)) return Number(digits)
  const [, tens, ten, ones] = /^([二三四五六七八九]?)(十)([一二三四五六七八九]?)$/.exec(text) ?? /^()()([一二三四五六七八九])$/.exec(text) ?? []
  if (ones === undefined) return null
  return (ten ? (tens ? KANJI_DIGITS.indexOf(tens) : 1) * 10 : 0) + (ones ? KANJI_DIGITS.indexOf(ones) : 0)
}

/** The number, with the sounds that its last digit has before this counter: { 1: 'いっ', 10: 'じゅっ' }. 10 stands for every round number. */
function kanaOf(n, sounds) {
  const [tens, ones] = [Math.floor(n / 10), n % 10]
  const head = tens > 1 ? ONES[tens] : ''
  if (!ones) return head + (sounds[10] ?? 'じゅう')
  return (tens ? `${head}じゅう` : '') + (sounds[ones] ?? ONES[ones])
}

const K = { 1: 'いっ', 6: 'ろっ', 8: 'はっ', 10: 'じゅっ' }
const S = { 1: 'いっ', 8: 'はっ', 10: 'じゅっ' }
/** The counter by the last digit of the number: 3本 is さんぼん, 1本 いっぽん, 2本 にほん. */
const withH = (h, p, b) => ({ sounds: K, counter: (d) => ([1, 6, 8, 10].includes(d) ? p : d === 3 ? b : h) })
const same = (kana, sounds = {}) => ({ sounds, counter: () => kana })
const COUNTERS = {
  分: { sounds: K, counter: (d) => ([1, 3, 4, 6, 8, 10].includes(d) ? 'ぷん' : 'ふん') },
  回: same('かい', K), 個: same('こ', K), か月: same('かげつ', K), ヶ月: same('かげつ', K), カ月: same('かげつ', K),
  階: { sounds: K, counter: (d) => (d === 3 ? 'がい' : 'かい') },
  歳: same('さい', S), 才: same('さい', S), 冊: same('さつ', S), 週間: same('しゅうかん', S), 世紀: same('せいき', S),
  本: withH('ほん', 'ぽん', 'ぼん'), 杯: withH('はい', 'ぱい', 'ばい'), 匹: withH('ひき', 'ぴき', 'びき'),
  年: same('ねん', { 4: 'よ' }), 年間: same('ねんかん', { 4: 'よ' }), 円: same('えん', { 4: 'よ' }), 人: same('にん', { 4: 'よ' }),
  時: same('じ', { 4: 'よ', 7: 'しち', 9: 'く' }), 時間: same('じかん', { 4: 'よ', 9: 'く' }),
  番目: same('ばんめ'), 番: same('ばん'), 度: same('ど'), 枚: same('まい'), 台: same('だい'), 名: same('めい'), 倍: same('ばい'),
}
const WHOLE = { '1人': ['ひと', 'り'], '2人': ['ふた', 'り'], '20歳': ['はた', 'ち'], '20才': ['はた', 'ち'] }
const DAYS = { 2: 'ふつ', 3: 'みっ', 4: 'よっ', 5: 'いつ', 6: 'むい', 7: 'なの', 8: 'よう', 9: 'ここの', 10: 'とお', 14: 'じゅうよっ', 20: 'はつ', 24: 'にじゅうよっ' }

/** [kana of the number, kana of the counter], or null when it is not sure. next: the text after the counter. */
export function readNumber(number, counter, next) {
  const n = numberOf(number)
  if (!n) return null
  if (counter === '日') {
    if (DAYS[n]) return [DAYS[n], 'か']
    // 一日 is ついたち in a date.
    return n === 1 && !/^(?:おき|目)/.test(next) ? null : [kanaOf(n, {}), 'にち']
  }
  if (WHOLE[n + counter]) return WHOLE[n + counter]
  const known = COUNTERS[counter]
  return known ? [kanaOf(n, known.sounds), known.counter(n % 10 || 10)] : null
}
