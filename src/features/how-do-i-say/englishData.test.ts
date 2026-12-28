import { describe, expect, it } from 'vitest'
import { makeFromEnglish } from './englishHelp'
import { EXAMPLES } from './exampleQuestions'
import { buildPhrases, buildRealSentences } from './englishData'

describe('the files for the English of the learner (issue #224)', () => {
  it('has only sentences of Tatoeba, once each, with the pattern marked and no readings', () => {
    const sentences = buildRealSentences()
    expect(sentences.length).toBeGreaterThan(5000)
    expect(new Set(sentences.map(([, , id]) => id)).size).toBe(sentences.length)
    for (const [en, ja, id, pattern] of sentences) {
      expect(Number.isInteger(id), en).toBe(true)
      expect(ja, en).toMatch(/^[^【】]*(?:【[^【】]+】[^【】]*)+$/)
      expect(ja, en).not.toMatch(/[()]/)
      expect(pattern).toBeTruthy()
    }
  })

  it('gives the grammar that the examples of the empty page promise, among the first patterns (issue #226)', () => {
    const read = makeFromEnglish({ ...buildPhrases(), sentences: [] })
    for (const { english, pattern } of EXAMPLES) expect(read(english).patterns.slice(0, 3).map((found) => found.pattern).join(), english).toContain(pattern)
  })

  it('names each Grammar Pattern of the phrases', () => {
    const { patterns, phrases } = buildPhrases()
    const slugs = new Set(patterns.map(({ slug }) => slug))
    expect(phrases.flatMap((phrase) => phrase.patterns).filter((slug) => !slugs.has(slug))).toEqual([])
  })
})
