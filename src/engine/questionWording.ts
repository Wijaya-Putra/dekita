import { changedTag, commaList, MEANING } from './transformations'
import type { Transformation } from './types'

/** The text of a question, and the part of it that the screen puts in bold. */
export interface Wording {
  text: string
  highlight: string
}

/** The question of the Meaning Quiz. */
export const MEANING_QUESTION = 'What does this mean?'

/** The parts of a Form that English says as "the ~ form", with a short explanation, and how to say that the part goes away. */
const NAMED_FORMS: Record<string, { name: string; gloss?: string; without?: string }> = {
  desire: { name: '〜たい', without: '〜たい' },
  tari: { name: '〜たり' },
  zu: { name: '〜ず' },
  nagara: { name: '〜ながら', gloss: 'while' },
  sou: { name: '〜そう', gloss: 'looks like', without: '〜そう' },
  obligation: { name: 'obligation', gloss: 'must', without: 'the obligation (must)' },
  prohibition: { name: 'prohibition', gloss: 'must not', without: 'the prohibition (must not)' },
  sonkeigo: { name: 'honorific', gloss: '尊敬語', without: 'honorific keigo (尊敬語)' },
  kenjougo: { name: 'humble', gloss: '謙譲語', without: 'humble keigo (謙譲語)' },
}
const TE_FORM = 'te-form'
const isNamed = (tag: string) => tag === TE_FORM || tag in NAMED_FORMS

/** The name of a change to one part of the Form: "past", "〜たい form", "te-form". */
const ADDED: Record<string, string> = { polite: 'polite form', conditional: 'conditional (〜たら)', provisional: 'provisional (〜ば)' }

/** The name of the Form without one of its parts. */
const TAKEN: Record<string, string> = { negative: 'affirmative', past: 'present', polite: 'plain form', passive: 'active' }

const tagsOf = (form: string) => (form === 'dictionary' ? [] : form.split(' '))

/** "te-form", "〜たい form", "〜たい te-form". */
function namedForm(tags: string[]): string {
  const names = tags.filter((tag) => tag !== TE_FORM).map((tag) => NAMED_FORMS[tag].name)
  return [...names, tags.includes(TE_FORM) ? TE_FORM : 'form'].join(' ')
}

/** The Form that the learner must make, named by its difference from the given Form. */
function askedChange(tag: string, added: boolean, to: string[], group: string): string {
  if (added) {
    const gloss = NAMED_FORMS[tag]?.gloss
    return ADDED[tag] ?? (isNamed(tag) ? namedForm([tag]) + (gloss ? ` (${gloss})` : '') : tag)
  }
  if (TAKEN[tag]) return TAKEN[tag]
  // The Accepted Answer of a な-adjective is 静かだ, but a dictionary lists 静か.
  if (to.length === 0) return group === 'na-adjective' || group === 'copula' ? 'plain form' : 'dictionary form'
  if (['potential', 'causative', 'progressive', 'volitional'].includes(tag)) return `non-${tag} form`
  const without = NAMED_FORMS[tag]?.without
  return without ? `form without ${without}` : 'plain form'
}

type Change = NonNullable<ReturnType<typeof changedTag>>
/** The parts of the asked Form that the given Form has too. */
const keptTags = (change: Change, asked: string[]) => (change.added ? asked.filter((tag) => tag !== change.tag) : asked)

const splitTags = (tags: string[]) => ({ named: tags.filter(isNamed), others: tags.filter((tag) => !isNamed(tag)) })

/** What the answer keeps from the given Form; empty when that is only "plain". */
function keptParts(tags: string[]): string {
  const { named, others } = splitTags(tags)
  if (others.length === 0) return named.length ? ` Keep the ${namedForm(named)}.` : ''
  return ` Keep it ${commaList(others)}${named.length ? `, in the ${namedForm(named)}` : ''}.`
}

/** "Change to the past. Keep it negative.": the one part of the Form that changes, and every part that stays. A trick question reads the same. */
export function changeWording({ phrase, to }: Transformation, group: string): Wording {
  const change = changedTag(phrase)
  if (!change) return { text: phrase, highlight: '' }
  const tags = tagsOf(to)
  const highlight = askedChange(change.tag, change.added, tags, group)
  return { text: `Change to the ${highlight}.${keptParts(keptTags(change, tags))}`, highlight }
}

/** The question as a short note after the given Word, in a list: "to the past, still negative". */
export function shortWording({ phrase, to }: Transformation, group: string): string {
  if (phrase === MEANING) return MEANING_QUESTION
  const change = changedTag(phrase)
  if (!change) return `to the ${formName(to)}`
  const tags = tagsOf(to)
  const { named, others } = splitTags(keptTags(change, tags))
  const kept = [...(others.length ? [commaList(others)] : []), ...(named.length ? [`in the ${namedForm(named)}`] : [])].join(', ')
  return `to the ${askedChange(change.tag, change.added, tags, group)}${kept && `, still ${kept}`}`
}

/** The name of a Form in a sentence: "plain past negative", "polite 〜たい form", "dictionary form". */
export function formName(form: string): string {
  const tags = tagsOf(form)
  if (tags.length === 0) return 'dictionary form'
  if (form === 'polite') return 'polite form'
  const { named, others } = splitTags(tags)
  if (tags.every((tag) => tag === 'past' || tag === 'negative')) others.unshift('plain')
  return [...others, ...(named.length ? [namedForm(named)] : [])].join(' ')
}

/** The question of a Fill-in-the-Blank Question. */
export function fillInWording(form: string): Wording {
  const highlight = formName(form)
  return { text: `Fill in the blank. Use the ${highlight}.`, highlight }
}
