import { describe, expect, it } from 'vitest'
import type { QuizOptions, Transformation, WordConjugations, WordsMap } from './types'
import { DEFAULT_OPTIONS } from './options'
import commonData from '@/data/jmdict-common.json'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations, getVerbForms } from './conjugate'
import { countQuestions, pickQuestionSpec, pickQuestionSpecs } from './pickQuestion'
import { calculateTransformations } from './transformations'
import type { Rules } from './types'

// Deterministic RNG so pool-exhaustion / retry logic is reproducible in tests.
function seededRng(seed: number) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff
    return state / 0x7fffffff
  }
}

const words: WordsMap = {
  なる: {
    group: 'godan', dictionary: 'なる', meaning: 'to become', reading: 'なる', level: 'N5',
    word: 'なる', id: '1', sentences: ['', ''], tags: ['n5'], notes: [''],
  },
  やる: {
    group: 'godan', dictionary: 'やる', meaning: 'to do', reading: 'やる', level: 'N5',
    word: 'やる', id: '2', sentences: ['', ''], tags: ['n5'], notes: [''],
  },
}

const conjugations: Record<string, WordConjugations> = {
  なる: { dictionary: { forms: ['なる'] }, negative: { forms: ['ならない'] } },
  やる: { dictionary: { forms: ['やる'] }, negative: { forms: ['やらない'] } },
}

const transformations: Transformation[] = [
  { from: 'dictionary', to: 'negative', phrase: 'negative', type: 'negative', from_tags: [], to_tags: ['negative'], tags: ['negative'] },
]

function options(overrides: Record<string, boolean> = {}): QuizOptions {
  return { ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, ...overrides } }
}

describe('pickQuestionSpec', () => {
  it('returns a spec drawn from the pool with a matching stable id', () => {
    const spec = pickQuestionSpec({
      words,
      conjugations,
      transformations,
      questionPool: ['なる', 'やる'],
      options: options(),
      rng: seededRng(42),
    })

    expect(spec).toBeDefined()
    expect(['なる', 'やる']).toContain(spec!.entry)
    expect(spec!.id).toBe(`${spec!.entry}::dictionary::negative`)
  })

  it('never returns a spec disallowed by the active filters', () => {
    for (let seed = 0; seed < 50; seed++) {
      const spec = pickQuestionSpec({
        words,
        conjugations,
        transformations,
        questionPool: ['なる', 'やる'],
        options: options({ negative: false }), // negative disabled -> only transformation available is filtered out
        rng: seededRng(seed),
        maxAttempts: 50,
      })
      expect(spec).toBeUndefined()
    }
  })

  it('drops a word from the retry pool once it proves invalid for the drawn transformation, and keeps trying the rest', () => {
    const wordsWithOneInvalid: WordsMap = {
      ...words,
      無効: {
        group: 'godan', dictionary: '無効', meaning: 'invalid test word', reading: 'むこう', level: 'N5',
        word: '無効', id: '3', sentences: ['', ''], tags: ['n5'], notes: [''],
      },
    }
    const conjugationsWithOneInvalid: Record<string, WordConjugations> = {
      ...conjugations,
      無効: { dictionary: { forms: ['無効'] } }, // no 'negative' key at all -> always fails validQuestion
    }

    for (let seed = 0; seed < 30; seed++) {
      const spec = pickQuestionSpec({
        words: wordsWithOneInvalid,
        conjugations: conjugationsWithOneInvalid,
        transformations,
        questionPool: ['なる', 'やる', '無効'],
        options: options(),
        rng: seededRng(seed),
        maxAttempts: 100,
      })
      expect(spec).toBeDefined()
      expect(spec!.entry).not.toBe('無効') // the permanently-invalid word must never be returned
    }
  })

  it('returns undefined when the question pool is empty', () => {
    const spec = pickQuestionSpec({
      words,
      conjugations,
      transformations,
      questionPool: [],
      options: options(),
      rng: seededRng(1),
    })
    expect(spec).toBeUndefined()
  })

  it('respects trickKeepChance: with chance 0, a trick-only transformation set never resolves', () => {
    const trickTransformations: Transformation[] = [
      { from: 'negative', to: 'negative', phrase: 'negative', type: 'negative', from_tags: ['negative'], to_tags: ['negative'], tags: ['negative', 'trick'] },
    ]
    const spec = pickQuestionSpec({
      words,
      conjugations,
      transformations: trickTransformations,
      questionPool: ['なる'],
      options: options(),
      rng: seededRng(7),
      trickKeepChance: 0,
      maxAttempts: 20,
    })
    expect(spec).toBeUndefined()
  })

  it('respects trickKeepChance: with chance 1, a trick-only transformation always resolves', () => {
    const trickTransformations: Transformation[] = [
      { from: 'negative', to: 'negative', phrase: 'negative', type: 'negative', from_tags: ['negative'], to_tags: ['negative'], tags: ['negative', 'trick'] },
    ]
    const spec = pickQuestionSpec({
      words,
      conjugations,
      transformations: trickTransformations,
      questionPool: ['なる'],
      options: options(),
      rng: seededRng(7),
      trickKeepChance: 1,
    })
    expect(spec?.entry).toBe('なる')
  })

  // Regression: with a large word list spread across many JLPT levels, a
  // narrow filter (e.g. a single level) can leave only a tiny fraction of the
  // full word x transformation cross product valid. Sampling from the full
  // cross product made the fixed attempt cap unreliable; pre-filtering by
  // word/transformation before sampling should keep it reliable regardless
  // of how sparse the valid set is within the full space.
  it('reliably finds a match even when valid pairs are a tiny fraction of a large search space', () => {
    const bigWords: WordsMap = {}
    const bigConjugations: Record<string, WordConjugations> = {}
    const wordCount = 3000
    const targetLevel = 'n3'

    const otherLevels = ['n1', 'n2', 'n4', 'n5']
    for (let i = 0; i < wordCount; i++) {
      const key = `word${i}`
      const level = i === 0 ? targetLevel : otherLevels[i % otherLevels.length] // only word0 is n3
      bigWords[key] = {
        group: 'godan', dictionary: key, meaning: '', reading: key, level,
        word: key, id: String(i), sentences: ['', ''], tags: ['godan', level], notes: [''],
      }
      bigConjugations[key] = { dictionary: { forms: [key] }, negative: { forms: [key + 'nai'] } }
    }

    const manyTransformations: Transformation[] = Array.from({ length: 500 }, (_, i) => ({
      from: 'dictionary',
      to: 'negative',
      phrase: 'negative',
      type: i === 0 ? 'negative' : 'other-type-' + i, // only the first transformation matches questionFocus below
      from_tags: [],
      to_tags: ['negative'],
      tags: ['negative'],
    }))

    const narrowOptions: QuizOptions = { ...options(), questionFocus: 'negative' }

    for (let seed = 0; seed < 20; seed++) {
      const spec = pickQuestionSpec({
        words: bigWords,
        conjugations: bigConjugations,
        transformations: manyTransformations,
        questionPool: Object.keys(bigWords),
        options: { ...narrowOptions, flags: { ...narrowOptions.flags, n3: true, n5: false, n4: false } },
        rng: seededRng(seed * 97 + 3),
        maxAttempts: 800,
      })
      expect(spec).toBeDefined()
      expect(spec!.entry).toBe('word0')
    }
  })
})

describe('pickQuestionSpecs (issue #190)', () => {
  const rules = rulesData as unknown as Rules
  const real = { ...(commonData as unknown as WordsMap), ...(wordsData as unknown as WordsMap) }
  const realConjugations = calculateAllConjugations(real, rules)
  const all = {
    words: real,
    conjugations: realConjugations,
    formsByWord: Object.fromEntries(Object.keys(real).map((key) => [key, getVerbForms(realConjugations[key])])),
    transformations: calculateTransformations(realConjugations),
    questionPool: Object.keys(real),
    options: options(),
  }
  const isTrick = (spec: { transformation: Transformation }) => spec.transformation.tags.includes('trick')

  it('gives every question of a small pool once, and the trick questions only when there is nothing else', () => {
    const deps = { ...all, questionPool: ['来る'] }
    // 4 Forms: 8 changes and 4 trick questions.
    expect(countQuestions(deps)).toBe(12)
    for (let seed = 1; seed <= 30; seed++) {
      const specs = pickQuestionSpecs({ ...deps, rng: seededRng(seed) }, 50)
      expect(new Set(specs.map((spec) => spec.id)).size).toBe(12)
      expect(specs.filter(isTrick)).toHaveLength(4)
    }
    const tricksAtEight = Array.from({ length: 30 }, (_, seed) => pickQuestionSpecs({ ...deps, rng: seededRng(seed + 1) }, 8).filter(isTrick).length)
    expect(Math.max(...tricksAtEight)).toBeLessThan(4)
  })

  it('keeps trick questions rare in a large pool', () => {
    const specs = pickQuestionSpecs({ ...all, rng: seededRng(3) }, 1000)
    expect(specs).toHaveLength(1000)
    expect(specs.filter(isTrick).length).toBeGreaterThan(5)
    expect(specs.filter(isTrick).length).toBeLessThan(80)
  })

  it('gives nothing when the options allow nothing', () => {
    expect(pickQuestionSpecs({ ...all, options: options({ plain: false }) }, 10)).toEqual([])
  })
})

describe('The Question Focus "Godan て / た form" (issue #190)', () => {
  const rules = rulesData as unknown as Rules

  it('has the same Forms for 行く, 問う and くださる as for a godan verb', () => {
    const tagged = (group: string) => Object.keys(rules[group]).filter((form) => rules[group][form].tetakei).sort()
    expect(tagged('godan')).toContain('te-form')
    for (const group of ['iku', 'tou', 'honorific']) expect(tagged(group)).toEqual(tagged('godan'))
  })

  it('asks 行く → 行って, but not 行く → 行かない', () => {
    const words = { 行く: (wordsData as unknown as WordsMap).行く }
    const conjugations = calculateAllConjugations(words, rules)
    const options: QuizOptions = { ...DEFAULT_OPTIONS, questionFocus: 'tetakei', flags: { ...DEFAULT_OPTIONS.flags, 'te-form': true, trick: false } }
    const specs = pickQuestionSpecs({ words, conjugations, transformations: calculateTransformations(conjugations), questionPool: ['行く'], options }, 500)
    const ids = specs.map((spec) => spec.id)
    expect(ids).toContain('行く::dictionary::te-form')
    expect(ids).toContain('行く::dictionary::past')
    expect(ids).not.toContain('行く::dictionary::negative')
  })
})
