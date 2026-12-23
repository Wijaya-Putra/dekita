import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations, FORM_OPTION_KEYS, kanjiForm, type Rules, type WordsMap } from '@/engine'
import { FORM_EXAMPLES, FORMS_BY_FAMILY } from './optionLabels'

describe('the Forms of the Practice setup (issue #190)', () => {
  it('has each Form under one title', () => {
    expect(FORMS_BY_FAMILY.flatMap((g) => g.keys).sort()).toEqual([...FORM_OPTION_KEYS].sort())
  })

  it('shows 食べる in each Form as the engine conjugates it', () => {
    const taberu = calculateAllConjugations({ 食べる: (wordsData as unknown as WordsMap)['食べる'] }, rulesData as unknown as Rules)['食べる']
    const wrong = FORM_OPTION_KEYS.filter((key) => !taberu[key === 'plain' ? 'dictionary' : key]?.forms.map(kanjiForm).includes(FORM_EXAMPLES[key]))
    expect(wrong).toEqual([])
  })
})
