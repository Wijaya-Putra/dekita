// No data imports: the Word page and the Forms list both use this module.

export interface FormFamily {
  key: string
  label: string
  /** Glosses for the grid: [affirmative non-past, affirmative past, negative non-past, negative past]. Empty for a list family. */
  grid: [string, string, string, string] | null
}

/** The Form Families in page order. The key of a grid family is its base Form ('' for plain). */
export const FORM_FAMILIES: FormFamily[] = [
  { key: '', label: 'Plain and polite', grid: ['do ~ / will ~', 'did ~', 'do not ~', 'did not ~'] },
  { key: 'progressive', label: 'Progressive (〜ている)', grid: ['is ~ing', 'was ~ing', 'is not ~ing', 'was not ~ing'] },
  { key: 'desire', label: 'Desire (〜たい)', grid: ['want to ~', 'wanted to ~', 'do not want to ~', 'did not want to ~'] },
  { key: 'potential', label: 'Potential', grid: ['can ~', 'could ~', 'cannot ~', 'could not ~'] },
  { key: 'passive', label: 'Passive', grid: ['is ~ed', 'was ~ed', 'is not ~ed', 'was not ~ed'] },
  { key: 'causative', label: 'Causative', grid: ['make / let someone ~', 'made / let someone ~', 'do not make someone ~', 'did not make someone ~'] },
  { key: 'causative passive', label: 'Causative-passive', grid: ['is made to ~', 'was made to ~', 'is not made to ~', 'was not made to ~'] },
  { key: 'keigo', label: 'Keigo (honorific and humble)', grid: null },
  { key: 'other', label: 'Connective and other', grid: null },
]

/** The id of a Form Family in a page. The plain family has the empty key. */
export const familyId = (key: string) => (key ? key.replaceAll(' ', '-') : 'plain')
/** The name of a Form Family, and the note that its label has in brackets: "Desire (〜たい)". */
export const familyName = ({ label }: FormFamily) => label.replace(/\)$/, '').split(' (')

const GRID_KEYS = FORM_FAMILIES.filter((f) => f.grid).map((f) => f.key)

/** Glosses for the Forms that are not a cell of a family grid. */
const LIST_GLOSSES: Record<string, string> = {
  'passive te-form': 'is ~ed and…',
  'desire te-form': 'want to ~ and…',
  'desire te-form negative': 'do not want to ~ and…',
  sonkeigo: '(a respected person) does ~',
  'polite sonkeigo': '(a respected person) does ~, polite',
  kenjougo: 'I humbly do ~',
  'polite kenjougo': 'I humbly do ~, polite',
  'te-form': '~ and…; please ~',
  'te-form negative': 'not ~ and…; please do not ~',
  conditional: 'if / when ~ (〜たら)',
  'conditional negative': 'if not ~ (〜なかったら)',
  provisional: 'if ~ (〜ば)',
  'provisional negative': 'if not ~ (〜なければ)',
  tari: 'do things like ~',
  'tari negative': 'do things like not ~',
  nagara: 'while ~ing',
  zu: 'without ~ing',
  volitional: "let's ~ / I will ~",
  'polite volitional': "let's ~, polite",
  imperative: '~! (a command)',
  'imperative negative': 'do not ~! (a command)',
  obligation: 'must ~',
  'polite obligation': 'must ~, polite',
  prohibition: 'must not ~',
  'polite prohibition': 'must not ~, polite',
  sou: 'looks like it will ~',
  'polite sou': 'looks like it will ~, polite',
}

export interface FormPlace {
  family: string
  /** The grid cell, or null for a Form in the family's list. */
  cell: { polite: boolean; negative: boolean; past: boolean } | null
}

/** The one Form Family of a Form, and its cell in the family grid. */
export function formPlace(form: string): FormPlace {
  const words = form === 'dictionary' ? [] : form.split(' ')
  const core = words.filter((w) => w !== 'polite' && w !== 'negative' && w !== 'past').join(' ')
  if (GRID_KEYS.includes(core)) return { family: core, cell: { polite: words.includes('polite'), negative: words.includes('negative'), past: words.includes('past') } }
  // The most specific base wins: "causative passive te-form" belongs to causative passive, not causative.
  const base = GRID_KEYS.filter((key) => key && core.startsWith(`${key} `)).sort((a, b) => b.length - a.length)[0]
  if (base) return { family: base, cell: null }
  if (core === 'sonkeigo' || core === 'kenjougo') return { family: 'keigo', cell: null }
  return { family: 'other', cell: null }
}

/** An adjective describes a state, so its plain grid and te-form read "is ~", not "do ~". */
const ADJECTIVE_GLOSSES: Record<string, string> = {
  dictionary: 'is ~',
  past: 'was ~',
  negative: 'is not ~',
  'past negative': 'was not ~',
  'te-form': 'is ~ and…',
  'te-form negative': 'is not ~ and…',
  conditional: 'if / when it is ~ (〜たら)',
  'conditional negative': 'if it is not ~ (〜なかったら)',
  provisional: 'if it is ~ (〜ば)',
  'provisional negative': 'if it is not ~ (〜なければ)',
  tari: 'is sometimes ~',
  'tari negative': 'is sometimes not ~',
  sou: 'looks ~',
}
export const ADJECTIVE_GROUPS = ['i-adjective', 'ii', 'na-adjective', 'copula']

/** The Form Gloss: what a Form means for any Word of a Verb Group (for a verb when the group is not given). */
export function formGloss(form: string, group?: string): string {
  if (group && ADJECTIVE_GROUPS.includes(group)) {
    const plain = form.split(' ').filter((w) => w !== 'polite').join(' ') || 'dictionary'
    if (ADJECTIVE_GLOSSES[plain]) return ADJECTIVE_GLOSSES[plain]
  }
  if (LIST_GLOSSES[form]) return LIST_GLOSSES[form]
  const { family, cell } = formPlace(form)
  const grid = FORM_FAMILIES.find((f) => f.key === family)?.grid
  if (!grid || !cell) return ''
  return grid[(cell.negative ? 2 : 0) + (cell.past ? 1 : 0)]
}

/** The Forms of each family, in family order; a family with no Forms is left out. */
export function groupByFamily<T>(items: T[], formOf: (item: T) => string): Array<{ family: FormFamily; items: T[] }> {
  return FORM_FAMILIES.map((family) => ({ family, items: items.filter((item) => formPlace(formOf(item)).family === family.key) })).filter((g) => g.items.length)
}
