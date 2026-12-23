import { calculateConjugation } from './conjugate'
import { ADJECTIVE_GROUPS } from './formFamilies'
import { kanaForm, kanjiForm, kanjiForms, wordWithParenReading } from './furigana'
import { KEIGO_IRREGULARS, keigoIrregular } from './keigo'
import { arrayUnique, commaList } from './transformations'
import type { Rules, Word } from './types'

export const GROUP_LABELS: Record<string, string> = {
  godan: 'godan verb',
  ichidan: 'ichidan verb',
  iku: 'godan verb',
  tou: 'godan verb',
  honorific: 'honorific godan verb',
  zuru: '〜ずる verb',
  suru: 'suru verb',
  aisuru: '愛する-type suru verb',
  kuru: 'special verb',
  aru: 'aru verb',
  iru: 'iru verb',
  'i-adjective': 'い-adjective',
  ii: 'い-adjective',
  'na-adjective': 'な-adjective',
  copula: 'copula (だ)',
}

const REGULAR_HIGHLIGHTS: Record<string, string> = {
  godan: '#CFE3F2',
  ichidan: '#D6E8D3',
  'i-adjective': '#F6EBC4',
  'na-adjective': '#E2DCF0',
}

/** The highlighter color for each Verb Group, so that every page colors a Word the same way. Red-pen text must not sit on these (contrast under 4.5:1). */
export const GROUP_HIGHLIGHTS: Record<string, string> = Object.fromEntries(
  Object.keys(GROUP_LABELS).map((group) => [group, REGULAR_HIGHLIGHTS[group] ?? '#F2D4D7']),
)

/** The Verb Groups that follow a suffix rule. The other groups are the exceptions; する is irregular (content/guide/verb-groups.mdx). */
export const REGULAR_GROUPS = ['godan', 'ichidan', 'i-adjective', 'na-adjective']

/** The regular Verb Group whose rules an exception group follows for most Forms. する, 愛する, 来る and 〜ずる have none. */
const REGULAR_PARENT: Record<string, string> = {
  iku: 'godan',
  tou: 'godan',
  honorific: 'godan',
  aru: 'godan',
  iru: 'ichidan',
  ii: 'i-adjective',
  copula: 'na-adjective',
}

/** The one Word of each Verb Group that has irregular keigo answers in rules.json. */
const ONE_WORD_GROUPS: Record<string, string> = { iku: '行く', kuru: '来る', iru: 'いる' }

/** Word keys in keigo.ts that are a second entry for a verb, so that a list never names one verb twice. */
const SAME_VERB: Record<string, string> = { 居る: 'いる', '～きる': '着る' }

export const formSlug = (form: string) => form.replaceAll(' ', '-')

/** The name of a page below /forms, for a link that stands alone: "Past negative", "Verb Groups". */
export function formPageName(href: string): string {
  const slug = href.slice(href.lastIndexOf('/') + 1)
  if (slug === 'verb-groups') return 'Verb Groups'
  const name = slug.replaceAll('-', ' ').replace('te form', 'te-form')
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export interface RuleExplanation {
  /** For example "godan verb: 〜く → 〜いて". */
  text: string
  /** True when this Form of the Word breaks the regular rule, for example 行く → 行って. */
  exception: boolean
  /** The page of the asked Form. The dictionary form has no page: then the page of the given Form, or a Guide when that is the dictionary form too. */
  formHref: string
  linkText: string
}

/** The parts of a Word that its rules need. The key picks the irregular keigo answers: the key もらう has the spelling 貰う. */
export type RuleWord = Pick<Word, 'group' | 'dictionary' | 'reading'> & { key: string }

/** The Form that the question shows, and the spelling of it: 食べられる or 食べれる. */
export interface GivenForm {
  form: string
  spelling: string
}

const withReading = (raw: string, reading = kanaForm(raw)) => wordWithParenReading(raw, reading)
const dictionaryText = ({ dictionary, reading }: RuleWord) => withReading(dictionary, reading)
const formLink = (form: string) => ({ formHref: `/forms/${formSlug(form)}`, linkText: 'See this Form' })
const readings = (raw: string, group: string, form: string, rules: Rules) =>
  (calculateConjugation(raw, group, form, rules)?.forms ?? []).map(kanaForm).sort().join()

/** The suffix rule of a given Form, read in reverse; null for a Word with its own fixed answer (来た, 召し上がる). */
export function readInReverse({ group, dictionary }: RuleWord, { form, spelling }: GivenForm, rules: Rules) {
  const forms = rules[group]?.[form]?.forms ?? []
  const own = forms.find(
    ({ before, after, prefix = '' }) => before && after && dictionary.endsWith(before) && kanjiForm(prefix + dictionary.slice(0, -before.length) + after) === kanjiForm(spelling),
  )
  if (!own) return null
  const sameEnding = forms.filter((r) => r.before && r.after === own.after && r.prefix === own.prefix)
  return {
    prefix: own.prefix ?? '',
    ending: kanjiForm(own.after!),
    before: own.before!,
    /** Every dictionary ending that gives the same ending: う, つ and る for った. */
    allBefore: arrayUnique(sameEnding.map((r) => r.before!)).sort(),
    exception: !!own.exception,
  }
}

/** Every Word that has this irregular keigo spelling, because one keigo verb can stand for several: 召し上がる is the honorific of 食べる and of 飲む. */
function keigoSources(word: RuleWord, { form, spelling }: GivenForm, rules: Rules): string[] {
  const own = SAME_VERB[word.key] ?? word.key
  const fromRules = Object.entries(ONE_WORD_GROUPS).filter(([group]) => rules[group]?.[form]?.forms.some((r) => r.result === spelling))
  const fromTable = Object.keys(KEIGO_IRREGULARS).filter((key) => keigoIrregular(key, form)?.includes(spelling))
  return arrayUnique([...fromRules.map(([, key]) => key), ...fromTable.map((key) => SAME_VERB[key] ?? key)]).map((key) => (key === own ? kanjiForm(word.dictionary) : key))
}

function reverseText(word: RuleWord, given: GivenForm, rules: Rules): string {
  const label = GROUP_LABELS[word.group] ?? word.group
  const reverse = readInReverse(word, given, rules)
  if (reverse) {
    const ending = `${reverse.prefix}〜${reverse.ending}`
    if (reverse.allBefore.length === 1) return `${label}: ${ending} → 〜${withReading(reverse.before)}`
    const endings = commaList(reverse.allBefore.map((before) => `〜${before}`), 'or')
    return `In ${label}s, ${ending} can come from ${endings}. This verb is ${dictionaryText(word)}, so ${ending} goes back to 〜${reverse.before}.`
  }
  const sources = keigoSources(word, given, rules)
  if (sources.length > 1) {
    const kind = given.form.includes('sonkeigo') ? 'honorific' : 'humble'
    return `The ${kind} ${withReading(given.spelling)} can come from ${commaList(sources, 'or')}. This verb is ${dictionaryText(word)}.`
  }
  return `${label}: ${withReading(given.spelling)} → ${dictionaryText(word)}`
}

/** The rule of the given Form, read in reverse, for a question that asks for the dictionary form. */
function explainDictionaryForm(word: RuleWord, given: GivenForm, rules: Rules): RuleExplanation {
  const { group, dictionary } = word
  if (given.form === 'dictionary') {
    const guide = ADJECTIVE_GROUPS.includes(group) ? 'adjectives' : 'verb-groups'
    const text = `${GROUP_LABELS[group] ?? group}: ${dictionaryText(word)} is already in the dictionary form, so nothing changes.`
    return { text, exception: false, formHref: `/forms/${guide}`, linkText: 'See the Guide' }
  }
  const parent = REGULAR_GROUPS.includes(group) ? group : REGULAR_PARENT[group]
  const regular = parent ? kanjiForms(calculateConjugation(dictionary, parent, given.form, rules)?.forms ?? []) : []
  const exception = !!readInReverse(word, given, rules)?.exception || !regular.includes(kanjiForm(given.spelling))
  return { text: reverseText(word, given, rules), exception, ...formLink(given.form) }
}

/** The rule that makes the Accepted Answer, shown after the answer. Unlike the hint, it can show the answer. The given Form matters only when the question asks for the dictionary form. */
export function explainRule(word: RuleWord, form: string, rules: Rules, given: GivenForm = { form: 'dictionary', spelling: word.dictionary }): RuleExplanation {
  if (form === 'dictionary') return explainDictionaryForm(word, given, rules)

  const { key, group, dictionary } = word
  const label = GROUP_LABELS[group] ?? group
  const irregular = keigoIrregular(key, form)
  if (irregular) {
    return { text: `${label}: ${dictionaryText(word)} → ${irregular.map((answer) => withReading(answer)).join(', or ')}`, exception: true, ...formLink(form) }
  }

  const forms = rules[group]?.[form]?.forms ?? []
  const steps = forms
    .filter((r) => r.result || (r.before && dictionary.endsWith(r.before)))
    .map((r) => (r.result ? `${dictionaryText(word)} → ${withReading(r.result)}` : `〜${kanjiForm(r.before ?? '')} → ${r.prefix ?? ''}〜${kanjiForm(r.after ?? '')}`))
  const parent = REGULAR_PARENT[group]
  return {
    text: `${label}: ${steps.join(', or ')}`,
    exception:
      forms.some((r) => r.exception) ||
      (!REGULAR_GROUPS.includes(group) && (!parent || readings(dictionary, group, form, rules) !== readings(dictionary, parent, form, rules))),
    ...formLink(form),
  }
}
