import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations } from './conjugate'
import { changeWording, fillInWording, formName, shortWording } from './questionWording'
import { calculateTransformations, fillInBlankTransformation, meaningTransformation } from './transformations'
import type { Rules, WordsMap } from './types'

const transformations = calculateTransformations(calculateAllConjugations(wordsData as unknown as WordsMap, rulesData as unknown as Rules))
const change = (from: string, to: string) => transformations.find((t) => t.from === from && t.to === to && !t.tags.includes('trick'))!
const trick = (form: string, phrase: string) => transformations.find((t) => t.from === form && t.to === form && t.phrase === phrase)!

describe('changeWording (issue #192)', () => {
  it.each([
    // One Form of the plain and polite family to another.
    ['dictionary', 'past', 'Change to the past.', 'past'],
    ['past', 'dictionary', 'Change to the present.', 'present'],
    ['negative', 'dictionary', 'Change to the affirmative.', 'affirmative'],
    ['negative', 'past negative', 'Change to the past. Keep it negative.', 'past'],
    ['past', 'past negative', 'Change to the negative. Keep it past.', 'negative'],
    ['past negative', 'polite past negative', 'Change to the polite form. Keep it past and negative.', 'polite form'],
    ['polite', 'dictionary', 'Change to the plain form.', 'plain form'],
    ['polite past negative', 'polite negative', 'Change to the present. Keep it polite and negative.', 'present'],
    // Into another family.
    ['negative', 'te-form negative', 'Change to the te-form. Keep it negative.', 'te-form'],
    ['dictionary', 'conditional', 'Change to the conditional (〜たら).', 'conditional (〜たら)'],
    ['dictionary', 'provisional', 'Change to the provisional (〜ば).', 'provisional (〜ば)'],
    ['polite past', 'polite causative past', 'Change to the causative. Keep it polite and past.', 'causative'],
    ['past negative', 'desire past negative', 'Change to the 〜たい form. Keep it past and negative.', '〜たい form'],
    ['polite', 'polite obligation', 'Change to the obligation form (must). Keep it polite.', 'obligation form (must)'],
    ['dictionary', 'sonkeigo', 'Change to the honorific form (尊敬語).', 'honorific form (尊敬語)'],
    // Inside another family.
    ['desire', 'desire negative', 'Change to the negative. Keep the 〜たい form.', 'negative'],
    ['desire polite', 'desire polite past', 'Change to the past. Keep it polite, in the 〜たい form.', 'past'],
    ['te-form negative', 'te-form', 'Change to the affirmative. Keep the te-form.', 'affirmative'],
    ['imperative', 'imperative negative', 'Change to the negative. Keep it imperative.', 'negative'],
    ['passive past', 'causative passive past', 'Change to the causative. Keep it passive and past.', 'causative'],
    ['sou', 'polite sou', 'Change to the polite form. Keep the 〜そう form.', 'polite form'],
    // Back out of another family. With no other change to keep, the answer is the dictionary form.
    ['te-form', 'dictionary', 'Change to the dictionary form.', 'dictionary form'],
    ['causative', 'dictionary', 'Change to the dictionary form.', 'dictionary form'],
    ['passive', 'dictionary', 'Change to the active.', 'active'],
    ['conditional negative', 'negative', 'Change to the plain form. Keep it negative.', 'plain form'],
    ['desire te-form', 'desire', 'Change to the plain form. Keep the 〜たい form.', 'plain form'],
    ['progressive past', 'past', 'Change to the non-progressive form. Keep it past.', 'non-progressive form'],
    ['polite volitional', 'polite', 'Change to the non-volitional form. Keep it polite.', 'non-volitional form'],
    ['desire polite', 'polite', 'Change to the form without 〜たい. Keep it polite.', 'form without 〜たい'],
    ['polite prohibition', 'polite', 'Change to the form without the prohibition (must not). Keep it polite.', 'form without the prohibition (must not)'],
  ])('%s → %s: %s', (from, to, text, highlight) => {
    expect(changeWording(change(from, to), 'godan')).toEqual({ text, highlight })
  })

  it('asks a な-adjective for the plain form, not the dictionary form, because the answer 静かだ has a だ that the dictionary leaves out', () => {
    expect(changeWording(change('conditional', 'dictionary'), 'na-adjective').text).toBe('Change to the plain form.')
    expect(changeWording(change('past', 'dictionary'), 'na-adjective').text).toBe('Change to the present.')
  })

  it('a trick question reads like the question it imitates, so that the text does not give it away', () => {
    expect(changeWording(trick('past negative', 'past'), 'godan').text).toBe('Change to the past. Keep it negative.')
    expect(changeWording(trick('dictionary', 'plain'), 'godan').text).toBe('Change to the plain form.')
  })

  it('every pair of Forms names the change and all that stays, and two answers for one given Form never share a text', () => {
    const texts = new Map<string, string>()
    for (const t of transformations) {
      const { text, highlight } = changeWording(t, 'godan')
      expect(text, `${t.from} → ${t.to}`).toMatch(/^Change to the [^.]+\.( Keep [^.]+\.)?$/)
      expect(text.indexOf(highlight), text).toBe('Change to the '.length)
      const key = `${t.from}: ${text}`
      expect(texts.get(key) ?? t.to, key).toBe(t.to)
      texts.set(key, t.to)
      // Everything that both Forms share is in "Keep …"; the plain form is the default, so it is not named.
      const keep = text.split(' Keep ')[1] ?? ''
      const names: Record<string, string> = { desire: '〜たい', tari: '〜たり', sou: '〜そう', sonkeigo: 'honorific', kenjougo: 'humble' }
      if (!t.tags.includes('trick')) for (const tag of t.from_tags.filter((tag) => tag !== 'plain' && t.to_tags.includes(tag))) expect(keep, `${t.from} → ${t.to}`).toContain(names[tag] ?? tag)
    }
    expect(texts.size).toBeGreaterThan(300)
  })
})

describe('formName (issue #192)', () => {
  it.each([
    ['dictionary', 'dictionary form'],
    ['past', 'plain past'],
    ['polite', 'polite form'],
    ['polite obligation', 'polite obligation form'],
    ['desire te-form negative', 'negative 〜たい te-form'],
    ['past negative', 'plain past negative'],
    ['polite past negative', 'polite past negative'],
    ['te-form negative', 'negative te-form'],
    ['desire polite past', 'polite past 〜たい form'],
    ['tari negative', 'negative 〜たり form'],
    ['polite sonkeigo', 'polite honorific form'],
    ['causative passive past', 'causative passive past'],
  ])('%s is the %s', (form, name) => {
    expect(formName(form)).toBe(name)
  })

  it('names every Form without a word that a learner cannot know', () => {
    for (const t of transformations) expect(formName(t.to)).not.toMatch(/desire|\b(tari|zu|nagara|sou|sonkeigo|kenjougo)\b/)
  })
})

describe('fillInWording (issue #192)', () => {
  it('names the Form that the sentence needs', () => {
    expect(fillInWording('past negative')).toEqual({ text: 'Fill in the blank. Use the plain past negative.', highlight: 'plain past negative' })
  })
})

describe('shortWording, for the lists of the score screen (issue #195)', () => {
  it.each([
    ['dictionary', 'past', 'to the past'],
    ['negative', 'past negative', 'to the past, still negative'],
    ['past negative', 'polite past negative', 'to the polite form, still past and negative'],
    ['desire', 'desire negative', 'to the negative, still in the 〜たい form'],
    ['desire polite', 'desire polite past', 'to the past, still polite, in the 〜たい form'],
    ['te-form', 'dictionary', 'to the dictionary form'],
  ])('%s → %s: %s', (from, to, text) => {
    expect(shortWording(change(from, to), 'godan')).toBe(text)
  })

  it('names the Form of a Fill-in-the-Blank Question, and asks a Meaning Quiz question as it is', () => {
    expect(shortWording(fillInBlankTransformation('past negative'), 'ichidan')).toBe('to the plain past negative')
    expect(shortWording(meaningTransformation('past negative'), 'ichidan')).toBe('What does this mean?')
  })
})
