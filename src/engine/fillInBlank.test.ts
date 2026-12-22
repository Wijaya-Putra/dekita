import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import sentencesData from '@/data/sentences.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations, calculateAllReadingConjugations, getVerbForms } from './conjugate'
import { fillInBlankSpecs, splitSentence } from './fillInBlank'
import { buildQuestionPool, DEFAULT_OPTIONS } from './options'
import { buildQuestionData } from './renderQuestion'
import type { Rules, SentencesMap, VerbFormSet, WordsMap } from './types'

const words = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules
const sentences = sentencesData as unknown as SentencesMap
const conjugations = calculateAllConjugations(words, rules)
const readings = calculateAllReadingConjugations(words, rules)
const formsByWord: Record<string, VerbFormSet> = Object.fromEntries(Object.keys(words).map((key) => [key, getVerbForms(conjugations[key], readings[key])]))

describe('Example Sentences in sentences.json', () => {
  it('belong to a verified Word, have 30 characters or fewer, and blank out one Accepted Answer of their Form', () => {
    const bad: string[] = []
    for (const [key, list] of Object.entries(sentences)) {
      for (const s of list) {
        // いい, つける and おる have sentences in kana (issue #180).
        const accepted = [...(formsByWord[key]?.kanji[s.form] ?? []), ...(formsByWord[key]?.hiragana[s.form] ?? [])]
        const occurrences = s.jp.split(s.blank).length - 1
        if (!words[key] || words[key].unverified || [...s.jp].length > 30 || !accepted.includes(s.blank) || occurrences !== 1) bad.push(`${key}: ${s.jp}`)
      }
    }
    expect(bad.slice(0, 10)).toEqual([])
  })

  it('keep the hand-written sentences of the old beta mode, in the dictionary Form', () => {
    expect(sentences['食べる'].filter((s) => !s.id).map((s) => s.form)).toEqual(['dictionary', 'dictionary'])
  })
})

describe('fillInBlankSpecs', () => {
  const allOn = { ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, n2: true, n1: true } }

  it('gives one question per Word × Form that has a sentence, each with a sentence of that Form', () => {
    const specs = fillInBlankSpecs(words, sentences, buildQuestionPool(words, allOn), formsByWord, allOn)
    expect(specs.length).toBeGreaterThan(100)
    expect(new Set(specs.map((s) => s.id)).size).toBe(specs.length)
    for (const spec of specs) {
      expect(spec.sentence!.form).toBe(spec.transformation.to)
      expect(sentences[spec.entry]).toContainEqual(spec.sentence)
    }
  })

  it('still applies the Form checkboxes', () => {
    const noPast = { ...allOn, flags: { ...allOn.flags, past: false } }
    const specs = fillInBlankSpecs(words, sentences, buildQuestionPool(words, noPast), formsByWord, noPast)
    expect(specs.some((s) => s.transformation.tags.includes('past'))).toBe(false)
  })

  it('shows the sentence with the blank, the dictionary form and the Form name', () => {
    const [spec] = fillInBlankSpecs({ 食べる: words['食べる'] }, sentences, ['食べる'], formsByWord, allOn)
    const data = buildQuestionData(spec, words, conjugations, allOn, () => 0, readings, rules)
    expect(data.sentence).toEqual({ ...splitSentence(spec.sentence!.jp, spec.sentence!.blank), blank: spec.sentence!.blank, en: spec.sentence!.en, formLabel: 'dictionary form' })
    expect(data.answerKanji).toContain(spec.sentence!.blank)
    expect(data.questionHighlight).toBe('dictionary form')
  })
})

describe('splitSentence', () => {
  it('splits around the blank', () => {
    expect(splitSentence('私は六時に起きる。', '起きる')).toEqual({ before: '私は六時に', after: '。' })
  })
})
