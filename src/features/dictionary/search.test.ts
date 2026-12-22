import { describe, expect, it } from 'vitest'
import wordsData from '@/data/words.json'
import type { WordsMap } from '@/engine'
import { ALL_WORDS } from './data'
import { buildSearchIndex, searchWords } from './search'

const index = buildSearchIndex(wordsData as unknown as WordsMap)
const top = (query: string) => searchWords(index, query).slice(0, 5).map((entry) => entry.k)

describe('searchWords', () => {
  it.each(['taberu', 'たべる', '食べる', 'eat'])('finds 食べる from "%s"', (query) => {
    expect(top(query)).toContain('食べる')
  })

  it.each(['taberu', 'たべる', '食べる', 'eat'])('finds 食べる from "%s" in the full index of every Word', (query) => {
    expect(searchWords(buildSearchIndex(ALL_WORDS), query).map((entry) => entry.k)).toContain('食べる')
  })

  it('finds a hiragana reading from katakana', () => {
    expect(top('タベル')).toContain('食べる')
  })

  it.each([['煩い', 'うるさい'], ['凄い', 'すごい'], ['酷い', 'ひどい']])('finds %s by its kanji, though it shows %s (issue #182)', (kanji, shown) => {
    expect(searchWords(index, kanji)[0]).toMatchObject({ k: kanji, w: shown })
  })

  it('puts an exact spelling first', () => {
    expect(top('食べる')[0]).toBe('食べる')
    expect(top('taberu')[0]).toBe('食べる')
  })

  it('ignores case and spaces around the query, and finds nothing for an empty query', () => {
    expect(top('  EAT ')).toContain('食べる')
    expect(searchWords(index, '   ')).toEqual([])
  })

  it('matches an English word only as a whole word: "eat" does not find "great"', () => {
    expect(searchWords(index, 'eat').every((entry) => /\beat/i.test(entry.m))).toBe(true)
  })

  it('finds a whole English word inside a longer meaning', () => {
    const entries = [{ k: 'x', w: 'x', r: 'x', m: 'to eat greedily; to devour', c: true, g: 'godan' }]
    expect(searchWords(entries, 'devour').map((entry) => entry.k)).toEqual(['x'])
    expect(searchWords(entries, 'vour')).toEqual([])
  })

  it('gives at most 50 results', () => {
    expect(searchWords(index, 'to').length).toBeLessThanOrEqual(50)
  })
})
