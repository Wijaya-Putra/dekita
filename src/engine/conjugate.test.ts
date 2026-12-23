import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import type { Rules, WordsMap } from './types'
import { calculateAllConjugations, calculateAllReadingConjugations, calculateConjugation, getVerbForms } from './conjugate'

const rules = rulesData as unknown as Rules

describe('calculateConjugation', () => {
  it('returns the dictionary form unchanged', () => {
    expect(calculateConjugation('なる', 'godan', 'dictionary', rules)).toEqual({ forms: ['なる'] })
  })

  it('applies a before/after suffix rule for godan negative', () => {
    const result = calculateConjugation('なる', 'godan', 'negative', rules)
    expect(result?.forms).toContain('ならない')
  })

  it('applies a fixed-result rule for suru negative', () => {
    const result = calculateConjugation('する', 'suru', 'negative', rules)
    expect(result?.forms).toEqual(['しない'])
  })

  it('returns undefined for a group/conjugation pair that has no rule', () => {
    expect(calculateConjugation('なる', 'nonexistent-group', 'negative', rules)).toBeUndefined()
  })

  it('calculateAllConjugations handles an unknown word group by producing just the dictionary form, not crashing', () => {
    const words: WordsMap = {
      x: { group: 'nonexistent-group', dictionary: 'なる', meaning: '', reading: 'なる', level: '', word: 'なる', id: '1', sentences: ['', ''], tags: [], notes: [''] },
    }
    const conjugations = calculateAllConjugations(words, rules)
    expect(conjugations.x).toEqual({ dictionary: { forms: ['なる'] } })
  })

  // Regression: いる's conditional/provisional rules were previously shadowed
  // by a duplicate-key copy-paste from ある (see rules.js history) — the object
  // literal silently kept the LAST "conditional" key, which used ある's stem.
  it('uses いる-appropriate stems for いる conditional/provisional, not あ-stem forms', () => {
    expect(calculateConjugation('いる', 'iru', 'conditional', rules)?.forms).toEqual(['いたら'])
    expect(calculateConjugation('いる', 'iru', 'provisional', rules)?.forms).toEqual(['いれば'])
    expect(calculateConjugation('いる', 'iru', 'conditional negative', rules)?.forms).toEqual(['いなかったら'])
    expect(calculateConjugation('いる', 'iru', 'provisional negative', rules)?.forms).toEqual(['いなければ'])
  })

  it('has provisional rules for i-adjective, ii, and na-adjective (previously missing entirely)', () => {
    expect(calculateConjugation('高い', 'i-adjective', 'provisional', rules)?.forms).toEqual(['高ければ'])
    expect(calculateConjugation('いい', 'ii', 'provisional', rules)?.forms).toEqual(['良[よ]ければ'])
    expect(calculateConjugation('静かだ', 'na-adjective', 'provisional', rules)?.forms).toEqual(['静かなら', '静かならば', '静かであれば'])
  })
})

describe('calculateAllReadingConjugations', () => {
  // Imported word lists (e.g. the 2834-word set) often have no furigana
  // brackets in `dictionary` at all — kana forms must come from conjugating
  // the separate plain-kana `reading` field, not from bracket-stripping.
  const words: WordsMap = {
    突出する: {
      group: 'suru', dictionary: '突出する', meaning: 'to protrude', reading: 'とっしゅつする', level: 'N1',
      word: '突出する', id: '1', sentences: ['', ''], tags: [], notes: [''],
    },
  }

  it('conjugates the reading field directly, independent of the (bracket-less) dictionary form', () => {
    const readingConjugations = calculateAllReadingConjugations(words, rules)
    expect(readingConjugations['突出する'].negative.forms).toEqual(['とっしゅつしない'])
  })

  it('skips words with no reading field rather than crashing', () => {
    const noReading: WordsMap = { x: { ...words['突出する'], reading: '' } }
    const readingConjugations = calculateAllReadingConjugations(noReading, rules)
    expect(readingConjugations.x).toBeUndefined()
  })

  it('getVerbForms uses the reading conjugations for hiragana forms when supplied', () => {
    const conjugations = { 突出する: { dictionary: { forms: ['突出する'] }, negative: { forms: ['突出しない'] } } }
    const readingConjugations = calculateAllReadingConjugations(words, rules)
    const forms = getVerbForms(conjugations['突出する'], readingConjugations['突出する'])
    expect(forms.hiragana.negative).toEqual(['とっしゅつしない'])
    expect(forms.kanji.negative).toEqual(['突出しない'])
  })
})
