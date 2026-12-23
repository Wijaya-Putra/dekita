// Adding a Form touches several lists by hand; a missing entry shows a raw phrase or an empty label instead of an error.
import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { LABELS } from '@/features/practice/optionLabels'
import { calculateAllConjugations } from './conjugate'
import { FORM_OPTION_KEYS } from './options'
import { changeWording } from './questionWording'
import { calculateTransformations } from './transformations'
import type { Rules, WordsMap } from './types'

const transformations = calculateTransformations(calculateAllConjugations(wordsData as unknown as WordsMap, rulesData as unknown as Rules))

describe('Form wiring', () => {
  it('gives every transformation a question text', () => {
    const missing = [...new Set(transformations.map((t) => t.phrase))].filter((phrase) => !phrase || !changeWording({ ...transformations[0], phrase }, 'godan').highlight)
    expect(missing).toEqual([])
  })

  it('gives every Form option a label on the options screen', () => {
    expect(FORM_OPTION_KEYS.filter((key) => !LABELS[key])).toEqual([])
  })
})
