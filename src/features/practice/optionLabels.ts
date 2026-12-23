import type { FORM_OPTION_KEYS } from '@/engine'

type FormKey = (typeof FORM_OPTION_KEYS)[number]

/** The label of each quiz option in the Practice setup, keyed by its flag. A Form also shows its example, so its label is short. */
export const LABELS: Record<string, string> = {
  plain: 'Plain', polite: 'Polite', negative: 'Negative', past: 'Past', 'te-form': 'Te-form',
  progressive: 'Progressive', desire: 'Desire', volitional: 'Volitional', potential: 'Potential',
  conditional: 'Conditional', provisional: 'Provisional', imperative: 'Imperative',
  passive: 'Passive', causative: 'Causative',
  tari: 'Tari form', zu: 'Zu form', nagara: 'While', sou: 'Looks like', obligation: 'Obligation', prohibition: 'Prohibition',
  sonkeigo: 'Honorific', kenjougo: 'Humble',
  godan: 'Godan verbs', ichidan: 'Ichidan verbs', zuru: '〜ずる verbs', honorific: 'Honorific 〜ゃる/〜さる verbs', tou: '問う verb', iku: '行く verb', kuru: '来る verb', suru: 'する verbs', aisuru: '愛する-type する verbs',
  aru: 'ある verb', iru: 'いる verbs', 'i-adjective': 'い adjectives', 'na-adjective': 'な adjectives', ii: 'いい adjective', copula: 'Copula (だ)',
  n5: 'N5', n4: 'N4', n3: 'N3', n2: 'N2', n1: 'N1',
  nolevel: 'No level (Words from JMdict)',
}

/** 食べる in each Form of the setup. */
export const FORM_EXAMPLES: Record<FormKey, string> = {
  plain: '食べる', polite: '食べます', negative: '食べない', past: '食べた', 'te-form': '食べて',
  progressive: '食べている', desire: '食べたい', volitional: '食べよう', potential: '食べられる',
  conditional: '食べたら', provisional: '食べれば', imperative: '食べろ', passive: '食べられる', causative: '食べさせる',
  tari: '食べたり', zu: '食べず', nagara: '食べながら', sou: '食べそう', obligation: '食べなければならない', prohibition: '食べてはいけない',
  sonkeigo: '召し上がる', kenjougo: 'いただく',
}

/** The name of a Form where its example does not stand beside it: "While (食べながら)". */
export const formOptionName = (key: string) => `${LABELS[key]} (${FORM_EXAMPLES[key as FormKey]})`

/** The Forms of the setup by Form Family. Small Form Families that belong together stand under one title. */
export const FORMS_BY_FAMILY: ReadonlyArray<{ title: string; keys: readonly FormKey[] }> = [
  { title: 'Plain and polite', keys: ['plain', 'polite', 'negative', 'past'] },
  { title: 'Progressive, desire and potential', keys: ['progressive', 'desire', 'potential'] },
  { title: 'Passive and causative', keys: ['passive', 'causative'] },
  { title: 'Keigo', keys: ['sonkeigo', 'kenjougo'] },
  { title: 'Connective and other', keys: ['te-form', 'conditional', 'provisional', 'imperative', 'volitional', 'tari', 'zu', 'nagara', 'sou', 'obligation', 'prohibition'] },
]
