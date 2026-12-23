import { ADJECTIVE_GROUPS, type FormRow } from '@/engine'

/** The Forms beside the stem. A Verb Group whose negative or polite Form does not follow from the stem shows that Form too. */
const KEY_FORMS: Record<string, string[]> = {
  ...Object.fromEntries([...ADJECTIVE_GROUPS, 'kuru', 'aru', 'aisuru'].map((group) => [group, ['negative', 'te-form']])),
  honorific: ['polite', 'te-form'],
}

/** The Form that holds the stem, and its ending. だ follows a noun, so it has no stem. */
const STEM_FROM: Record<string, [form: string, ending: string] | undefined> = {
  'i-adjective': ['dictionary', 'い'],
  // いい conjugates from よい.
  ii: ['negative', 'くない'],
  'na-adjective': ['dictionary', 'だ'],
  copula: undefined,
}

/** The few Forms that the others build on, by Verb Group. A Form that the Word does not have is left out. */
export function keyForms(group: string, forms: FormRow[]): FormRow[] {
  const rowOf = (form: string) => forms.find((row) => row.form === form)
  const [form, ending] = (group in STEM_FROM ? STEM_FROM[group] : ['nagara', 'ながら']) ?? []
  const row = form && rowOf(form)
  // ウザイ has no other Form, so it has no stem either.
  const stem = row && ending && row.kanji[0].endsWith(ending) ? [{ form: 'stem', label: 'Stem', kanji: [row.kanji[0].slice(0, -ending.length)], kana: [row.kana[0].slice(0, -ending.length)] }] : []
  return [...stem, ...(KEY_FORMS[group] ?? ['te-form']).flatMap((name) => rowOf(name) ?? [])]
}
