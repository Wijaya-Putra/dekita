import { describe, expect, it } from 'vitest'
import { hashOf, passed } from './say-it-check.mjs'
import { choicesOf, solveAll } from './say-it-solvers.mjs'

const NAMES = Object.fromEntries(['target', 'wrong-a', 'wrong-b', 'wrong-c', 'near'].map((slug) => [slug, { slug, pattern: `〜${slug}`, meaning: `means ${slug}` }]))
const item = (n) => {
  const question = { source: 'ai', id: `ai-${n}`, pattern: 'target', style: 'casual', en: `Sentence ${n}.`, ja: '見(み)る。', others: [], words: [] }
  return { question, choices: choicesOf(question, ['wrong-a', 'target', 'wrong-b', 'wrong-c'], ['near'], NAMES) }
}
const judged = (items) => Object.fromEntries(items.map(({ question }) => [hashOf(question), { key: `target ${question.id}`, by: 'opus' }]))
/** Solvers that pick these slugs for each question, by model. */
const solvers = (picks) => {
  const calls = []
  const ask = async (prompt, model) => {
    calls.push(model)
    const questions = [...prompt.matchAll(/^(\d+)\. \[casual\] Sentence \d+\.\n((?: {3}\d+\) .*\n?)+)/gm)]
    return {
      answers: questions.map(([, n, choices]) => {
        const numbers = (picks[model] ?? ['target']).map((slug) => new RegExp(`(\\d+)\\) 〜${slug}:`).exec(choices)[1])
        return `${n}: ${numbers.join(', ')}`
      }),
    }
  }
  return { ask, calls }
}
const run = (items, store, ask) => solveAll(items, store, { ask, models: ['opus', 'sonnet', 'haiku'], size: 2, atOnce: 1, save: () => {} })

describe('the solvers of an AI-written Say It question (issue #227, ADR 0006)', () => {
  it('get the English and the style with the patterns of the hint and the related ones, and never the Japanese or the key', async () => {
    const [one] = [item(1)]
    let seen
    await run([one], judged([one]), async (prompt) => {
      seen = prompt
      return { answers: [] }
    })
    expect(seen).toContain('[casual] Sentence 1.')
    for (const { pattern, meaning } of Object.values(NAMES)) expect(seen).toContain(`${pattern}: ${meaning}`)
    expect(seen).not.toContain('見')
  })

  it('pass a question when all 3 models pick the Target Pattern', async () => {
    const items = [1, 2, 3].map(item)
    const store = judged(items)
    expect(passed(items[0].question, store)).toBe(false)
    const { ask, calls } = solvers({ haiku: ['target', 'near'] })
    expect(await run(items, store, ask)).toEqual({ asked: 3, left: 0, stopped: null })
    expect(items.every(({ question }) => passed(question, store))).toBe(true)
    expect(calls).toEqual(['opus', 'opus', 'sonnet', 'sonnet', 'haiku', 'haiku'])
  })

  it('fail a question when one model does not pick the Target Pattern, and ask no other model about it', async () => {
    const [one] = [item(1)]
    const store = judged([one])
    const { ask, calls } = solvers({ sonnet: ['near'] })
    await run([one], store, ask)
    expect(store[hashOf(one.question)]).toMatchObject({ faults: ['solvers'], why: 'sonnet picked 〜near' })
    expect(calls).toEqual(['opus', 'sonnet'])
  })

  it('fail a question when a wrong pattern of the hint says the English too', async () => {
    const [one] = [item(1)]
    const store = judged([one])
    await run([one], store, solvers({ opus: ['target', 'wrong-b'] }).ask)
    expect(store[hashOf(one.question)]).toMatchObject({ faults: ['solvers'], why: 'opus picked 〜target, 〜wrong-b' })
  })

  it('go on where a run stopped, and ask nothing about a question that the judge refused', async () => {
    const items = [1, 2, 3].map(item)
    const store = judged(items)
    store[hashOf(items[2].question)].faults = ['japanese']
    const { ask } = solvers({})
    let count = 0
    const stops = (prompt, model) => (++count === 3 ? Promise.reject(new Error('limit')) : ask(prompt, model))
    expect(await run(items, store, stops)).toEqual({ asked: 2, left: 2, stopped: 'limit' })
    const { ask: again, calls } = solvers({})
    expect(await run(items, store, again)).toMatchObject({ left: 0, stopped: null })
    expect(calls).toEqual(['haiku'])
  })
})
