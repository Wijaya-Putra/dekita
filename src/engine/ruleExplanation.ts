import { ADJECTIVE_GROUPS } from './formFamilies'
import { formLabel } from './formTable'
import { kanaForm, kanjiForm, wordWithParenReading } from './furigana'
import { KEIGO_IRREGULARS, keigoIrregular } from './keigo'
import { arrayUnique, commaList } from './transformations'
import type { RuleForm, Rules, Word } from './types'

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

export const groupLabel = (group: string) => GROUP_LABELS[group] ?? group

/** The note of a Word, unless it only names the kind of the Word ("食べる is an ichidan verb."), as the Verb Group beside it does. */
export const noteBeyondGroup = ({ notes }: Pick<Word, 'notes'>) => notes.find((note) => !/^\S+ is an? (\S+ )?(verb|[いな]-adjective)\.$/.test(note))

/** "a" or "an" in front of a Verb Group: "a godan verb", "an い-adjective". The h of "honorific" is silent. */
export const articleOf = (label: string) => (/^([aeiouい愛]|hono)/.test(label) ? 'an' : 'a')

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
export const REGULAR_PARENT: Record<string, string> = {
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

export interface RuleExplanation {
  /** For example "godan verb: 〜く → 〜いて". */
  text: string
  /** True when this Form of the Word breaks the regular rule, for example 行く → 行って. */
  exception: boolean
  /** The page of the asked Form. The dictionary form has no page: then the page of the given Form, or a Guide when that is the dictionary form too. */
  formHref: string
  /** The name of that page, for a link that stands alone: "Past negative", "Verb Groups". */
  pageName: string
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
const formLink = (form: string) => ({ formHref: `/forms/${formSlug(form)}`, pageName: formLabel(form), linkText: 'See this Form' })

/** The answer that a suffix rule makes, in kanji; null when the rule does not fit the Word. */
const applyRule = (dictionary: string, { before, after, prefix = '' }: RuleForm) =>
  before && after && dictionary.endsWith(before) ? kanjiForm(prefix + dictionary.slice(0, -before.length) + after) : null

/** The suffix rules of the regular Verb Group that a group is or follows. */
function regularRules(group: string, form: string, rules: Rules): RuleForm[] {
  const regular = REGULAR_GROUPS.includes(group) ? group : REGULAR_PARENT[group]
  const forms = rules[regular]?.[form]?.forms.filter((r) => !r.exception) ?? []
  // いよ is as regular as 食べよ, the written imperative, but the ichidan rules give only 〜ろ.
  return group === 'iru' && form === 'imperative' ? [...forms, { before: 'る', after: 'よ' }] : forms
}

/** True for a Form of a Word that the regular Verb Group gives too: 行かない, but not 行った. */
export const isRegular = ({ group, dictionary }: RuleWord, form: string, answer: string, rules: Rules) =>
  regularRules(group, form, rules).some((r) => applyRule(kanjiForm(dictionary), r) === kanjiForm(answer))

/**
 * The rules that make a Form of a Word. 行く, いる, ある and いい have fixed answers in rules.json: an answer that the regular
 * Verb Group also gives becomes its suffix rule (行かない: 〜く → 〜かない), and only an irregular one stays (行った).
 */
export function formRules({ group, dictionary }: RuleWord, form: string, rules: Rules): RuleForm[] {
  const regular = regularRules(group, form, rules)
  return (rules[group]?.[form]?.forms ?? [])
    .map((r) => (r.result && regular.find((rule) => applyRule(kanjiForm(dictionary), rule) === kanjiForm(r.result!))) || r)
    .filter((r) => r.result || (r.before && dictionary.endsWith(r.before)))
}

/** The suffix rule of a given Form, read in reverse; null for a Word with its own fixed answer (来た, 召し上がる). */
export function readInReverse(word: RuleWord, { form, spelling }: GivenForm, rules: Rules) {
  const dictionary = kanjiForm(word.dictionary)
  const makesGiven = (r: RuleForm) => applyRule(dictionary, r) === kanjiForm(spelling)
  const ownForms = rules[word.group]?.[form]?.forms ?? []
  const fromParent = !ownForms.some(makesGiven)
  const forms = fromParent ? regularRules(word.group, form, rules) : ownForms
  const own = forms.find(makesGiven)
  if (!own) return null
  const sameEnding = forms.filter((r) => r.before && r.after === own.after && r.prefix === own.prefix)
  return {
    prefix: own.prefix ?? '',
    ending: kanjiForm(own.after!),
    before: own.before!,
    /** Every dictionary ending that gives the same ending: う, つ and る for った. */
    allBefore: arrayUnique(sameEnding.map((r) => r.before!)).sort(),
    /** The rule is the one of the regular Verb Group that the Word's own group follows. */
    fromParent,
  }
}

/** The Verb Group in front of a rule. いる and ある have a group of their own, so their label says whose rule it is. */
function ruleLabel(group: string, fromParent: boolean): string {
  const [own, parent] = [groupLabel(group), groupLabel(REGULAR_PARENT[group] ?? group)]
  return fromParent && parent !== own ? `${own}, like ${articleOf(parent)} ${parent}` : own
}

/** Every Word that has this irregular keigo spelling, because one keigo verb can stand for several: 召し上がる is the honorific of 食べる and of 飲む. */
function keigoSources(word: RuleWord, { form, spelling }: GivenForm, rules: Rules): string[] {
  const own = SAME_VERB[word.key] ?? word.key
  const fromRules = Object.entries(ONE_WORD_GROUPS).filter(([group]) => rules[group]?.[form]?.forms.some((r) => r.result === spelling))
  const fromTable = Object.keys(KEIGO_IRREGULARS).filter((key) => keigoIrregular(key, form)?.includes(spelling))
  return arrayUnique([...fromRules.map(([, key]) => key), ...fromTable.map((key) => SAME_VERB[key] ?? key)]).map((key) => (key === own ? kanjiForm(word.dictionary) : key))
}

function reverseText(word: RuleWord, given: GivenForm, rules: Rules): string {
  const reverse = readInReverse(word, given, rules)
  if (reverse) {
    const ending = `${reverse.prefix}〜${reverse.ending}`
    if (reverse.allBefore.length === 1) return `${ruleLabel(word.group, reverse.fromParent)}: ${ending} → 〜${withReading(reverse.before)}`
    const endings = commaList(reverse.allBefore.map((before) => `〜${before}`), 'or')
    const label = groupLabel(reverse.fromParent ? REGULAR_PARENT[word.group] : word.group)
    return `In ${label}s, ${ending} can come from ${endings}. This verb is ${dictionaryText(word)}, so ${ending} goes back to 〜${reverse.before}.`
  }
  const sources = keigoSources(word, given, rules)
  if (sources.length > 1) {
    const kind = given.form.includes('sonkeigo') ? 'honorific' : 'humble'
    return `The ${kind} ${withReading(given.spelling)} can come from ${commaList(sources, 'or')}. This verb is ${dictionaryText(word)}.`
  }
  return `${groupLabel(word.group)}: ${withReading(given.spelling)} → ${dictionaryText(word)}`
}

/** The rule of the given Form, read in reverse, for a question that asks for the dictionary form. */
function explainDictionaryForm(word: RuleWord, given: GivenForm, rules: Rules): RuleExplanation {
  const { group } = word
  if (given.form === 'dictionary') {
    const [guide, pageName] = ADJECTIVE_GROUPS.includes(group) ? ['adjectives', 'Adjectives'] : ['verb-groups', 'Verb Groups']
    const text = `${groupLabel(group)}: ${dictionaryText(word)} is already in the dictionary form, so nothing changes.`
    return { text, exception: false, formHref: `/forms/${guide}`, pageName, linkText: 'See the Guide' }
  }
  return { text: reverseText(word, given, rules), exception: !isRegular(word, given.form, given.spelling, rules), ...formLink(given.form) }
}

/** The rule that makes the Accepted Answer, shown after the answer. Unlike the hint, it can show the answer. The given Form matters only when the question asks for the dictionary form. */
export function explainRule(word: RuleWord, form: string, rules: Rules, given: GivenForm = { form: 'dictionary', spelling: word.dictionary }): RuleExplanation {
  if (form === 'dictionary') return explainDictionaryForm(word, given, rules)

  const { key, group, dictionary } = word
  const irregular = keigoIrregular(key, form)
  if (irregular) {
    return { text: `${groupLabel(group)}: ${dictionaryText(word)} → ${irregular.map((answer) => withReading(answer)).join(', or ')}`, exception: true, ...formLink(form) }
  }

  const forms = formRules(word, form, rules)
  const steps = forms.map((r) => (r.result ? `${dictionaryText(word)} → ${withReading(r.result)}` : `〜${kanjiForm(r.before!)} → ${r.prefix ?? ''}〜${kanjiForm(r.after!)}`))
  const fromParent = forms.some((r) => !rules[group][form].forms.includes(r))
  return {
    text: `${ruleLabel(group, fromParent)}: ${steps.join(', or ')}`,
    exception: forms.some((r) => !isRegular(word, form, r.result ?? applyRule(kanjiForm(dictionary), r)!, rules)),
    ...formLink(form),
  }
}
