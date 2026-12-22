import { kanaForms, kanjiForm, kanjiForms } from './furigana'
import { HUMBLE_WORDS, KEIGO_IRREGULARS } from './keigo'
import type { ConjugationForms, Rules, VerbFormSet, WordConjugations, WordsMap } from './types'
import { wordRules } from './wordRules'

export function calculateConjugation(base: string, group: string, conjugation: string, rules: Rules): ConjugationForms | undefined {
  if (conjugation === 'dictionary') {
    return { forms: [base] }
  }

  const groupRules = rules[group]?.[conjugation]
  if (!groupRules) return undefined

  const result: ConjugationForms = { forms: [] }
  if (groupRules.tetakei) {
    result.tetakei = true
  }

  groupRules.forms.forEach((rule) => {
    if (rule.before && rule.after && base.endsWith(rule.before)) {
      result.forms.push((rule.prefix ?? '') + base.slice(0, base.length - rule.before.length) + rule.after)
    }
    if (rule.result) {
      result.forms.push(rule.result)
    }
  })

  return result
}

function calculateConjugationsFor(base: string, group: string, rules: Rules, key: string): WordConjugations {
  const conjugations: WordConjugations = { dictionary: { forms: [base] } }

  Object.keys(rules[group] ?? {}).forEach((conjugation) => {
    const result = calculateConjugation(base, group, conjugation, rules)
    if (result) conjugations[conjugation] = result
  })

  const irregular = KEIGO_IRREGULARS[key] ?? {}
  // The humble お〜する is only for an action that you do for a respected person (お待ちする, not お分かりする).
  if ((group === 'godan' || group === 'ichidan') && !HUMBLE_WORDS.has(key)) {
    for (const form of ['kenjougo', 'polite kenjougo'] as const) if (!irregular[form]) delete conjugations[form]
  }

  // An irregular keigo Word replaces the regular keigo Forms of its group (食べる → 召し上がる).
  for (const [form, answers] of Object.entries(irregular)) {
    if (!conjugations[form]) continue
    if (answers.length) conjugations[form] = { forms: answers }
    else delete conjugations[form]
  }

  return conjugations
}

/** Computes every conjugated form for every word, mutating a fresh conjugations map onto each entry. */
export function calculateAllConjugations(words: WordsMap, rules: Rules): Record<string, WordConjugations> {
  const allConjugations: Record<string, WordConjugations> = {}

  Object.keys(words).forEach((word) => {
    const { dictionary, group } = words[word]
    allConjugations[word] = calculateConjugationsFor(dictionary, group, wordRules(word, words[word], rules), word)
  })

  return allConjugations
}

/**
 * Conjugates each word's plain-kana `reading` field independently, rather
 * than deriving kana forms by stripping furigana brackets from the kanji
 * dictionary form — correct whether or not `dictionary` has brackets at all
 * (many imported word lists have none).
 */
export function calculateAllReadingConjugations(words: WordsMap, rules: Rules): Record<string, WordConjugations> {
  const allConjugations: Record<string, WordConjugations> = {}

  Object.keys(words).forEach((word) => {
    const { reading, group } = words[word]
    if (reading) allConjugations[word] = calculateConjugationsFor(reading, group, wordRules(word, words[word], rules), word)
  })

  return allConjugations
}

export function getVerbForms(conjugations: WordConjugations, readingConjugations?: WordConjugations): VerbFormSet {
  const result: VerbFormSet = { kanji: {}, hiragana: {}, furigana: {} }

  Object.keys(conjugations).forEach((key) => {
    result.kanji[key] = kanjiForms(conjugations[key].forms)
    result.furigana[key] = conjugations[key].forms
    // kanaForms on the reading forms too: fixed-result rules (来[こ]ない, 行[い]った) carry brackets even there
    result.hiragana[key] = kanaForms(readingConjugations?.[key] ? readingConjugations[key].forms : conjugations[key].forms)
  })

  return result
}

export function dictionaryDisplay(entry: string, words: WordsMap, conjugations: Record<string, WordConjugations>): string {
  const { group } = words[entry]
  const forms = conjugations[entry].dictionary.forms
  const stripped = group === 'na-adjective' ? forms.map((f) => f.replace(/だ$/, '')) : forms
  return kanjiForm(stripped[0])
}
