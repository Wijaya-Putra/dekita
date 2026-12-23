import { describe, expect, it } from 'vitest'
import { formGloss, formPlace, FORM_FAMILIES } from '@/engine'
import { ALL_FORMS } from './guideData'

const FORMS_AND_DICTIONARY = ['dictionary', ...ALL_FORMS]

describe('Form Families', () => {
  it('puts every Form in one known family, with a Form Gloss', () => {
    for (const form of FORMS_AND_DICTIONARY) {
      expect(FORM_FAMILIES.map((f) => f.key), form).toContain(formPlace(form).family)
      expect(formGloss(form), form).not.toBe('')
    }
  })

  it('gives no two Forms the same grid cell', () => {
    const cells = FORMS_AND_DICTIONARY.map(formPlace)
      .filter((p) => p.cell)
      .map((p) => JSON.stringify(p))
    expect(new Set(cells).size).toBe(cells.length)
  })

  it('picks the most specific base', () => {
    expect(formPlace('polite causative passive past negative')).toEqual({ family: 'causative passive', cell: { polite: true, negative: true, past: true } })
    expect(formPlace('passive te-form')).toEqual({ family: 'passive', cell: null })
    expect(formPlace('dictionary')).toEqual({ family: '', cell: { polite: false, negative: false, past: false } })
    expect(formGloss('past negative')).toBe('did not ~')
  })

  it('glosses an adjective as a state', () => {
    expect(formGloss('dictionary', 'i-adjective')).toBe('is ~')
    expect(formGloss('polite past negative', 'na-adjective')).toBe('was not ~')
    expect(formGloss('provisional', 'i-adjective')).toBe('if it is ~ (〜ば)')
    expect(formGloss('conditional', 'i-adjective')).toBe('if / when it is ~ (〜たら)')
  })

  it('glosses the そう and たり Forms of an adjective as a state, not an action (issue #118)', () => {
    expect(formGloss('sou', 'na-adjective')).toBe('looks ~')
    expect(formGloss('polite sou', 'i-adjective')).toBe('looks ~')
    expect(formGloss('tari negative', 'ii')).toBe('is sometimes not ~')
    expect(formGloss('sou')).toBe('looks like it will ~')
  })
})
