import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { formPlace } from './formFamilies'
import { buildChoices } from './choices'
import { calculateAllConjugations, calculateAllReadingConjugations, getVerbForms } from './conjugate'
import { DEFAULT_OPTIONS } from './options'
import { buildQuestionData } from './renderQuestion'
import type { DisplayMode, QuestionSpec, Rules, VerbFormSet, WordsMap } from './types'

const words = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules
const conjugations = calculateAllConjugations(words, rules)
const readings = calculateAllReadingConjugations(words, rules)
const formsOf = (key: string): VerbFormSet => getVerbForms(conjugations[key], readings[key])

/** A seeded random source, so that a failure repeats. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
}

describe('the note of a choice (issue #193)', () => {
  const noteOf = (key: string, asked: string, spelling: string, mode: DisplayMode = 'kanji') => {
    for (let seed = 1; seed < 400; seed++) {
      const found = buildChoices(asked, formsOf(key), mode, seeded(seed)).find((c) => c.text === spelling)
      if (found) return found.note
    }
  }

  it('names the Form of the choice', () => {
    expect(noteOf('食べる', 'past negative', '食べなかった')).toBe('plain past negative')
    expect(noteOf('食べる', 'past negative', '食べます')).toBe('polite form')
    expect(noteOf('食べる', 'past negative', '食べる')).toBe('dictionary form')
  })

  it.each([
    ['kanji', '食べられる'],
    ['kana', 'たべられる'],
  ] as const)('names both Forms when they have the same spelling, in %s: 食べられる is the potential and the passive', (mode, spelling) => {
    expect(noteOf('食べる', 'potential', spelling, mode)).toBe('potential or passive')
    expect(noteOf('食べる', 'passive', spelling, mode)).toBe('passive or potential')
    expect(noteOf('食べる', 'passive past', spelling, mode)).toMatch(/^(potential or passive|passive or potential)$/)
  })

  it('names one Form when the spellings differ: 書ける and 書かれる', () => {
    expect(noteOf('書く', 'potential', '書ける')).toBe('potential')
    expect(noteOf('書く', 'passive', '書かれる')).toBe('passive')
  })

  it('is different for each of the 4 choices, for many Words and Forms', () => {
    const rng = seeded(2)
    const same: string[] = []
    for (const key of Object.keys(words).filter((k, i) => i % 40 === 0 && !words[k].unverified))
      for (const form of Object.keys(formsOf(key).kanji).filter((f) => formsOf(key).kanji[f].length)) {
        const notes = buildChoices(form, formsOf(key), 'kanji', rng).map((c) => c.note)
        if (new Set(notes).size !== notes.length || notes.some((n) => !n)) same.push(`${key} ${form}: ${notes.join(' / ')}`)
      }
    expect(same).toEqual([])
  })
})

describe('buildChoices (issue #116)', () => {
  it('for many Words and Forms gives 4 different choices: the Accepted Answer and 3 real Forms of the same Word that are not Accepted Answers', () => {
    const rng = seeded(1)
    const keys = Object.keys(words).filter((key) => !words[key].unverified)
    const bad: string[] = []
    let checked = 0
    for (const key of keys.filter((_, i) => i % 40 === 0)) {
      const forms = formsOf(key)
      for (const form of Object.keys(forms.kanji)) {
        for (const mode of ['kanji', 'kana', 'kanji-paren'] as DisplayMode[]) {
          const choices = buildChoices(form, forms, mode, rng)
          checked++
          const accepted = [...forms.kanji[form], ...forms.hiragana[form]]
          const texts = choices.map((c) => c.text)
          const right = choices.filter((c) => c.accepted)
          const problems = [
            choices.length !== 4 && `${choices.length} choices`,
            new Set(texts).size !== texts.length && 'same text twice',
            new Set(choices.map((c) => c.html)).size !== choices.length && 'same shown text twice',
            (right.length !== 1 || right[0].form !== form || !accepted.includes(right[0].text)) && 'no single Accepted Answer',
            ...choices
              .filter((c) => !c.accepted)
              .map((c) => (accepted.includes(c.text) || c.text !== (mode === 'kana' ? forms.hiragana : forms.kanji)[c.form]?.[0]) && `bad Distractor ${c.form} ${c.text}`),
          ].filter(Boolean)
          if (problems.length) bad.push(`${key} ${form} ${mode}: ${problems.join(', ')}`)
        }
      }
    }
    expect(checked).toBeGreaterThan(10000)
    expect(bad.slice(0, 10)).toEqual([])
  })

  it('takes the Distractors from the Form Family of the asked Form first', () => {
    const forms = formsOf('食べる')
    for (let seed = 1; seed < 20; seed++) {
      const choices = buildChoices('past negative', forms, 'kanji', seeded(seed))
      expect(choices.map((c) => formPlace(c.form).family)).toEqual(['', '', '', ''])
      expect(choices.find((c) => c.accepted)!.text).toBe('食べなかった')
    }
  })

  it('widens to other Form Families when the Form Family of the asked Form has too few Forms, and never invents a Form', () => {
    const forms: VerbFormSet = {
      kanji: { dictionary: ['食べる'], zu: ['食べず'], progressive: ['食べている'] },
      hiragana: { dictionary: ['たべる'], zu: ['たべず'], progressive: ['たべている'] },
      furigana: { dictionary: ['食[た]べる'], zu: ['食[た]べず'], progressive: ['食[た]べている'] },
    }
    const choices = buildChoices('zu', forms, 'kanji-paren', seeded(3))
    expect(choices.map((c) => c.form).sort()).toEqual(['dictionary', 'progressive', 'zu'])
    expect(choices.map((c) => c.html).sort()).toEqual(['食(た)べず', '食(た)べている', '食(た)べる'])
  })

  it('never shows a Distractor that is also an Accepted Answer: the potential and the passive of an ichidan verb are the same word', () => {
    const forms = formsOf('食べる')
    for (let seed = 1; seed < 30; seed++) {
      const choices = buildChoices('passive', forms, 'kanji', seeded(seed))
      expect(choices.filter((c) => c.text === '食べられる')).toHaveLength(1)
    }
  })
})

describe('Choice questions in buildQuestionData (issue #116)', () => {
  const spec = { id: '食べる::dictionary::past negative', entry: '食べる', transformation: { from: 'dictionary', to: 'past negative', phrase: 'past negative', type: 'x', from_tags: [], to_tags: ['past', 'negative'], tags: [] } }
  const build = (answerStyle: 'typed' | 'choice', extra: Partial<QuestionSpec> = {}) =>
    buildQuestionData({ ...spec, ...extra }, words, conjugations, { ...DEFAULT_OPTIONS, answerStyle }, Math.random, readings, rules)

  it('a Typed question has no choices, and Typed is the default Answer Style', () => {
    expect(DEFAULT_OPTIONS.answerStyle).toBe('typed')
    expect(build('typed').choices).toBeNull()
  })

  it('a Conjugation question in Choice style has 4 choices with the Accepted Answer among them', () => {
    const { choices, answerKanji } = build('choice')
    expect(choices).toHaveLength(4)
    expect(choices!.filter((c) => c.accepted).map((c) => c.text)).toEqual([answerKanji[0]])
  })

  it('a Fill-in-the-Blank Question in Choice style has 4 choices with the Form of the blank among them (issue #117)', () => {
    const sentence = { jp: '何も食べなかった。', en: 'I ate nothing.', form: 'past negative', blank: '食べなかった' }
    const choices = build('choice', { sentence }).choices!
    expect(choices).toHaveLength(4)
    expect(choices.filter((c) => c.accepted).map((c) => c.text)).toEqual(['食べなかった'])
  })

  it('the Accepted Answer choice of a Fill-in-the-Blank Question has the spelling of the blank, not the first spelling of the Form (issue #117)', () => {
    const sentence = { jp: 'ここに来ないでください。', en: 'Please do not come here.', form: 'te-form negative', blank: '来ないで' }
    const fill = { id: '来る::fill::te-form negative', entry: '来る', transformation: { ...spec.transformation, from: 'dictionary', to: 'te-form negative' }, sentence }
    for (let i = 0; i < 10; i++) {
      const choices = build('choice', fill).choices!
      expect(choices.filter((c) => c.accepted).map((c) => c.text)).toEqual(['来ないで'])
    }
  })

  it('the Accepted Answer choice of a trick question has the spelling of the given Word (issue #117)', () => {
    const trick = { id: '来る::te-form negative::te-form negative', entry: '来る', transformation: { ...spec.transformation, from: 'te-form negative', to: 'te-form negative', tags: ['trick'] } }
    for (let i = 0; i < 20; i++) {
      const { choices, givenWordHtml } = build('choice', trick)
      expect(choices!.find((c) => c.accepted)!.html).toBe(givenWordHtml)
    }
  })
})
