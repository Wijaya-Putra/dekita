import { describe, expect, it } from 'vitest'
import { GRAMMAR_PATTERNS } from './grammarData'
import { byKanaRow, patternReading } from './kanaOrder'

/** Every Grammar Pattern whose first alternative has a kanji, with its reading, checked by hand. */
const KANJI_READINGS = `
  〜後で あとで、〜が上手 がじょうず、〜が好き がすき、〜前に まえに、何か なにか、何も〜ない なにもない
  〜に行く にいく、〜の方が〜より のほうがより、〜の中で〜が一番 のなかでがいちばん、全然〜ない ぜんぜんない、〜間 あいだ、〜中 ちゅう
  〜出す だす、〜始める はじめる、〜方 かた、謙譲語 けんじょうご、〜目 め、尊敬語 そんけいご
  〜ても構わない てもかまわない、〜と言う という、〜と思う とおもう、〜予定 よてい、〜(よ)うと思う ようとおもう、〜合う あう
  〜場合（は） ばあいは、〜気味 ぎみ、〜一方だ いっぽうだ、〜一方で いっぽうで、〜代わりに かわりに、〜気がする きがする
  〜切る きる、〜向き むき、〜直す なおす、〜に違いない にちがいない、〜に関して にかんして、〜に代わって にかわって
  〜に決まっている にきまっている、〜に比べて にくらべて、〜に従って にしたがって、〜に対して にたいして、〜最中に さいちゅうに、〜的 てき
  〜ように言う ようにいう、〜反面 はんめん、〜以上（は） いじょうは、〜上 じょう、〜かと思ったら かとおもったら、〜から見ると からみると
  〜に反して にはんして、〜に限らず にかぎらず、〜に限り にかぎり、〜に限る にかぎる、〜に限って にかぎって、〜に越したことはない にこしたことはない
  〜に加えて にくわえて、〜に基づいて にもとづいて、〜に向けて にむけて、〜に応じて におうじて、〜に際して にさいして、〜に先立って にさきだって
  〜に沿って にそって、〜に相違ない にそういない、〜に過ぎない にすぎない、〜に伴って にともなって、〜抜きで ぬきで、〜抜く ぬく
  〜を中心に をちゅうしんに、〜を除いて をのぞいて、〜を問わず をとわず、〜を通じて をつうじて、〜際（に） さいに、〜次第だ しだいだ
  〜次第 しだい、〜末（に） すえに、〜て以来 ていらい、〜とは限らない とはかぎらない、〜上で うえで、〜上（に） うえに
  〜得る うる、〜ざるを得ない ざるをえない、〜ずに済む ずにすむ、〜が早いか がはやいか、〜かと思いきや かとおもいきや、〜極まる きわまる
  〜ことこの上ない ことこのうえない、〜ないとも限らない ないともかぎらない、〜に至る にいたる、〜に言わせれば にいわせれば、〜に難くない にかたくない、〜に則って にのっとって
  〜に即して にそくして、〜に堪える にたえる、〜に足る にたる、〜には当たらない にはあたらない、〜の至り のいたり、〜の極み のきわみ
  〜を踏まえて をふまえて、〜を限りに をかぎりに、〜を皮切りに をかわきりに、〜を機に をきに、〜を禁じ得ない をきんじえない、〜を余儀なくされる をよぎなくされる
  〜始末だ しまつだ、〜たら最後 たらさいご、〜手前 てまえ、〜と相まって とあいまって、〜や否や やいなや
`

describe('the reading of a Grammar Pattern (issue #203)', () => {
  it.each([
    ['〜一方で', 'ippou de', 'いっぽうで'],
    ['〜後で', 'ato de', 'あとで'],
    // Particles keep their spelling: the romaji of は, を and へ is wa, o and e.
    ['〜は', 'wa', 'は'],
    ['〜を〜として', 'o ... to shite', 'をとして'],
    ['〜へ', 'e', 'へ'],
    ['〜に越したことはない', 'ni koshita koto wa nai', 'にこしたことはない'],
    ['〜づらい', 'zurai', 'づらい'],
    ['〜っこない', 'kko nai', 'っこない'],
    ['〜んがため(に)', 'n ga tame ni', 'んがために'],
    ['〜（よ）うではないか', 'you de wa nai ka', 'ようではないか'],
    // The first alternative counts, and a note is not part of the reading.
    ['〜中', 'chuu / juu', 'ちゅう'],
    ['〜に（destination）', 'ni (destination)', 'に'],
    ['何も〜ない / 誰も〜ない', 'nani mo ... nai / dare mo ... nai', 'なにもない'],
  ])('%s (%s) is read %s', (pattern, romaji, reading) => {
    expect(patternReading({ pattern, romaji })).toBe(reading)
  })

  it('stops when the romaji does not fit the pattern', () => {
    expect(() => patternReading({ pattern: '〜一方で', romaji: 'ippou da' })).toThrow('〜一方で')
  })

  it('is right for every Grammar Pattern: the hand-checked reading with a kanji, its own kana without one', () => {
    const readings = new Map(KANJI_READINGS.trim().split(/、|\n/).map((pair) => pair.trim().split(' ') as [string, string]))
    for (const pattern of GRAMMAR_PATTERNS) {
      const first = pattern.pattern.split(' / ')[0]
      const ownKana = first.replace(/（[a-z].*）$/, '').replace(/[〜（）()]/g, '')
      expect([first, patternReading(pattern)]).toEqual([first, /\p{sc=Han}/u.test(first) ? readings.get(first) : ownKana])
    }
  })
})

describe('the kana rows of the Grammar list (issue #203)', () => {
  const rowsOf = (...patterns: Array<[pattern: string, romaji: string]>) =>
    byKanaRow(patterns.map(([pattern, romaji]) => ({ pattern, romaji }))).map((row) => [row.key, row.kana, ...row.patterns.map((p) => p.pattern)])

  it('puts が with か, ば and ぱ with は, a small っ with た, and を and ん with わ', () => {
    expect(
      rowsOf(['〜を', 'o'], ['〜がち', 'gachi'], ['〜んです', 'n desu'], ['〜っぽい', 'ppoi'], ['〜ば', 'ba'], ['〜は', 'wa'], ['〜じみる', 'jimiru'], ['〜か', 'ka'], ['〜わけだ', 'wake da'], ['〜らしい', 'rashii']),
    ).toEqual([
      ['ka', 'か', '〜か', '〜がち'],
      ['sa', 'さ', '〜じみる'],
      ['ta', 'た', '〜っぽい'],
      ['ha', 'は', '〜は', '〜ば'],
      ['ra', 'ら', '〜らしい'],
      ['wa', 'わ', '〜わけだ', '〜を', '〜んです'],
    ])
  })

  it('sorts by the reading and not by the spelling', () => {
    expect(rowsOf(['〜うちに', 'uchi ni'], ['〜上で', 'ue de'], ['〜一方で', 'ippou de'], ['〜後で', 'ato de'], ['あまり〜ない', 'amari ... nai'])).toEqual([
      ['a', 'あ', '〜後で', 'あまり〜ない', '〜一方で', '〜上で', '〜うちに'],
    ])
  })
})
