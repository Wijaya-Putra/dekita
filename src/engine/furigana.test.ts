import { describe, expect, it } from 'vitest'
import common from '@/data/jmdict-common.json'
import uncommon from '@/data/jmdict-uncommon.json'
import words from '@/data/words.json'
import { kanaForm, kanjiForm, rubyParts, wordWithParenReading } from './furigana'
import type { WordsMap } from './types'

/** Hiragana for katakana, and no punctuation marks: the reading of 安心・安全 leaves out the ・. */
const letters = (text: string) => text.replace(/[ァ-ヴ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[・、]/g, '')

describe('kanjiForm', () => {
  it('strips a single furigana bracket', () => {
    expect(kanjiForm('守[まも]る')).toBe('守る')
  })

  it('strips every bracket in a word with multiple kanji segments (regression: previously only the first pair was left untouched)', () => {
    expect(kanjiForm('突[とっ]出[しゅつ]しない')).toBe('突出しない')
  })

  it('leaves plain kana words untouched', () => {
    expect(kanjiForm('なる')).toBe('なる')
  })

  it('keeps trailing okurigana after the last bracket', () => {
    expect(kanjiForm('食[た]べなかった')).toBe('食べなかった')
  })
})

describe('kanaForm', () => {
  it('replaces a single kanji with its reading', () => {
    expect(kanaForm('守[まも]る')).toBe('まもる')
  })

  it('replaces every kanji segment with its reading in a multi-segment word', () => {
    expect(kanaForm('突[とっ]出[しゅつ]しない')).toBe('とっしゅつしない')
  })

  it('leaves plain kana words untouched', () => {
    expect(kanaForm('なる')).toBe('なる')
  })
})

describe('wordWithParenReading', () => {
  // Words imported without any furigana bracket data (e.g. the whole 2834-
  // word import) still have a separately-conjugated whole-word kana reading
  // available. wordWithParenReading trims that reading down to just the part
  // that differs from the kanji form's trailing okurigana, so only the
  // actual kanji gets a parenthetical, matching how furigana is normally
  // written (e.g. "食べます" + "たべます" -> "食(た)べます", not "(たべます)食べます").
  it('parenthesizes only the reading for the kanji portion, keeping trailing okurigana plain', () => {
    expect(wordWithParenReading('食べます', 'たべます')).toBe('食(た)べます')
  })

  it('parenthesizes the whole reading when there is no shared trailing okurigana at all', () => {
    expect(wordWithParenReading('曇る', 'くもる')).toBe('曇(くも)る')
  })

  it('returns the plain kanji form unchanged when there is no reading to add (kanji === kana)', () => {
    expect(wordWithParenReading('なる', 'なる')).toBe('なる')
  })

  it('delegates to the precise per-segment bracket rendering when bracket data is present', () => {
    const html = wordWithParenReading('突[とっ]出[しゅつ]する', 'とっしゅつする')
    expect(html).toBe('突(とっ)出(しゅつ)する')
  })

  it.each([
    // Kana between two kanji keeps its place, without a reading.
    ['取り扱う', 'とりあつかう', '取(と)り扱(あつか)う'],
    ['お聞きする', 'おききする', 'お聞(き)きする'],
    ['勉強する', 'べんきょうする', '勉強(べんきょう)する'],
    // Katakana in the Word, hiragana in the reading.
    ['ゴミ拾いする', 'ごみひろいする', 'ゴミ拾(ひろ)いする'],
    // The reading holds the kana of the Word more than once.
    ['話は早い', 'はなしははやい', '話(はなし)は早(はや)い'],
    ['可能性の低い', 'かのうせいのひくい', '可能性(かのうせい)の低(ひく)い'],
    ['一目も二目も置く', 'いちもくもにもくもおく', '一目(いちもく)も二目(にもく)も置(お)く'],
    // A sentence with punctuation, which can be missing in the reading.
    ['家で、寝る。', 'いえで、ねる。', '家(いえ)で、寝(ね)る。'],
    ['安心・安全だ', 'あんしんあんぜんだ', '安心(あんしん)・安全(あんぜん)だ'],
    // A rule with a fixed result has a reading for its own kanji only.
    ['持って来[こ]ない', 'もってこない', '持(も)って来(こ)ない'],
  ])('puts each reading beside its own kanji: %s (issue #192)', (kanji, kana, expected) => {
    expect(wordWithParenReading(kanji, kana)).toBe(expected)
  })
})

describe('rubyParts (issue #192)', () => {
  it('gives each kanji its reading, and leaves okurigana and other text without one', () => {
    expect(rubyParts('取(と)り扱(あつか)う')).toEqual([{ text: '取', ruby: 'と' }, { text: 'り' }, { text: '扱', ruby: 'あつか' }, { text: 'う' }])
    expect(rubyParts('godan verb: 行(い)く → 行(い)って')).toEqual([
      { text: 'godan verb: ' },
      { text: '行', ruby: 'い' },
      { text: 'く → ' },
      { text: '行', ruby: 'い' },
      { text: 'って' },
    ])
  })

  it.each(['食べる', 'たべる', 'copula (だ)', '否定(ひてい', 'Conditional (たら)', 'graze (e.g. bullet)'])('keeps text without furigana whole: %s', (text) => {
    expect(rubyParts(text)).toEqual([{ text }])
  })

  it('every Word: the furigana gives back the reading, and never stands on kana', () => {
    const wrong: string[] = []
    for (const { dictionary, reading } of [words, common, uncommon].flatMap((map) => Object.values(map as unknown as WordsMap))) {
      const parts = rubyParts(wordWithParenReading(dictionary, reading))
      const kana = parts.map((p) => p.ruby ?? p.text).join('')
      if (letters(kana) !== letters(reading) || parts.some((p) => p.ruby && /[ぁ-ゖァ-ヴ]/.test(p.text))) wrong.push(`${dictionary} ${reading}`)
    }
    // Two JMdict spellings that do not match their reading.
    expect(wrong).toEqual(['為るする する', 'ネ申だ かみだ'])
  })
})
