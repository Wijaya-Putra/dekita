import { describe, expect, it } from 'vitest'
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

  it('names each Grammar Pattern of the phrases', () => {
    const { patterns, phrases } = buildPhrases()
    const slugs = new Set(patterns.map(({ slug }) => slug))
    expect(phrases.flatMap((phrase) => phrase.patterns).filter((slug) => !slugs.has(slug))).toEqual([])
  })
})
