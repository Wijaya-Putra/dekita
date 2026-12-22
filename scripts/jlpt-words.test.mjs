import { describe, expect, it } from 'vitest'
import { isNaAdjective, isRareReading, isSuruVerb, markAfter, whyNoNaAdjective, whyNoSuruVerb } from './jlpt-words.mjs'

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

  it('gives the reason for a word that is left out', () => {
    expect(whyNoNaAdjective({ jmdictFirst: true, ipadic: true, na: 27, no: 0 })).toBe(null)
    expect(whyNoNaAdjective({ jmdictFirst: true, ipadic: true, na: 0, no: 2 })).toBe('the sentences have の, not な')
    expect(whyNoNaAdjective({ jmdictFirst: true, ipadic: false, na: 0, no: 0 })).toBe('fewer than 2 of the 3 sources')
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

  it('counts する in all its Forms, and できる (issue #185)', () => {
    expect(markAfter([token('し', '動詞', 'する'), token('た', '助動詞')])).toBe('suru')
    expect(markAfter([token('する', '動詞')])).toBe('suru')
    expect(markAfter([token('できる', '動詞'), token('。', '記号')])).toBe('suru')
  })

  const entry = (id, kanji, kana, common) => ({ id, kanji: [{ text: kanji, common, tags: [] }], kana: [{ text: kana, common, tags: [] }] })
  it('leaves out a rare reading of a spelling that another Word has', () => {
    const [joozu, uwate] = [entry('1', '上手', 'じょうず', true), entry('2', '上手', 'うわて', false)]
    const byText = new Map([['上手', [joozu, uwate]]])
    expect(isRareReading(uwate, ['上手'], byText)).toBe(true)
    expect(isRareReading(joozu, ['上手'], byText)).toBe(false)
  })
})

describe('which entries of the JLPT lists are する verbs (issue #185)', () => {
  it.each([
    ['喧嘩', 'both dictionaries and Tatoeba', { jmdictFirst: true, ipadic: true, suru: 23 }, true],
    ['はっきり', 'an adverb in both dictionaries, but used as はっきりしない', { jmdictFirst: false, ipadic: false, suru: 21 }, true],
    ['修了', 'both dictionaries, and no sentence', { jmdictFirst: true, ipadic: true, suru: 0 }, true],
    ['住居', 'only JMdict says so', { jmdictFirst: true, ipadic: false, suru: 0 }, false],
    ['芝居', 'only IPADIC says so', { jmdictFirst: false, ipadic: true, suru: 0 }, false],
    ['将来', '1 sentence is not enough', { jmdictFirst: false, ipadic: false, suru: 1 }, false],
  ])('%s: %s', (_, __, evidence, expected) => {
    expect(isSuruVerb(evidence)).toBe(expected)
  })

  it('gives the reason for a word that is left out', () => {
    expect(whyNoSuruVerb({ jmdictFirst: true, ipadic: true, suru: 0 })).toBe(null)
    expect(whyNoSuruVerb({ jmdictFirst: true, ipadic: false, suru: 1 })).toBe('fewer than 2 sentences with する, and not in both dictionaries')
  })
})
