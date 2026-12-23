import type { Transformation, VerbFormSet, WordConjugations } from './types'

export function arrayDifference<T>(a: T[], b: T[]): T[] {
  return a.filter((x) => !b.includes(x))
}

export function arrayUnique<T>(arr: T[]): T[] {
  return arr.filter((value, index, self) => self.indexOf(value) === index)
}

export function commaList(items: string[], conjunction = 'and'): string {
  let result = ''
  for (let i = 0; i < items.length; i++) {
    result += items[i]
    if (i < items.length - 2) result += ', '
    if (i === items.length - 2) result += ' ' + conjunction + ' '
  }
  return result
}

const FROM_PHRASE: Record<string, string> = {
  negative: 'affirmative',
  past: 'present',
  polite: 'plain',
  'te-form': 'non-て',
  potential: 'non-potential',
  conditional: 'non-conditional',
  provisional: 'non-provisional',
  imperative: 'non-imperative',
  causative: 'non-causative',
  passive: 'active',
  progressive: 'non-progressive',
  desire: "'non-desire'",
  volitional: 'non-volitional',
  tari: 'non-たり',
  zu: 'non-ず',
  nagara: 'non-ながら',
  sou: 'non-そう',
  obligation: 'non-obligation',
  prohibition: 'non-prohibition',
  sonkeigo: 'non-sonkeigo',
  kenjougo: 'non-kenjougo',
}

const TO_PHRASE: Record<string, string> = {
  negative: 'negative',
  past: 'past',
  polite: 'polite',
  'te-form': 'て',
  potential: 'potential',
  conditional: 'conditional',
  provisional: 'provisional',
  imperative: 'imperative',
  causative: 'causative',
  passive: 'passive',
  progressive: 'progressive',
  desire: "'desire'",
  volitional: 'volitional',
  tari: 'たり',
  zu: 'ず',
  nagara: 'ながら',
  sou: 'そう',
  obligation: 'obligation',
  prohibition: 'prohibition',
  sonkeigo: 'sonkeigo',
  kenjougo: 'kenjougo',
}

/** The part of the Form that a transformation adds or takes away, from its phrase. A trick question has the same Form on both sides, so only the phrase tells. */
export function changedTag(phrase: string): { tag: string; added: boolean } | null {
  const tagOf = (phrases: Record<string, string>) => Object.keys(phrases).find((tag) => phrases[tag] === phrase)
  const added = tagOf(TO_PHRASE)
  const taken = tagOf(FROM_PHRASE)
  return added ? { tag: added, added: true } : taken ? { tag: taken, added: false } : null
}

export const FILL_IN_BLANK = 'fill-in-blank'

/** The transformation type of a Meaning Quiz question: one Word in one Form, asked for its English meaning. */
export const MEANING = 'meaning'

/** The transformation of a Fill-in-the-Blank Question: the Learner sees the dictionary form and types the sentence's Form. */
export function fillInBlankTransformation(form: string): Transformation {
  const to_tags = calculateTags(form)
  return { from: 'dictionary', to: form, phrase: FILL_IN_BLANK, type: FILL_IN_BLANK, from_tags: ['plain'], to_tags, tags: arrayUnique(['plain', ...to_tags]) }
}

/** The transformation of a Meaning Quiz question: the Word in one Form, asked for its English meaning. Its tags make the Form filters apply. */
export function meaningTransformation(form: string): Transformation {
  const tags = calculateTags(form)
  return { from: form, to: form, phrase: MEANING, type: MEANING, from_tags: tags, to_tags: tags, tags }
}

function calculateTags(tagString: string): string[] {
  const tags = tagString.split(' ')
  if (!tags.includes('polite')) tags.splice(0, 0, 'plain')
  const dictionaryIndex = tags.indexOf('dictionary')
  if (dictionaryIndex !== -1) tags.splice(dictionaryIndex, 1)
  return tags
}

/** What a drill of one Word can ask: every change between two Forms that the Word has. */
export const drillTransformations = (forms: VerbFormSet, transformations: Transformation[]) =>
  transformations.filter((t) => !t.tags.includes('trick') && forms.furigana[t.from]?.length && forms.furigana[t.to]?.length)

/**
 * Builds the full graph of question transformations (e.g. "plain" -> "negative")
 * by finding, for every pair of conjugation labels differing by exactly one tag,
 * a from/to edge in both directions. Also synthesizes "trick" questions: a
 * transformation whose answer is already in the given form.
 */
export function calculateTransformations(words: Record<string, WordConjugations>): Transformation[] {
  const allTags: Record<string, string[]> = {}

  Object.values(words).forEach((conjugations) => {
    Object.keys(conjugations).forEach((conjugation) => {
      const key = conjugation === 'dictionary' ? '' : conjugation
      allTags[key] = key.split(' ')
    })
  })

  const raw: Array<{ from: string; to: string }> = []

  Object.keys(allTags).forEach((srcTag) => {
    if (srcTag === '') return

    for (let i = 0; i < allTags[srcTag].length; i++) {
      const tagWithDrop = allTags[srcTag].slice()
      tagWithDrop.splice(i, 1)
      const dstTag = tagWithDrop.join(' ')

      if (allTags[dstTag] !== undefined) {
        // srcTag can never be '' here - the loop above already returns early for that case.
        const to = dstTag === '' ? 'dictionary' : dstTag
        raw.push({ from: srcTag, to })
        raw.push({ from: to, to: srcTag })
      }
    }
  })

  const transformations: Transformation[] = raw.map(({ from, to }) => {
    const fromTags = from.split(' ')
    const toTags = to.split(' ')

    const phrase = FROM_PHRASE[arrayDifference(fromTags, toTags)[0]] ?? TO_PHRASE[arrayDifference(toTags, fromTags)[0]]

    const from_tags = calculateTags(from)
    const to_tags = calculateTags(to)
    const tags = arrayUnique(from_tags.concat(to_tags))

    const diffFromTo = arrayDifference(from_tags, to_tags)
    let type = diffFromTo.length > 0 ? diffFromTo[0] : arrayDifference(to_tags, from_tags)[0]
    if (type === 'plain' || type === 'polite') type = 'politeness'

    return { from, to, phrase, type, from_tags, to_tags, tags }
  })

  const trickForms: Transformation[] = transformations.map((t) => ({
    from: t.to,
    to: t.to,
    phrase: t.phrase,
    type: t.type,
    from_tags: t.to_tags,
    to_tags: t.to_tags,
    tags: t.tags.concat(['trick']),
  }))

  return transformations.concat(trickForms)
}
