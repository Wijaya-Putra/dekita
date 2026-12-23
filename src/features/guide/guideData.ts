// Server only: words.json is large. A client component must never import this module.
import type { Metadata } from 'next'
import rulesData from '@/data/rules.json'
import curated from '@/data/words.json'
import { formGloss, formLabel, formSlug, formTable, GROUP_LABELS, kanjiForm, REGULAR_GROUPS, type FormRow, type Rules, type Word, type WordsMap } from '@/engine'
import { pageMetadata, pageTitle } from '@/lib/site'

const RULES = rulesData as unknown as Rules
const WORDS = curated as unknown as WordsMap

const LEVEL_ORDER = ['N5', 'N4', 'N3', 'N2', 'N1']

/** Every Form that the engine supports, in the order of the rules, each once. */
export const ALL_FORMS: string[] = [...new Set(Object.values(RULES).flatMap((group) => Object.keys(group)))]

/** The 4 pages that explain what all Forms share. The summary is for a link to the Guide, the description for search engines. */
export const GUIDES = [
  { slug: 'how-to-read', title: 'How to read this site', summary: 'Scripts, typing in romaji, and the parts of a Form page', description: 'Kana, kanji and furigana, how to type answers in romaji, and how to read a Form page and its rules.' },
  { slug: 'verb-groups', title: 'Verb Groups', summary: 'Tell godan and ichidan verbs apart', description: 'Godan, ichidan and irregular Japanese verbs: what each Verb Group is, and how to tell which one a verb belongs to.' },
  { slug: 'adjectives', title: 'Adjectives', summary: 'い- and な-adjective endings side by side', description: 'How い-adjectives and な-adjectives conjugate in Japanese, and the adjectives that look like the other kind.' },
  { slug: 'form-map', title: 'Form map', summary: 'Which Form builds on which', description: 'Which Japanese Form builds on which: a map of every Form from the dictionary form, so that you can plan what to learn next.' },
]

export const guideFromSlug = (slug: string) => GUIDES.find((guide) => guide.slug === slug) ?? null

export { formLabel, formSlug }
export const formFromSlug = (slug: string) => ALL_FORMS.find((form) => formSlug(form) === slug) ?? null

/** The Forms whose parent the name does not show: 食べたら builds on 食べた, 食べている on 食べて. */
const PARENT_OVERRIDES: Record<string, string> = {
  conditional: 'past',
  'conditional negative': 'past negative',
  tari: 'past',
  'tari negative': 'past negative',
  'provisional negative': 'negative',
  'imperative negative': 'dictionary',
  progressive: 'te-form',
  prohibition: 'te-form',
  obligation: 'provisional negative',
  // お書きになる and お書きする build on the ます stem: 書き(ます).
  sonkeigo: 'polite',
  kenjougo: 'polite',
}

/** The simpler Form that a Form builds on, or "dictionary" for a Form that builds on the dictionary form. */
export function parentForm(form: string): string {
  const candidates = [
    PARENT_OVERRIDES[form],
    // A polite Form builds on the plain Form with the same meaning: 食べたかったです on 食べたかった.
    form.split(' ').filter((part) => part !== 'polite').join(' '),
    // A past negative builds on the negative (なかった on ない), and a negative te-form too (ないで on ない).
    form.replace(/(past|te-form) negative$/, 'negative'),
    form.split(' ').slice(0, -1).join(' '),
  ]
  return candidates.find((c) => c && c !== form && (c === 'dictionary' || ALL_FORMS.includes(c))) ?? 'dictionary'
}

/** The Forms that build directly on a Form. */
export const childForms = (form: string) => ALL_FORMS.filter((f) => parentForm(f) === form)

export interface RuleExample {
  key: string
  dictionary: string
  result: string
  reading: string
}

export interface RuleRow {
  rule: string
  example: RuleExample | null
}

export interface RuleGroup {
  group: string
  label: string
  rows: RuleRow[]
}

export interface FormDetails {
  form: string
  label: string
  parent: string
  children: string[]
  rules: RuleGroup[]
  exceptions: RuleGroup[]
}

const tables = new Map<string, FormRow[]>()
const tableOf = (key: string) => tables.get(key) ?? tables.set(key, formTable(WORDS[key], RULES, key)).get(key)!

/** Common Words for the rules whose first Word by JLPT Level is a poor example: 要る, 意味する and 生ずる. */
const FIRST_EXAMPLES = ['取る', '勉強', '信ずる']

/** The curated Words of a group: the FIRST_EXAMPLES, then the lowest JLPT Level first. */
function wordsOf(group: string): Array<[string, Word]> {
  const rank = (key: string, word: Word) => {
    if (FIRST_EXAMPLES.includes(key)) return -1
    // A Word with no JLPT Level sorts last.
    return word.level ? LEVEL_ORDER.indexOf(word.level) : LEVEL_ORDER.length
  }
  return Object.entries(WORDS)
    .filter(([, word]) => word.group === group && !word.unverified)
    .sort(([keyA, a], [keyB, b]) => rank(keyA, a) - rank(keyB, b))
}

function exampleFor(group: string, form: string, before: string | undefined, target: string, prefix = ''): RuleExample | null {
  for (const [key, word] of wordsOf(group)) {
    const dictionary = kanjiForm(word.dictionary)
    if (before && !dictionary.endsWith(before)) continue
    const row = tableOf(key).find((r) => r.form === form)
    if (!row) continue
    // The exact spelling this rule makes: 〜れる must not pick 開けられる, which the 〜られる rule makes.
    const expected = before ? prefix + dictionary.slice(0, -before.length) + target : target
    // An irregular keigo Word (聞く → 伺う) is no example of the regular rule (お聞きする).
    if (prefix && !row.kanji.includes(expected)) continue
    const i = Math.max(0, row.kanji.indexOf(expected))
    return { key, dictionary, result: row.kanji[i], reading: row.kana[i] }
  }
  return null
}

/** Everything the Form page shows, or null when the engine has no such Form. */
export function formDetails(form: string): FormDetails | null {
  if (!ALL_FORMS.includes(form)) return null
  const groups: RuleGroup[] = Object.entries(RULES)
    .filter(([, group]) => group[form])
    .map(([group, rules]) => ({
      group,
      label: GROUP_LABELS[group] ?? group,
      rows: rules[form].forms.map((rule) => {
        const target = kanjiForm(rule.after ?? rule.result ?? '')
        const example = exampleFor(group, form, rule.before, target, rule.prefix)
        const text = rule.result ? `${example?.dictionary ?? group} → ${target}` : `〜${kanjiForm(rule.before ?? '')} → ${rule.prefix ?? ''}〜${target}`
        return { rule: text, example }
      }),
    }))
  return {
    form,
    label: formLabel(form),
    parent: parentForm(form),
    children: childForms(form),
    rules: groups.filter((g) => REGULAR_GROUPS.includes(g.group)),
    exceptions: groups.filter((g) => !REGULAR_GROUPS.includes(g.group)),
  }
}

/** A Form of 食べる, the example of the Forms list and of the landing page; empty when the engine has none. */
export const taberuForm = (form: string) => tableOf('食べる').find((r) => r.form === form)?.kanji[0] ?? ''

/** A Form of a curated Word, in kanji or in kana. An unknown Word or Form stops the build, so that a Guide never shows an empty example. */
export function wordForm(key: string, form: string, kana = false): string {
  const row = tableOf(key).find((r) => r.form === form)
  if (!row) throw new Error(`No Form "${form}" of ${key}`)
  return (kana ? row.kana : row.kanji)[0]
}

/** The title and the meta description of a page below /forms: a Guide or a Form page. */
export function formsMetadata(slug: string): Metadata {
  const path = `/forms/${slug}`
  const guide = guideFromSlug(slug)
  if (guide) return pageMetadata({ title: `${guide.title}: Japanese conjugation Guide`, description: guide.description, path })
  const form = formFromSlug(slug)
  if (!form) return { title: pageTitle('Form not found') }
  const name = `${formLabel(form)} (${taberuForm(form)})`
  return pageMetadata({
    title: `${name}: Japanese conjugation rules`,
    description: `${name} in Japanese means "${formGloss(form)}". When to use it, and the rule for each Verb Group with an example Word.`,
    path,
  })
}
