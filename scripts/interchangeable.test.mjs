// The Interchangeable Patterns of Say It (issue #218): the change of a sentence, the rules of the list, and the shipped data. Fast, no AI, runs in `npm run check`.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import * as engine from '../src/engine/index.ts'
import { findWords, wordForms } from '../src/engine/wordForms.ts'
import { readDir } from './build-grammar-sentences.mjs'
import { GROUPS } from './interchangeable-patterns.mjs'
import { interchangeableSlugs, levelFile, makeSwap, pairsOf, passedPairs, plainText, readGrammar } from './interchangeable.mjs'
import { LEVELS, readPatterns } from './jlpt-patterns.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const grammar = readGrammar()
const swap = makeSwap({ ...engine, findWords, wordForms }, grammar)
const patterns = Object.fromEntries(readPatterns(readDir(join(root, 'content', 'grammar'))).map((p) => [p.slug, p]))
const pairs = passedPairs()
const read = (...path) => JSON.parse(readFileSync(join(root, 'data', 'say-it', ...path), 'utf8'))
const files = LEVELS.map((level) => ({ level, file: `${level.toLowerCase()}.json` }))

/** The sentences with another pattern, by the list of candidates. */
const changed = (ja, pattern, style = 'casual') => GROUPS.flatMap((group) => swap(ja, group, pattern, style).map((way) => way.ja))

describe('a sentence with another pattern (issue #218)', () => {
  it('keeps the readings, the marks and the tense', () => {
    expect(changed('薬(くすり)を【飲(の)まなければなりませんでした】。', 'nakereba-naranai-nakute-wa-ikenai', 'polite')).toContain('薬(くすり)を【飲(の)まないといけませんでした】。')
    expect(changed('それは(わ)【星(ほし)についての】本(ほん)です。', 'ni-tsuite', 'polite')).toEqual(['それは(わ)【星(ほし)に関(かん)する】本(ほん)です。'])
  })

  it('puts the Word in the Form that the other pattern needs', () => {
    expect(changed('彼(かれ)は(わ)【泳(およ)げなかった】。', 'eru-rareru-potential')).toEqual(['彼(かれ)は(わ)【泳(およ)ぐことができなかった】。'])
    expect(changed('ここへ(え)【来(く)ることができます】。', 'koto-ga-dekiru', 'polite')).toEqual(['ここへ(え)【来(こ)られます】。'])
    expect(changed('【急(いそ)がなくてもいい】よ。', 'nakute-mo-ii')).toContain('【急(いそ)ぐ必要(ひつよう)は(わ)ない】よ。')
    expect(changed('【無茶(むちゃ)しなければよかった】。', 'ba-yokatta')).toEqual(['【無茶(むちゃ)しなかったらよかった】。'])
  })

  it('reads the words around the pattern: 〜てもいいですか needs 〜ても構いませんか', () => {
    expect(changed('【使(つか)ってもいい】ですか。', 'te-mo-ii', 'polite')).toContain('【使(つか)っても構(かま)いません】か。')
    expect(changed('【使(つか)ってもいい】ですか。', 'te-mo-ii', 'polite').join()).not.toContain('構(かま)わない】ですか')
  })

  it('is left out where a limit of the list says so', () => {
    const contraction = changed('もう【寝(ね)なければならない】と思(おも)う。', 'nakereba-naranai-nakute-wa-ikenai')
    expect(contraction).toContain('もう【寝(ね)ないといけない】と思(おも)う。')
    expect(contraction.join()).not.toContain('なきゃ')
    expect(changed('【指示(しじ)に従(したが)って】ください。', 'ni-shitagatte', 'polite')).toEqual([])
    expect(changed('【駅(えき)へ(え)】の道(みち)', 'e')).toEqual([])
  })
})

describe('the list of Interchangeable Patterns (issue #218)', () => {
  it('names Grammar Patterns that exist, and one in each pair at least', () => {
    const slugs = GROUPS.flatMap((group) => [...(group.only ?? []), ...group.ways.map(([slug]) => slug)]).filter((slug) => slug !== null)
    expect(slugs.filter((slug) => !patterns[slug])).toEqual([])
    expect(pairsOf(GROUPS).filter(({ ways }) => !ways[0].pattern && !ways[1].pattern)).toEqual([])
  })

  it('has pairs that passed the AI check for all JLPT Levels', () => {
    const levels = new Set(pairs.flatMap(({ ways }) => ways.flatMap(({ pattern }) => (pattern ? [patterns[pattern].level] : []))))
    expect([...levels].sort()).toEqual(['N1', 'N2', 'N3', 'N4', 'N5'])
  })

  it('gives the hint every two patterns that it must not offer together', () => {
    const slugs = interchangeableSlugs().map((pair) => [...pair].sort().join(' '))
    expect(slugs).toContain('nai-to-ikenai-nakucha nakereba-naranai-nakute-wa-ikenai')
    expect(slugs).toContain('te-mo-ii te-mo-kamawanai')
    const offered = LEVELS.flatMap((level) => Object.entries(read('hints', `${level.toLowerCase()}.json`).hints).flatMap(([slug, of]) => [...new Set(Object.values(of).flat())].map((other) => [slug, other].sort().join(' '))))
    expect(offered.length).toBeGreaterThan(1000)
    expect(offered.filter((pair) => slugs.includes(pair))).toEqual([])
  })
})

describe('the shipped Interchangeable Patterns (issue #218)', () => {
  it.each(files)('$level: are those of the shipped questions, from pairs that passed the AI check only (npm run interchangeable)', ({ file }) => {
    const shipped = readFileSync(join(root, 'data', 'say-it', 'interchangeable', file), 'utf8')
    expect(shipped === levelFile(read(file).questions, pairs, swap)).toBe(true)
  })

  it.each(files)('$level: each other way is Correct, and the note names both patterns', ({ level, file }) => {
    const questions = engine.withWays(engine.sayItQuestions(read(file), level), read('interchangeable', file)).filter((q) => q.same)
    expect(questions.length).toBeGreaterThan(20)
    // Every 5th question: a grade takes some milliseconds.
    const bad = questions.filter((_, i) => i % 5 === 0).flatMap((q) =>
      q.same.ways.flatMap((way) => {
        const { result, note } = engine.gradeSayIt(plainText(way.ja), q, grammar)
        const known = note.includes('other words differ')
        return result === 'correct' && (known || (note.includes(way.name) && note.includes(q.same.name))) ? [] : [`${q.pattern}: ${plainText(way.ja)}: ${result} ${note}`]
      }),
    )
    expect(bad).toEqual([])
  })
})
