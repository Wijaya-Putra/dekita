import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { readDir } from './build-grammar-sentences.mjs'
import { loadSite, makeBuilder } from './build-say-it.mjs'
import { readPatterns } from './jlpt-patterns.mjs'
import { makeTokenizer } from './reading.mjs'
import { addBatch, readWritten } from './say-it-written.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
let deps
beforeAll(async () => {
  const tokenize = await makeTokenizer()
  const patterns = readPatterns(readDir(join(root, 'content', 'grammar')))
  deps = { patterns, tokenize, build: makeBuilder({ ...(await loadSite()), tokenize }), inJmdict: (word) => word !== '食べる', wrongChoices: () => [1, 2, 3], shipped: [], failed: () => false }
}, 60_000)

const add = (batch, written = [], more = {}) => addBatch(batch, written, { ...deps, ...more })
const OLD = { pattern: 'kuse-ni', ja: '何も知らないくせに、文句ばかり言うな。', en: "Don't just complain when you know nothing." }

describe('a batch of AI-written Say It sentences (issue #227)', () => {
  it('holds only the pattern, the Japanese and the English; the script adds the readings, the Target Pattern, the style and the ID', () => {
    const { written, added, refused } = add({ 'kuse-ni': [['知っているくせに、教えてくれない。', "He knows, but he won't tell me."]] }, [OLD])
    expect(refused).toEqual([])
    expect(written).toEqual([OLD, { pattern: 'kuse-ni', ja: '知っているくせに、教えてくれない。', en: "He knows, but he won't tell me." }])
    expect(added).toEqual([{ source: 'ai', id: expect.stringMatching(/^ai-[0-9a-f]{8}$/), pattern: 'kuse-ni', style: 'casual', en: "He knows, but he won't tell me.", ja: '【知(し)っているくせに】、教(おし)えてくれない。', others: [], words: [] }])
  })

  it.each([
    ['知ってるくせに。', 'He knows.', { length: 9 }, 'has fewer than 8 or more than 40 characters'],
    ['知っているのに、何も教えてくれない。', 'He knows, but he says nothing.', {}, 'does not have the pattern: its text search finds nothing'],
    ['田中は知っているくせに、何も言わない。', 'He knows, but he says nothing.', {}, 'has the name of a person: 田中'],
    ['食べるくせに、おいしくないと言う。', 'He eats it, but says it is bad.', {}, 'has a word that kuromoji or JMdict does not know: 食べる'],
    ['知っているくせに。何も言わない。', 'He knows, but he says nothing.', {}, 'is more than one sentence'],
    ['「知っているくせに」と言われた。', 'I was told that I knew.', {}, 'has quotes'],
    ['彼は知っているくせに黙っています', 'He knows, but he says nothing.', {}, 'has no 。, ？ or ！ at its end'],
    ['知っているくせに、何も言わない。', 'He knows, but he says nothing', {}, 'has no full stop, ? or ! at the end of its English'],
    ['知っているくせに、何も言わない。', 'He knows 全部.', {}, 'has Japanese in its English'],
  ])('refuses %s before any AI call', (ja, en, _, why) => {
    const { written, refused } = add({ 'kuse-ni': [[ja.length < 9 ? 'くせに。' : ja, en]] })
    expect(written).toEqual([])
    expect(refused).toEqual([{ pattern: 'kuse-ni', ja: expect.any(String), why }])
  })

  it('refuses a sentence that is there already, that failed the AI check, or that is nearly the same as another one', () => {
    const near = ['何も知らないくせに、文句ばかり言うんだ。', 'You complain a lot, although you know nothing.']
    expect(add({ 'kuse-ni': [near] }, [OLD]).refused[0].why).toBe(`is nearly the same as ${OLD.ja}`)
    expect(add({ 'kuse-ni': [near, near] }).refused).toHaveLength(1)
    const fine = ['知っているくせに、教えてくれない。', "He knows, but he won't tell me."]
    expect(add({ 'kuse-ni': [fine] }, [], { failed: () => true }).refused[0].why).toBe('failed the AI check before')
    expect(add({ 'kuse-ni': [fine] }, [], { shipped: [{ pattern: 'da', en: fine[1], ja: 'x' }] }).refused[0].why).toBe('has the English of another question')
  })

  it('refuses a sentence that gives no hint, and stops at a pattern that does not exist', () => {
    expect(add({ 'kuse-ni': [['知っているくせに、教えてくれない。', 'He knows.']] }, [], { wrongChoices: () => [1, 2] }).refused[0].why).toBe('has fewer than 3 wrong patterns for a hint: its English can mean too many')
    expect(() => add({ kuseni: [] })).toThrow('no Grammar Pattern kuseni')
  })
})

describe('the AI-written sentences of the repo (issue #227)', () => {
  it('still keep the rules that need no dictionary file', () => {
    const batch = Object.fromEntries(Object.entries(Object.groupBy(readWritten(), (s) => s.pattern)).map(([slug, list]) => [slug, list.map((s) => [s.ja, s.en])]))
    expect(add(batch, [], { inJmdict: () => true }).refused).toEqual([])
  })
})
