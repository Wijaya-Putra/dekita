import { calculateAllConjugations, calculateAllReadingConjugations, getVerbForms } from './conjugate'
import { kanjiForm } from './furigana'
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

/** Every Form of one Word that the engine supports: the dictionary form first, then the Forms in the order of the rules. A Form with no result is left out. */
// The Word key picks the irregular keigo answers (食べる → 召し上がる); a curated Word's key is its kanji dictionary form.
export function formTable(word: Word, rules: Rules, key = kanjiForm(word.dictionary)): FormRow[] {
  const words = { [key]: word }
  const forms = getVerbForms(calculateAllConjugations(words, rules)[key], calculateAllReadingConjugations(words, rules)[key])
  return ['dictionary', ...Object.keys(rules[word.group] ?? {})]
    .filter((form) => forms.kanji[form]?.length)
    .map((form) => ({ form, label: formLabel(form), kanji: forms.kanji[form], kana: forms.hiragana[form] }))
}
