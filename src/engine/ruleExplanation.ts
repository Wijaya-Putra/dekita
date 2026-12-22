import { calculateConjugation } from './conjugate'
import { kanaForm, kanjiForm, wordWithParenReading } from './furigana'
import { keigoIrregular } from './keigo'
import type { Rules } from './types'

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

export const formSlug = (form: string) => form.replaceAll(' ', '-')

export interface RuleExplanation {
  /** For example "godan verb: 〜く → 〜いて". */
  text: string
  /** True when this Form of the Word breaks the regular rule, for example 行く → 行って. */
  exception: boolean
  guideHref: string
}

const withReading = (raw: string) => wordWithParenReading(raw, kanaForm(raw))
const readings = (raw: string, group: string, form: string, rules: Rules) =>
  (calculateConjugation(raw, group, form, rules)?.forms ?? []).map(kanaForm).sort().join()

/** The rule that makes the Accepted Answer of a Form, shown after the answer. Unlike the hint, it can show the answer. */
export function explainRule(group: string, form: string, dictionaryFormRaw: string, rules: Rules): RuleExplanation {
  const label = GROUP_LABELS[group] ?? group
  const guideHref = `/forms/${formSlug(form)}`
  const irregular = keigoIrregular(dictionaryFormRaw, form)
  if (irregular) {
    return { text: `${label}: ${withReading(dictionaryFormRaw)} → ${irregular.map(withReading).join(', or ')}`, exception: true, guideHref }
  }

  const forms = rules[group]?.[form]?.forms ?? []
  const steps = forms
    .filter((r) => r.result || (r.before && dictionaryFormRaw.endsWith(r.before)))
    .map((r) =>
      r.result ? `${withReading(dictionaryFormRaw)} → ${withReading(r.result)}` : `〜${kanjiForm(r.before ?? '')} → ${r.prefix ?? ''}〜${kanjiForm(r.after ?? '')}`,
    )
  const parent = REGULAR_PARENT[group]
  return {
    text: `${label}: ${steps.join(', or ') || 'no suffix rule, learn this form by heart'}`,
    exception:
      forms.some((r) => r.exception) ||
      (!REGULAR_GROUPS.includes(group) && (!parent || readings(dictionaryFormRaw, group, form, rules) !== readings(dictionaryFormRaw, parent, form, rules))),
    guideHref,
  }
}
