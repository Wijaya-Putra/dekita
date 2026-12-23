import { describe, expect, it } from 'vitest'
import wordsData from '@/data/words.json'
import { groupLabel, type WordsMap } from '@/engine'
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

describe('The search index of every Word (issue #204)', () => {
  const full = buildSearchIndex(ALL_WORDS)
  const row = (key: string) => full.find((entry) => entry.k === key)!

  it('gives no two Words the same row: a note tells those with the same spelling, reading, meaning and Verb Group apart', () => {
    const rows = full.map(({ w, r, m, g, n }) => [w, r, m, groupLabel(g), n].join(' | '))
    const seen = new Set<string>()
    expect(rows.filter((text) => seen.size === seen.add(text).size)).toEqual([])
  })

  it('notes the other key only, as the title of its Word page does, and gives most Words no note', () => {
    expect([row('絶える').n, row('断える').n]).toEqual([undefined, 'listed as 断える'])
    expect([row('保証').n, row('～証').n]).toEqual([undefined, 'listed as ～証'])
    expect(row('食べる').n).toBeUndefined()
    expect(full.filter((entry) => entry.n).length).toBeLessThan(100)
  })

  it('gives 食べる in the first two results of each of the four example searches', () => {
    for (const example of ['食べる', 'たべる', 'taberu', 'eat']) {
      expect(searchWords(full, example).slice(0, 2).map((entry) => entry.k), example).toContain('食べる')
    }
  })

  it.each([
    ['benkyou suru', '勉強'],
    ['べんきょう　する', '勉強'],
    ['勉強 する', '勉強'],
    ['ＴＡＢＥＲＵ', '食べる'],
    ['ﾀﾍﾞﾙ', '食べる'],
    ['ＯＫ', 'ＯＫ'],
    ['ok', 'ＯＫ'],
    ['～証', '～証'],
    ['１１０番', '１１０番'],
  ])('finds "%s", typed with a space or with full-width or half-width letters (issue #205)', (query, key) => {
    expect(searchWords(full, query).slice(0, 3).map(({ k }) => k)).toContain(key)
  })

  it('looks for two English words as before: "to go" does not find words with とご (issue #205)', () => {
    expect(searchWords(full, 'to go').every(({ m }) => /\bto go\b/.test(m))).toBe(true)
  })

  it('keeps the results of the kana so far while a Japanese keyboard still holds a Latin letter', () => {
    expect(searchWords(full, 'たb')).toEqual(searchWords(full, 'た'))
    expect(searchWords(full, 'たべｒ')).toEqual(searchWords(full, 'たべ'))
    expect(searchWords(full, '食べr')).toEqual(searchWords(full, '食べ'))
  })
})
