// The hints of Say It (issue #216): how a wrong pattern is chosen, and the check of the shipped ones. Fast, no AI, runs in `npm run check`.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { readDir } from './build-grammar-sentences.mjs'
import { LEVELS, readPatterns } from './jlpt-patterns.mjs'
import { NEVER_WRONG, SENSES, sensesOf } from './pattern-senses.mjs'
import { hintOf, hintsFile, makeHints, plainText } from './say-it-hints.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const patterns = readPatterns(readDir(join(root, 'content', 'grammar')))
const bySlug = Object.fromEntries(patterns.map((p) => [p.slug, p]))
const BIKE = { tatoeba: 221549, pattern: 'te-mo-ii', en: 'Can I use this bike?', ja: 'この自転車(じてんしゃ)を【使(つか)ってもいい】ですか。', others: ['この自転車(じてんしゃ)、借(か)りられますか。'] }
const offered = (question, interchangeable) => makeHints(patterns, interchangeable)({ ...BIKE, ...question }).map((p) => p.slug)

describe('the wrong patterns of a hint (issue #216)', () => {
  it('leave out what the English can mean, and another way to say the Target Pattern', () => {
    const must = offered({ pattern: 'nakereba-naranai-nakute-wa-ikenai', en: 'I have to go home.', ja: '家(いえ)に【帰(かえ)らなければならない】。', others: [] })
    expect(must).toContain('ga-hoshii')
    expect(must).not.toContain('te-wa-ikenai')
    const wish = offered({ pattern: 'ta', en: 'I wanted to eat, but there was no time.', ja: '時間(じかん)が【なかった】。', others: [] })
    expect(wish).not.toContain('tai')
    expect(wish).not.toContain('ga-hoshii')
  })

  it('leave out the patterns of every known translation of the English', () => {
    const question = { pattern: 'ta', en: 'He came home.', ja: '彼(かれ)が【帰(かえ)った】。', others: [] }
    expect(offered(question)).toContain('dake')
    expect(offered({ ...question, others: ['彼(かれ)だけ帰(かえ)った。'] })).not.toContain('dake')
  })

  it('leave out Interchangeable Patterns, in both directions, and patterns above the level', () => {
    const [first] = offered({})
    expect(offered({}, [['te-mo-ii', first]])).not.toContain(first)
    expect(offered({}, [[first, 'te-mo-ii']])).not.toContain(first)
    expect(offered({}).filter((slug) => bySlug[slug].level !== 'N5')).toEqual([])
  })

  it('know the senses of every Grammar Pattern, and name no other', () => {
    const named = [...NEVER_WRONG, ...Object.values(SENSES).flatMap((sense) => sense.patterns)]
    expect(named.filter((slug) => !bySlug[slug])).toEqual([])
    expect(patterns.filter((p) => !NEVER_WRONG.has(p.slug) && !sensesOf(p.slug).length).map((p) => p.slug)).toEqual([])
  })

  it('a question with fewer than 3 has no hint', () => {
    expect(hintOf(BIKE, () => [bySlug.tai, bySlug.dake])).toBeNull()
  })
})

describe('the shipped hints (issue #216)', () => {
  const read = (...path) => readFileSync(join(root, 'data', 'say-it', ...path), 'utf8')

  it.each(LEVELS)('%s: are those of the shipped questions (npm run say-it-hints)', (level) => {
    const file = `${level.toLowerCase()}.json`
    const { questions } = JSON.parse(read(file))
    expect(read('hints', file) === hintsFile(questions, patterns, makeHints(patterns))).toBe(true)
  }, 30_000)

  it('each have the Target Pattern and 3 others that are in no known translation', () => {
    const bad = LEVELS.flatMap((level) => {
      const file = `${level.toLowerCase()}.json`
      const { hints } = JSON.parse(read('hints', file))
      return JSON.parse(read(file)).questions.flatMap((q) => {
        const slugs = hints[q.pattern]?.[q.tatoeba ?? q.id] ?? []
        const wrong = slugs.filter((slug) => slug !== q.pattern)
        const texts = [q.ja, ...q.others].map(plainText)
        const good = new Set(slugs).size === 4 && wrong.length === 3 && !wrong.some((slug) => texts.some((text) => bySlug[slug].re.test(text)))
        return good ? [] : [`${q.pattern} ${q.tatoeba ?? q.id}`]
      })
    })
    expect(bad).toEqual([])
  })
})
