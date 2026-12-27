// The English phrases of the Grammar Patterns (issue #224): the rules of the list, and the shipped data. Fast, no AI, runs in `npm run check`.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { makeFinder, phraseRegex } from '../src/features/how-do-i-say/phraseFinder.ts'
import { NO_PHRASE, PHRASES } from './english-phrase-list.mjs'
import { patternMap, rowsOf, shipped } from './english-phrases.mjs'
import { passedPairs } from './interchangeable.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (...path) => JSON.parse(readFileSync(join(root, ...path), 'utf8'))
const patterns = patternMap()
const rows = rowsOf(PHRASES, patterns, passedPairs())
const data = read('data', 'how-do-i-say', 'phrases.json')
const find = makeFinder(rows)
const shippedFind = makeFinder(data)

describe('the list of English phrases (issue #224)', () => {
  it('names every Grammar Pattern: with a phrase, or with the reason why it has none', () => {
    const named = new Set(rows.flatMap((row) => row.patterns))
    expect([...named].filter((slug) => !patterns.has(slug))).toEqual([])
    expect([...patterns.keys()].filter((slug) => named.has(slug) === !!NO_PHRASE[slug])).toEqual([])
    expect(Object.keys(NO_PHRASE).filter((slug) => !patterns.has(slug))).toEqual([])
  })

  it('has phrases that work, each with an example of its own that finds it', () => {
    expect(new Set(rows.map((row) => row.example)).size).toBe(rows.length)
    for (const row of rows) {
      expect(() => [phraseRegex(row.en), new RegExp(row.sure ?? '')], row.en).not.toThrow()
      expect(find(row.example).map(({ phrase }) => phrase.example), row.en).toContain(row.example)
    }
  })
})

describe('the English phrases of the site (issue #224)', () => {
  it('are only what passed the AI check and the measurement', () => {
    expect(data).toEqual(shipped(rows, read('scripts', 'english-phrase-checks.json'), read('scripts', 'english-phrase-measure.json')))
  })

  it.each([
    ['I should have studied more', 'ba-yokatta'],
    ['The more I study, the more I forget', 'ba-hodo'],
    ['have you ever', 'ta-koto-ga-aru'],
  ])('finds the grammar of “%s”', (english, slug) => {
    expect(shippedFind(english).flatMap(({ phrase }) => phrase.patterns)).toContain(slug)
  })

  it.each([
    ["You don't have to come", '来なくてもいいです。', true],
    ["You don't have to come", '来る必要はありません。', true],
    ["You don't have to come", '明日来ます。', false],
    ['He does nothing but play games', '彼はゲームばかりしている。', true],
    ['He does nothing but play games', '彼はゲームをします。', false],
  ])('knows whether the Japanese of “%s” says it: %s', (english, ja, isSaid) => {
    expect(shippedFind(english).map(({ phrase }) => new RegExp(phrase.sure).test(ja))).toEqual([isSaid])
  })

  it('takes every way of the Interchangeable Patterns for said (issue #218)', () => {
    const [{ phrase }] = find('I have to go')
    for (const ja of ['行かなければならない。', '行かないといけない。', '行かなきゃ。']) expect(new RegExp(phrase.sure).test(ja), ja).toBe(true)
  })
})
