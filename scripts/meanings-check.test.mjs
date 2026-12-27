import { describe, expect, it } from 'vitest'
import { ambiguousWords } from '@/features/how-do-i-say/choices'
import { CHOICES } from '@/features/how-do-i-say/meanings'
import { buildNounRows, buildReadingData } from '@/features/how-do-i-say/readingData'
import { readSentence } from '@/features/how-do-i-say/sentence'
import { browserSplitter } from '@/features/how-do-i-say/splitter'
import { isPassed, itemsOf, readChecks, readExamples } from './meanings-check.mjs'
import { hashOf } from './say-it-check.mjs'

const data = buildReadingData()
const rows = buildNounRows()
const site = { CHOICES, ambiguousWords, read: (ja, en, change) => readSentence(ja, en, data, rows, browserSplitter, change) }
const nail = (more = {}) => ({ ...CHOICES.find(({ word }) => word === 'nail'), ...more })
const EXAMPLE = [['The nail is too long.', '爪が長すぎる。']]
const itemsWith = (choice) => itemsOf({ ...site, CHOICES: [choice], ambiguousWords: (en) => ambiguousWords(en).map((found) => (found.choice.word === choice.word ? { ...found, choice } : found)) }, EXAMPLE)

describe('the AI check of the meanings (issue #223)', () => {
  it('shows the AI each meaning in a sentence that the site built', () => {
    expect(itemsWith(nail()).map(({ question }) => question.ja)).toEqual([['The nail is too long. → 爪が長すぎる。'], ['The nail is too long. → 釘が長すぎる。']])
  })

  it('needs a new check when a label or a place in the English changes, and has no result for a failed meaning', () => {
    const [item] = itemsWith(nail())
    const store = { [hashOf(item.question)]: { key: 'nail 爪', by: 'opus' } }
    expect(isPassed(item, store)).toBe(true)
    const [first, ...rest] = nail().meanings
    expect(isPassed(itemsWith(nail({ meanings: [{ ...first, en: 'for wood' }, ...rest] }))[0], store)).toBe(false)
    expect(isPassed(itemsWith(nail({ not: /\bhammer\b/ }))[0], store)).toBe(false)
    expect(isPassed(item, { [hashOf(item.question)]: { key: 'nail 爪', by: 'opus', faults: ['words'], why: '' } })).toBe(false)
  })

  it('has a passed result for every meaning of the list, with an example of each: run npm run meanings-check -- --check', () => {
    const store = readChecks()
    const open = itemsOf(site, readExamples()).filter((item) => !isPassed(item, store))
    expect(open.map(({ choice, meaning }) => `${choice.word} ${meaning.ja}`)).toEqual([])
  }, 600_000)
})
