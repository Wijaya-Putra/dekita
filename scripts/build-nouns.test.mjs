import { describe, expect, it } from 'vitest'
import { nounPart } from '../src/lib/nounPart.ts'
import { nounParts, nounRow } from './build-nouns.mjs'

/** senses: [part of speech, glosses, misc]. */
const entry = (kanji, kana, senses, common = true) => ({
  kanji: kanji.map((text) => ({ text, common, tags: [] })),
  kana: kana.map((text) => ({ text, common, tags: [], appliesToKanji: ['*'] })),
  sense: senses.map(([pos, gloss, misc = []]) => ({ partOfSpeech: pos, misc, gloss: gloss.map((text) => ({ text })) })),
})
const OLDER = entry(['年上'], ['としうえ'], [[['n', 'adj-no'], ['older', 'senior']]])
const MANY = entry(['沢山'], ['たくさん'], [[['adv'], ['a lot', 'many'], ['uk']]])
const EAT = entry(['食べる'], ['たべる'], [[['v1', 'vt'], ['to eat']]])
const RARE = entry(['稀語'], ['きご'], [[['n'], ['rare word']]], false)

describe('the JMdict nouns and adverbs (issue #215)', () => {
  it('have their spellings, readings and meanings; a word that is usually in kana is found by its kana too', () => {
    expect(nounRow(OLDER)).toEqual([['年上'], ['としうえ'], ['older; senior']])
    expect(nounRow(MANY)).toEqual([['沢山', 'たくさん'], ['たくさん'], ['a lot; many']])
  })

  it('leave out verbs, old meanings and rare words that no real sentence has', () => {
    expect(nounRow(EAT)).toBeNull()
    expect(nounRow(entry(['古'], ['こ'], [[['n'], ['old word'], ['arch']]]))).toBeNull()
    expect(nounParts([EAT, RARE], () => false).flat()).toEqual([])
    expect(nounParts([RARE], (text) => text === '稀語').flat()).toHaveLength(1)
  })

  it('stand in the part of each first character, a common word before a rare one', () => {
    const parts = nounParts([RARE, MANY], () => true)
    expect(parts[nounPart('沢')]).toContainEqual(nounRow(MANY))
    expect(parts[nounPart('た')]).toContainEqual(nounRow(MANY))
    const same = nounParts([entry(['年上'], ['ねんじょう'], [[['n'], ['rare']]], false), OLDER], () => true)
    expect(same[nounPart('年')].map((row) => row[1][0])).toEqual(['としうえ', 'ねんじょう'])
  })
})
