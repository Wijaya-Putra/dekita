import { calculateAllConjugations, calculateAllReadingConjugations, getVerbForms } from './conjugate'
import { kanjiForm } from './furigana'
import { calculateTransformations, drillTransformations } from './transformations'
import type { Rules, Word } from './types'

export interface FormRow {
  /** The rule key, e.g. "polite past negative". */
  form: string
  label: string
  kanji: string[]
  kana: string[]
}

/** The name of a Form on its page and in every list: "Past negative". */
export const formLabel = (form: string) => form.charAt(0).toUpperCase() + form.slice(1)

function conjugated(word: Word, rules: Rules, key: string) {
  const words = { [key]: word }
  const conjugations = calculateAllConjugations(words, rules)
  return { conjugations, forms: getVerbForms(conjugations[key], calculateAllReadingConjugations(words, rules)[key]) }
}

/** Whether a drill of this Word has a question. A few rare Words have only their dictionary form. */
export function canDrill(word: Word, rules: Rules, key: string): boolean {
  const { conjugations, forms } = conjugated(word, rules, key)
  return drillTransformations(forms, calculateTransformations(conjugations)).length > 0
}

/** Every Form of one Word that the engine supports: the dictionary form first, then the Forms in the order of the rules. A Form with no result is left out. */
// The Word key picks the irregular keigo answers (食べる → 召し上がる); a curated Word's key is its kanji dictionary form.
export function formTable(word: Word, rules: Rules, key = kanjiForm(word.dictionary)): FormRow[] {
  const { forms } = conjugated(word, rules, key)
  return ['dictionary', ...Object.keys(rules[word.group] ?? {})]
    .filter((form) => forms.kanji[form]?.length)
    .map((form) => ({ form, label: formLabel(form), kanji: forms.kanji[form], kana: forms.hiragana[form] }))
}
