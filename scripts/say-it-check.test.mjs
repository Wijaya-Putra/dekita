import { describe, expect, it } from 'vitest'
import { UsageLimit } from './ai-judge.mjs'
import { checkAll, dropByReader, dropper, hashOf, needsFullCheck, passed, pickSample, writtenPrompt } from './say-it-check.mjs'

const PATTERN = { level: 'N5', pattern: '〜てもいい', meaning: 'may' }
const question = (n, more = {}) => ({ tatoeba: n, pattern: 'te-mo-ii', style: 'polite', en: `Sentence ${n}.`, ja: '【見(み)てもいい】ですか。', others: [], words: [['見(み)る', 'to look']], ...more })
const items = (count) => Array.from({ length: count }, (_, i) => ({ question: question(i + 1), pattern: PATTERN }))
/** An AI that finds a fault in the questions with these texts. */
const judge = (faults = {}) => {
  const calls = []
  const ask = async (prompt) => {
    calls.push(prompt)
    return { verdicts: [...prompt.matchAll(/^(\d+)\. .*?(Sentence \d+)\./gm)].map(([, n, text]) => `${n} ${faults[text] ?? 'ok'}`) }
  }
  return { ask, calls }
}

describe('the AI check of the Say It questions (issue #219)', () => {
  it('checks many questions in one call, and keeps the result of each', async () => {
    const { ask, calls } = judge({ 'Sentence 2': 'english, words: It says something else.' })
    const store = {}
    const run = await checkAll(items(5), store, { ask, by: 'opus', size: 3, save: () => {} })
    expect(calls).toHaveLength(2)
    expect(run).toEqual({ checked: 5, left: 0, stopped: null })
    expect(store[hashOf(question(1))]).toEqual({ key: 'te-mo-ii 1', by: 'opus' })
    expect(store[hashOf(question(2))]).toEqual({ key: 'te-mo-ii 2', by: 'opus', faults: ['english', 'words'], why: 'It says something else.' })
    expect(passed(question(1), store)).toBe(true)
    expect(passed(question(2), store)).toBe(false)
  })

  it('never checks an unchanged question twice, and checks a changed one again', async () => {
    const store = {}
    await checkAll(items(3), store, { ask: judge().ask, by: 'opus', size: 3, save: () => {} })
    const { ask, calls } = judge()
    const changed = { question: question(2, { words: [] }), pattern: PATTERN }
    // Another known translation is not a part of what the AI sees.
    const same = { question: question(3, { others: ['見(み)て。'] }), pattern: PATTERN }
    expect(await checkAll([items(1)[0], changed, same], store, { ask, by: 'opus', size: 3, save: () => {} })).toMatchObject({ checked: 1 })
    expect(calls).toHaveLength(1)
  })

  it('saves after each call and stops at the usage limit without another call', async () => {
    const store = {}
    let calls = 0
    let saved = 0
    const good = judge().ask
    const ask = (prompt) => (++calls === 2 ? Promise.reject(new UsageLimit('limit')) : good(prompt))
    expect(await checkAll(items(8), store, { ask, by: 'opus', size: 2, atOnce: 1, save: () => saved++ })).toEqual({ checked: 2, left: 6, stopped: 'limit' })
    expect([calls, saved, Object.keys(store).length]).toEqual([2, 1, 2])
  })

  it('leaves a question unchecked when the answer skips it or cannot be read', async () => {
    const store = {}
    const ask = async () => ({ verdicts: ['1 ok', '3 looks odd', '9 ok', '4 colour: x'] })
    expect(await checkAll(items(4), store, { ask, by: 'opus', size: 4, save: () => {} })).toMatchObject({ checked: 1, left: 3 })
  })

  it('drops a failed question on every rebuild: a bad sentence for all patterns, a wrong pattern for that pattern', () => {
    const store = {
      [hashOf(question(1))]: { key: 'te-mo-ii 1', by: 'opus', faults: ['japanese'], why: '' },
      [hashOf(question(2))]: { key: 'te-mo-ii 2', by: 'opus', faults: ['pattern'], why: '' },
      [hashOf(question(3))]: { key: 'te-mo-ii 3', by: 'opus', faults: ['words'], why: '' },
    }
    const isDropped = dropper(store)
    expect(isDropped(question(1, { pattern: 'desu' }))).toBe(true)
    expect([question(2, { words: [] }), question(2, { pattern: 'desu' })].map(isDropped)).toEqual([true, false])
    // A fault of our scripts: when a script gives another word, the question gets a new check.
    expect([question(3), question(3, { words: [] })].map(isDropped)).toEqual([true, false])
  })

  it('needs all 3 solvers for an AI-written question, and drops a failed one for good, also with other main words (issue #227)', () => {
    const written = (more = {}) => ({ source: 'ai', id: 'ai-1', pattern: 'wake-da', style: 'casual', en: 'E.', ja: '【わけだ】。', others: [], words: [], ...more })
    const store = { [hashOf(written())]: { key: 'wake-da ai-1', by: 'opus' } }
    expect(passed(written(), store)).toBe(false)
    store[hashOf(written())].solvers = ['opus', 'sonnet', 'haiku']
    expect(passed(written(), store)).toBe(true)
    for (const fault of ['level', 'solvers', 'japanese', 'pattern']) {
      const isDropped = dropper({ [hashOf(written())]: { key: 'wake-da ai-1', by: 'opus', faults: [fault], why: '' } })
      expect(isDropped(written({ words: [['x', 'y']] }))).toBe(true)
    }
  })

  it('asks more of an AI-written question: a daily situation and the level of the pattern (issue #227)', () => {
    const question = { source: 'ai', id: 'ai-1', pattern: 'wake-da', style: 'casual', en: 'E.', ja: '【わけだ】。', others: [], words: [] }
    expect(writtenPrompt([{ question, pattern: PATTERN }])).toMatch(/- level: /)
  })

  it('leaves out a question that a reader refused, also when the AI passed it, and says who refused it (issue #220)', () => {
    const store = { [hashOf(question(1))]: { key: 'te-mo-ii 1', by: 'opus' } }
    dropByReader(items(2), store, ['te-mo-ii', '1', 'unsuitable', 'Gossip about a person.'])
    expect(store[hashOf(question(1))]).toEqual({ key: 'te-mo-ii 1', by: 'reader', faults: ['unsuitable'], why: 'Gossip about a person.' })
    const drop = dropper(store)
    expect([1, 2].map((n) => drop(question(n)))).toEqual([true, false])
    expect(() => dropByReader(items(2), store, ['te-mo-ii', '3', 'unsuitable', 'No such question.'])).toThrow('te-mo-ii 3')
    expect(() => dropByReader(items(2), store, ['te-mo-ii', '2', 'ugly', 'No such fault.'])).toThrow('faults')
  })

  it('takes the same random questions of each JLPT Level every time', () => {
    const all = ['N5', 'N1'].flatMap((level) => items(30).map((item) => ({ ...item, pattern: { ...PATTERN, level } })))
    const sample = pickSample(all, 10)
    expect(sample).toEqual(pickSample([...all].reverse(), 10))
    expect(sample.filter((s) => s.pattern.level === 'N1')).toHaveLength(10)
    expect(sample.map((s) => s.question.tatoeba)).not.toEqual([...sample.map((s) => s.question.tatoeba)].sort((a, b) => a - b))
  })

  it('needs a check of all questions when over 2% of the sample fail, or over 5% of one level', () => {
    const of = (level, checked, failed) => ({ level, checked, failed })
    expect(needsFullCheck([of('N5', 100, 2), of('N1', 100, 2)])).toBe(false)
    expect(needsFullCheck([of('N5', 100, 3), of('N1', 100, 2)])).toBe(true)
    expect(needsFullCheck([of('N5', 300, 0), of('N1', 70, 4)])).toBe(true)
  })
})
