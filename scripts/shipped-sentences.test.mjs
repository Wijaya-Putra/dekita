// The content check of ADR 0006 over the shipped Example Sentences: fast, no AI, runs in `npm run check`.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import * as engine from '../src/engine/index.ts'
import { QUESTIONS_MIN, readDir, readMatches, readUseMatches } from './build-grammar-sentences.mjs'
import { curatedAnswers, findAnswers, judge, MISREAD } from './build-sentences.mjs'
import { markBlank } from './particle-questions.mjs'
import { makeTokenizer } from './reading.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const json = (name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'))

/** entries: [key, Example Sentences, hasAnswer(sentence, japanese)]. Returns "set key: sentence (why)" for each bad sentence. */
function problems(set, entries) {
  const found = []
  for (const [key, list, hasAnswer] of entries) {
    for (const s of list) {
      const ja = s.jp ?? s.ja
      if (!ja?.trim() || !s.en?.trim()) found.push(`${set} ${key}: ${ja} (no Japanese or no translation)`)
      else if (!hasAnswer(s, ja)) found.push(`${set} ${key}: ${ja} (the answer is not in the sentence)`)
    }
  }
  return found
}

describe('the shipped Example Sentences (issue #119)', () => {
  it('of a Word each have a translation and contain their Blank', () => {
    const entries = Object.entries(json('sentences.json')).map(([word, list]) => [word, list, (s, ja) => !!s.blank && ja.includes(s.blank)])
    expect(problems('Word', entries)).toEqual([])
  })

  it('of a Grammar Pattern each have a translation and contain a match of the Grammar Pattern', () => {
    const matches = readMatches(readDir(join(root, 'content', 'grammar')))
    const entries = Object.entries(json('grammar-sentences.json')).map(([slug, list]) => [slug, list, (_, ja) => !!matches[slug]?.re.test(ja)])
    expect(problems('Grammar Pattern', entries)).toEqual([])
  })

  it('of a Particle each have a translation and contain a match of their use', () => {
    const matches = readUseMatches(readDir(join(root, 'content', 'particles')))
    const entries = Object.entries(json('particle-sentences.json')).flatMap(([slug, uses]) => uses.map((list, i) => [`${slug}#${i}`, list, (_, ja) => !!matches[`${slug}#${i}`]?.re.test(ja)]))
    expect(problems('Particle', entries)).toEqual([])
  })

  it('fail the check when one has no translation or does not contain its answer', () => {
    const entries = [['書く', [{ jp: '手紙を書く。', en: '', blank: '書く' }, { jp: '手紙を読む。', en: 'x', blank: '書く' }, { jp: '手紙を書く。', en: 'x', blank: '書く' }], (s, ja) => ja.includes(s.blank)]]
    expect(problems('Word', entries)).toEqual(['Word 書く: 手紙を書く。 (no Japanese or no translation)', 'Word 書く: 手紙を読む。 (the answer is not in the sentence)'])
  })
})

/** "Word: sentence (label)" for each Example Sentence that the rules of build-sentences.mjs do not keep with this Form and Blank. */
function labelProblems(sentences, tokenize) {
  const { words, answerIndex } = curatedAnswers(engine)
  const found = []
  for (const [word, list] of Object.entries(sentences)) {
    for (const s of list) {
      const matches = findAnswers(s, answerIndex, tokenize).get(word)
      const verdict = matches ? judge(matches, s.jp) : { ok: false }
      if (!verdict.ok || verdict.form !== s.form || verdict.blank !== s.blank || MISREAD[words[word].dictionary]?.includes(s.id)) found.push(`${word}: ${s.jp} (${s.form})`)
    }
  }
  return found
}

describe('the Form labels of the shipped Example Sentences (issue #178)', () => {
  let tokenize
  beforeAll(async () => {
    tokenize = await makeTokenizer()
  }, 60_000)

  it('are the Form in which the sentence holds the Word', () => {
    expect(labelProblems(json('sentences.json'), tokenize)).toEqual([])
  }, 60_000)

  it('fail the check when the sentence holds another Form or another Word', () => {
    const sentences = {
      読む: [{ jp: '僕らは読めた。', en: 'We could read.', form: 'imperative', blank: '読め' }],
      いる: [{ jp: '門の前に犬がいる。', en: 'There is a dog in front of the gate.', form: 'dictionary', blank: 'いる' }, { jp: '本を読んでいる。', en: 'I am reading a book.', form: 'dictionary', blank: 'いる' }],
    }
    expect(labelProblems(sentences, tokenize)).toEqual(['読む: 僕らは読めた。 (imperative)', 'いる: 本を読んでいる。 (dictionary)'])
  })
})

/** "Particle: sentence (why)" for each bad Particle Question, and for an offered Particle with fewer than QUESTIONS_MIN. */
function questionProblems(questions, tokenize) {
  const particles = Object.values(questions).map((q) => q.particle)
  const found = []
  for (const { particle, offered, sentences } of Object.values(questions)) {
    if (offered && sentences.length < QUESTIONS_MIN) found.push(`${particle}: offered with ${sentences.length} sentences`)
    for (const s of sentences) {
      const { blank, kanaBlank } = markBlank(tokenize(s.ja), particle, particles)
      if (!s.en?.trim() || !s.kana?.trim()) found.push(`${particle}: ${s.ja} (no translation or no reading)`)
      else if (String(blank) !== String(s.blank) || String(kanaBlank) !== String(s.kanaBlank) || s.kana.slice(...s.kanaBlank) !== particle) found.push(`${particle}: ${s.ja} (the blank is not at the Particle token)`)
    }
  }
  return found
}

describe('the shipped Particle Questions (issue #120)', () => {
  let tokenize
  beforeAll(async () => {
    tokenize = await makeTokenizer()
  }, 60_000)

  it('each have a translation, a reading and a blank at the Particle token, and an offered Particle has the minimum of sentences', () => {
    expect(questionProblems(json('particle-questions.json'), tokenize)).toEqual([])
  })

  it('exist for every Particle', () => {
    expect(Object.keys(json('particle-questions.json'))).toEqual(Object.keys(readDir(join(root, 'content', 'particles'))).sort())
  })

  it('fail the check for a blank at the wrong place, a missing reading or too few sentences', () => {
    const good = { id: 1, ja: '駅へ行く。', en: 'x', kana: 'えきへいく。', blank: [1, 2], kanaBlank: [2, 3] }
    const questions = { e: { particle: 'へ', offered: true, sentences: [good, { ...good, blank: [0, 1] }, { ...good, kana: '' }] } }
    expect(questionProblems(questions, tokenize)).toEqual([
      'へ: offered with 3 sentences',
      'へ: 駅へ行く。 (the blank is not at the Particle token)',
      'へ: 駅へ行く。 (no translation or no reading)',
    ])
  })
})
