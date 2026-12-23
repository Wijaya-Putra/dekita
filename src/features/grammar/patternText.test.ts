import { describe, expect, it } from 'vitest'
import { GRAMMAR_PATTERNS } from './grammarData'
import { nameParts, romajiWithoutNote, splitMeaning } from './patternText'

describe('the name of a Grammar Pattern (issue #202)', () => {
  it('has one or more Japanese names, and an English label apart from them', () => {
    expect(nameParts('〜てから')).toEqual({ names: ['〜てから'] })
    expect(nameParts('〜える / 〜られる（potential）')).toEqual({ names: ['〜える', '〜られる'], label: 'potential' })
    expect(nameParts('〜らしい（hearsay/conjecture）')).toEqual({ names: ['〜らしい'], label: 'hearsay/conjecture' })
    expect(nameParts('〜な（na-adjective）')).toEqual({ names: ['〜な'], label: 'na-adjective' })
  })

  it('keeps kana in brackets, which the learner can leave out', () => {
    expect(nameParts('〜あまり（に）')).toEqual({ names: ['〜あまり（に）'] })
    expect(nameParts('〜（よ）うではないか')).toEqual({ names: ['〜（よ）うではないか'] })
    expect(nameParts('〜(よ)うが〜まいが / 〜(よ)うと〜まいと')).toEqual({ names: ['〜(よ)うが〜まいが', '〜(よ)うと〜まいと'] })
  })

  it('leaves no English in the Japanese name of any Grammar Pattern', () => {
    for (const { pattern } of GRAMMAR_PATTERNS) {
      const { names, label } = nameParts(pattern)
      expect(names.join(' / ') + (label ? `（${label}）` : '')).toBe(pattern)
      for (const name of names) expect(name).not.toMatch(/[a-z]|\s|^$/i)
    }
  })

  it('does not say the label a second time in the romaji', () => {
    expect(romajiWithoutNote({ pattern: '〜える / 〜られる（potential）', romaji: 'eru / rareru (potential)' })).toBe('eru / rareru')
    expect(romajiWithoutNote({ pattern: '〜で（place of action）', romaji: 'de (place)' })).toBe('de')
    expect(romajiWithoutNote({ pattern: '〜に（place of existence）', romaji: 'ni (location)' })).toBe('ni (location)')
  })
})

describe('the meaning of a Grammar Pattern (issue #202)', () => {
  it('splits after the first meaning', () => {
    expect(splitMeaning('while (before it changes); before it\'s too late')).toEqual(['while (before it changes)', '; before it\'s too late'])
    expect(splitMeaning('the more ... the more')).toEqual(['the more ... the more', ''])
    expect(splitMeaning('X is more ... than Y')).toEqual(['X is more ... than Y', ''])
  })

  it('does not split at a ";" in brackets', () => {
    expect(splitMeaning('polite non-past verb ending (do; will do)')).toEqual(['polite non-past verb ending (do; will do)', ''])
    expect(splitMeaning('do it! (imperative form; blunt command)')).toEqual(['do it! (imperative form; blunt command)', ''])
  })

  it('has a first meaning with closed brackets for every Grammar Pattern, and loses nothing', () => {
    for (const { slug, meaning } of GRAMMAR_PATTERNS) {
      const [first, more] = splitMeaning(meaning)
      expect(first + more, slug).toBe(meaning)
      expect(first.trim(), slug).not.toBe('')
      expect(first.split('(').length, slug).toBe(first.split(')').length)
      if (more) expect(more, slug).toMatch(/^; \S/)
    }
  })
})
