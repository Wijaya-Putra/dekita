import type { QuizOptions, Transformation, VerbFormSet, Word, WordConjugations } from './types'

const LEVEL_FILTER_KEYS = ['n5', 'n4', 'n3', 'n2', 'n1', 'nolevel']

/** The word-only half of validQuestion: group + JLPT Level filters, independent of any transformation. */
export function wordPassesFilters(word: Word, options: QuizOptions): boolean {
  const flags = options.flags

  if (flags[word.group] === false) return false
  if (!flags.uncommon && word.common === false) return false

  const activeLevelFilters = LEVEL_FILTER_KEYS.filter((key) => flags[key])
  if (activeLevelFilters.length > 0) {
    // Only match against the level/common tags themselves — matching against
    // every flag (as the original app did) let a word's own group tag (e.g.
    // "godan") satisfy this check via the group filter, making the JLPT
    // checkboxes a no-op for any word already passed by the group filter.
    const matchesActiveFilter = activeLevelFilters.some((key) => (key === 'nolevel' ? !word.level : word.tags.includes(key)))
    if (!matchesActiveFilter) return false
  }

  return true
}

/** The transformation-only half of validQuestion: form/tag toggles and questionFocus type, independent of any word. */
export function transformationPassesFilters(transformation: Transformation, options: QuizOptions): boolean {
  const flags = options.flags

  for (const tag of transformation.tags) {
    if (flags[tag] === false) return false
  }

  if (options.questionFocus !== 'none' && options.questionFocus !== 'tetakei') {
    if (transformation.type !== options.questionFocus) return false
  }

  return true
}

const tagsByWord = new WeakMap<WordConjugations, Set<string>>()

/** Every tag of the Forms of a Word, kept because counting asks for it once for each trick question. */
function tagsOf(conjugations: WordConjugations): Set<string> {
  const tags = tagsByWord.get(conjugations) ?? new Set(Object.keys(conjugations).flatMap((key) => key.split(' ')))
  tagsByWord.set(conjugations, tags)
  return tags
}

export function validQuestion(
  word: Word,
  forms: VerbFormSet,
  conjugations: WordConjugations,
  transformation: Transformation,
  options: QuizOptions,
): boolean {
  return wordPassesFilters(word, options) && transformationPassesFilters(transformation, options) && wordHasQuestion(forms, conjugations, transformation, options)
}

/** The rest of validQuestion, for a Word and a transformation that passed their filters: the Word has the Forms of the question. */
export function wordHasQuestion(forms: VerbFormSet, conjugations: WordConjugations, transformation: Transformation, options: QuizOptions): boolean {
  // A rule can exist for this group/conjugation but still produce zero forms
  // (e.g. a before/after suffix rule whose "before" doesn't match this word's
  // ending) — an empty array is truthy, so check .length, not just presence.
  if (!forms.furigana[transformation.from]?.length) return false
  if (!forms.furigana[transformation.to]?.length) return false

  // A trick question still names a Form ("make it non-potential"), so the Word must have that Form.
  if (transformation.tags.includes('trick')) {
    const wordTags = tagsOf(conjugations)
    if (transformation.tags.some((tag) => tag !== 'plain' && tag !== 'trick' && !wordTags.has(tag))) return false
  }

  if (options.questionFocus === 'tetakei') {
    if (conjugations[transformation.from]?.tetakei === conjugations[transformation.to]?.tetakei) {
      return false
    }
  }

  return true
}
