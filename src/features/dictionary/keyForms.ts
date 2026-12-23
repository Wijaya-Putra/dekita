import { ADJECTIVE_GROUPS, formSlug, type FormRow } from '@/engine'

/** The Forms beside the stem. A Verb Group whose negative or polite Form does not follow from the stem shows that Form too. */
const ADJECTIVE_KEY_FORMS = ['negative', 'te-form']
const KEY_FORMS: Record<string, string[]> = {
  ...Object.fromEntries(ADJECTIVE_GROUPS.map((group) => [group, ADJECTIVE_KEY_FORMS])),
  kuru: ['negative', 'te-form'],
  aru: ['negative', 'te-form'],
  aisuru: ['negative', 'te-form'],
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

/** The part of a Guide that explains a Verb Group. */
const GROUP_GUIDES: Record<string, string> = {
  godan: 'verb-groups#godan',
  ichidan: 'verb-groups#ichidan',
  iru: 'verb-groups#ichidan',
  suru: 'verb-groups#irregular',
  kuru: 'verb-groups#irregular',
  iku: 'verb-groups#irregular',
  aru: 'verb-groups#irregular',
  honorific: 'verb-groups#special',
  zuru: 'verb-groups#special',
  aisuru: 'verb-groups#special',
  tou: 'verb-groups#special',
  copula: 'verb-groups#special',
  'i-adjective': 'adjectives#i-adjectives',
  'na-adjective': 'adjectives#na-adjectives',
  ii: 'adjectives#look-alikes',
}

/** The page that explains a Form Family of a Word: the Guide of its Verb Group, or the page of the base Form. "Connective and other" has no base Form. */
export function howItWorks(group: string, family: string): string {
  if (family === '') return `/forms/${GROUP_GUIDES[group]}`
  if (family === 'other') return ADJECTIVE_GROUPS.includes(group) ? '/forms/adjectives#endings' : '/forms/form-map'
  return `/forms/${formSlug(family === 'keigo' ? 'sonkeigo' : family)}`
}
