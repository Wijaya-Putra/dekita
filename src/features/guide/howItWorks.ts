import { ADJECTIVE_GROUPS, formSlug } from '@/engine'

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
