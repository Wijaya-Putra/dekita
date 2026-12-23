import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations, calculateAllReadingConjugations, getVerbForms } from './conjugate'
import { buildMeaningChoices, glossedMeaning, ingForm, meaningQuizSpecs, pastForm } from './meaningQuiz'
import { wordWithParenReading } from './furigana'
import { buildQuestionPool, DEFAULT_OPTIONS } from './options'
import type { Rules, VerbFormSet, WordsMap } from './types'

const words = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules
const conjugations = calculateAllConjugations(words, rules)
const readings = calculateAllReadingConjugations(words, rules)
const formsByWord: Record<string, VerbFormSet> = Object.fromEntries(Object.keys(words).map((key) => [key, getVerbForms(conjugations[key], readings[key])]))
const formsOf = (key: string) => formsByWord[key]

/** A seeded random source, so that a failure repeats. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
}

describe('the English meaning of a Word in a Form (issue #118)', () => {
  it.each([
    ['飲む', 'past negative', 'did not drink'],
    ['飲む', 'dictionary', 'drink / will drink'],
    ['飲む', 'polite', 'drink / will drink'],
    ['飲む', 'past', 'drank'],
    ['飲む', 'polite past', 'drank'],
    ['食べる', 'past', 'ate'],
    ['ある', 'past', 'existed, inanimate objects'],
    ['ある', 'progressive', 'is existing, inanimate objects'],
    ['飲む', 'progressive', 'is drinking'],
    ['飲む', 'nagara', 'while drinking'],
    ['飲む', 'zu', 'without drinking'],
    ['飲む', 'desire past negative', 'did not want to drink'],
    ['飲む', 'causative passive', 'is made to drink'],
    ['飲む', 'te-form', 'drink and…; please drink'],
    ['走る', 'progressive past', 'was running'],
    ['来る', 'progressive', 'is coming (spatially or temporally)'],
    ['高い', 'past negative', 'was not expensive or tall'],
    ['静かだ', 'dictionary', 'is quiet'],
    ['静かだ', 'sou', 'looks quiet'],
    ['高い', 'provisional', 'if it is expensive or tall'],
    ['飲む', 'conditional', 'if / when drink'],
    ['いい', 'tari negative', 'is sometimes not good'],
    ['実感', 'past', 'did actually feel'],
  ])('%s in the %s is "%s"', (key, form, english) => {
    expect(glossedMeaning(words[key], form)).toBe(english)
  })

  it('has no -ing English for a meaning that does not start with its verb or that joins 2 verbs', () => {
    expect(glossedMeaning(words['辿り着く'], 'progressive')).toBeNull()
    expect(glossedMeaning(words['実感'], 'progressive')).toBeNull()
    expect(glossedMeaning(words['売買'], 'nagara')).toBeNull()
    expect(glossedMeaning(words['売買'], 'past')).toBe('did buy and sell')
  })

  it('has no English for the passive Forms: their Form Gloss needs a past participle', () => {
    expect(glossedMeaning(words['飲む'], 'passive')).toBeNull()
    expect(glossedMeaning(words['飲む'], 'polite passive past')).toBeNull()
    expect(glossedMeaning(words['飲む'], 'passive te-form')).toBeNull()
  })

  it.each([
    ['make', 'making'],
    ['see', 'seeing'],
    ['die', 'dying'],
    ['be', 'being'],
    ['run', 'running'],
    ['quit', 'quitting'],
    ['begin', 'beginning'],
    ['open', 'opening'],
    ['visit', 'visiting'],
    ['eat', 'eating'],
    ['fix', 'fixing'],
    ['play', 'playing'],
    ['mimic', 'mimicking'],
    ['continue', 'continuing'],
    ['agree', 'agreeing'],
    ['dye', 'dyeing'],
    ['equip', 'equipping'],
  ])('the -ing form of "%s" is "%s"', (verb, ing) => {
    expect(ingForm(verb)).toBe(ing)
  })
})

describe('buildMeaningChoices (issue #118)', () => {
  /** The Japanese Form with its reading. */
  const noteOf = (key: string, form: string) => wordWithParenReading(formsOf(key).kanji[form][0], formsOf(key).hiragana[form][0])

  it('for many Words and Forms gives 4 different English choices: the answer, 2 other Forms of the same Word and the same Form of another Word', () => {
    const rng = seeded(1)
    const keys = Object.keys(words).filter((key) => !words[key].unverified && words[key].group !== 'copula')
    const bad: string[] = []
    let checked = 0
    for (const key of keys.filter((_, i) => i % 40 === 0)) {
      for (const form of Object.keys(formsOf(key).kanji).filter((f) => formsOf(key).kanji[f].length && glossedMeaning(words[key], f))) {
        const choices = buildMeaningChoices(key, form, words, formsOf, rng)
        checked++
        const texts = choices.map((c) => c.text)
        const right = choices.filter((c) => c.accepted)
        const sameWord = choices.filter((c) => !c.accepted && !c.note.endsWith(', another Word') && c.note === noteOf(key, c.form))
        const otherWord = choices.filter((c) => !c.accepted && c.form === form && c.note.endsWith(', another Word') && !c.note.startsWith(`${noteOf(key, form)},`))
        const problems = [
          choices.length !== 4 && `${choices.length} choices`,
          new Set(texts).size !== 4 && 'same English twice',
          (right.length !== 1 || right[0].text !== glossedMeaning(words[key], form) || right[0].note !== noteOf(key, form)) && 'no single answer',
          (sameWord.length !== 2 || otherWord.length !== 1) && `mix ${sameWord.length} + ${otherWord.length}`,
        ].filter(Boolean)
        if (problems.length) bad.push(`${key} ${form}: ${problems.join(', ')}`)
      }
    }
    expect(checked).toBeGreaterThan(3000)
    expect(bad.slice(0, 10)).toEqual([])
  })

  it('takes the 2 Forms of the same Word from the Form Family of the asked Form first', () => {
    for (let seed = 1; seed < 20; seed++) {
      const choices = buildMeaningChoices('飲む', 'past negative', words, formsOf, seeded(seed))
      expect(choices.find((c) => c.accepted)).toMatchObject({ text: 'did not drink', note: '飲(の)まなかった' })
      const sameWord = choices.filter((c) => !c.accepted && c.form !== 'past negative')
      expect(sameWord.map((c) => c.form).every((f) => ['dictionary', 'polite', 'negative', 'polite negative', 'past', 'polite past'].includes(f))).toBe(true)
    }
  })
})

describe('the other Word of a Meaning Quiz question (issue #193)', () => {
  const pick = (...keys: string[]): WordsMap => Object.fromEntries(keys.map((key) => [key, words[key]]))

  it('is named as another Word, with its Japanese Form', () => {
    const choices = buildMeaningChoices('飲む', 'past', pick('飲む', '書く'), formsOf, seeded(1))
    expect(choices.map((c) => c.note)).toContain('書(か)いた, another Word')
  })

  it('never has the spelling of the given Word: 弾いた can be ひいた or はじいた, so both meanings would be right', () => {
    const other = '弾く(はじく)'
    expect(formsOf(other).kanji.past[0]).toBe(formsOf('弾く').kanji.past[0])
    const choices = buildMeaningChoices('弾く', 'past', pick('弾く', other), formsOf, seeded(1))
    expect(choices).toHaveLength(4)
    expect(choices.filter((c) => c.note.endsWith('another Word'))).toEqual([])
  })
})

describe('meaningQuizSpecs (issue #118)', () => {
  const pool = buildQuestionPool(words, DEFAULT_OPTIONS)
  const formsAsked = (flags: Record<string, boolean>) =>
    new Set(meaningQuizSpecs(words, pool, formsByWord, { ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, ...flags } }).map((s) => s.transformation.to))

  it('asks only the enabled Forms: the default Forms are the plain non-past, negative and past', () => {
    expect([...formsAsked({})].sort()).toEqual(['dictionary', 'negative', 'past', 'past negative'])
    expect(formsAsked({ progressive: true })).toContain('progressive past')
    expect(formsAsked({ polite: true })).toContain('polite past')
  })

  it('never asks a passive Form or the copula', () => {
    const forms = formsAsked({ passive: true, causative: true })
    expect(forms).toContain('causative passive')
    expect([...forms].filter((f) => f.split(' ').includes('passive') && !f.includes('causative'))).toEqual([])
    const all = meaningQuizSpecs(words, Object.keys(words), formsByWord, { ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, copula: true } })
    expect(all.some((s) => words[s.entry].group === 'copula')).toBe(false)
  })

  it('asks only the Words that pass the Word filters', () => {
    const specs = meaningQuizSpecs(words, pool, formsByWord, { ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, godan: false } })
    expect(specs.length).toBeGreaterThan(0)
    expect(specs.some((s) => words[s.entry].group === 'godan')).toBe(false)
    expect(new Set(specs.map((s) => s.id)).size).toBe(specs.length)
  })
})

describe('the simple past of an English verb (issue #118)', () => {
  it.each([
    ['drink', 'drank'],
    ['eat', 'ate'],
    ['make', 'made'],
    ['play', 'played'],
    ['try', 'tried'],
    ['stop', 'stopped'],
    ['permit', 'permitted'],
    ['visit', 'visited'],
    ['refer', 'referred'],
    ['mimic', 'mimicked'],
    ['found', 'founded'],
    ['wet', 'wet'],
  ])('the past of "%s" is "%s"', (verb, past) => {
    expect(pastForm(verb)).toBe(past)
  })
})
