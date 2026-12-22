import { describe, expect, it } from 'vitest'
import { isNaAdjective, isRareReading, markAfter } from './jlpt-words.mjs'

describe('which entries of the JLPT lists are な-adjectives (issue #184)', () => {
  it.each([
    ['嫌', 'both dictionaries and Tatoeba', { jmdictFirst: true, ipadic: true, na: 27, no: 0 }, true],
    ['盛ん', 'both dictionaries, and no sentence', { jmdictFirst: true, ipadic: true, na: 0, no: 0 }, true],
    ['健康', 'a noun first in JMdict, but used as 健康な食事', { jmdictFirst: false, ipadic: true, na: 2, no: 30 }, true],
    ['僅か', 'an adverb in IPADIC, but used as わずかなお金', { jmdictFirst: true, ipadic: false, na: 13, no: 0 }, true],
    ['大人', 'a noun', { jmdictFirst: false, ipadic: false, na: 0, no: 12 }, false],
    ['黄色', 'only IPADIC says so', { jmdictFirst: false, ipadic: true, na: 0, no: 7 }, false],
    ['良質', 'both dictionaries, but the sentences say 良質の', { jmdictFirst: true, ipadic: true, na: 0, no: 2 }, false],
    ['現金', 'only 2 sentences say so', { jmdictFirst: false, ipadic: false, na: 2, no: 0 }, false],
  ])('%s: %s', (_, __, evidence, expected) => {
    expect(isNaAdjective(evidence)).toBe(expected)
  })

  const token = (surface_form, pos, basic_form = surface_form) => ({ surface_form, pos, basic_form })
  it('counts な and の only before a word that they describe', () => {
    expect(markAfter([token('な', '助動詞', 'だ'), token('人', '名詞')])).toBe('na')
    expect(markAfter([token('な', '助動詞', 'だ'), token('の', '名詞')])).toBe(null)
    expect(markAfter([token('な', '助動詞', 'だ'), token('ので', '助詞')])).toBe(null)
    expect(markAfter([token('の', '助詞'), token('人', '名詞')])).toBe('no')
    expect(markAfter([token('の', '助詞'), token('。', '記号')])).toBe(null)
    expect(markAfter([])).toBe(null)
  })

  const entry = (id, kanji, kana, common) => ({ id, kanji: [{ text: kanji, common, tags: [] }], kana: [{ text: kana, common, tags: [] }] })
  it('leaves out a rare reading of a spelling that another Word has', () => {
    const [joozu, uwate] = [entry('1', '上手', 'じょうず', true), entry('2', '上手', 'うわて', false)]
    const byText = new Map([['上手', [joozu, uwate]]])
    expect(isRareReading(uwate, ['上手'], byText)).toBe(true)
    expect(isRareReading(joozu, ['上手'], byText)).toBe(false)
  })
})
