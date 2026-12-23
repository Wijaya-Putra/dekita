import { shuffled } from './choices'
import { getVerbForms } from './conjugate'
import type { QuestionSpec, QuizOptions, Transformation, VerbFormSet, WordConjugations, WordsMap } from './types'
import { transformationPassesFilters, validQuestion, wordPassesFilters } from './validQuestion'

export interface PickQuestionDeps {
  words: WordsMap
  conjugations: Record<string, WordConjugations>
  readingConjugations?: Record<string, WordConjugations>
  /** The Forms of each Word, when they are known already. */
  formsByWord?: Record<string, VerbFormSet>
  transformations: Transformation[]
  questionPool: string[]
  options: QuizOptions
  rng?: () => number
  /** Chance a picked trick-question transformation is actually kept (see original app: keeps ~1-in-30). */
  trickKeepChance?: number
  maxAttempts?: number
}

function randomElement<T>(arr: T[], rng: () => number): T | undefined {
  if (arr.length === 0) return undefined
  return arr[Math.floor(rng() * arr.length)]
}

const isTrick = (transformation: Transformation) => transformation.tags.includes('trick')
const specOf = (entry: string, transformation: Transformation): QuestionSpec => ({ entry, transformation, id: `${entry}::${transformation.from}::${transformation.to}` })
const formsOf = ({ formsByWord, conjugations, readingConjugations }: PickQuestionDeps, entry: string) => formsByWord?.[entry] ?? getVerbForms(conjugations[entry], readingConjugations?.[entry])

/**
 * The Words and the transformations that pass the filters. These filters don't depend on each other,
 * so narrowing both up front keeps the random draw and the count — the only parts that need per-pair
 * work — to a much smaller set. With ~2800 words × ~500 transformations but often under 1% of pairs
 * valid for a narrow filter (e.g. a single JLPT level), a draw from the full cross product was unreliable.
 */
const filtered = ({ words, transformations, questionPool, options }: PickQuestionDeps) => ({
  pool: questionPool.filter((entry) => wordPassesFilters(words[entry], options)),
  transformations: transformations.filter((t) => transformationPassesFilters(t, options)),
})

/** Every question that the options allow, once. One Form of a Word has one trick question, though several changes lead to that Form. */
function eachQuestion(deps: PickQuestionDeps, { pool, transformations }: ReturnType<typeof filtered>, visit: (entry: string, transformation: Transformation) => void): void {
  for (const entry of pool) {
    const forms = formsOf(deps, entry)
    const trickForms = new Set<string>()
    for (const transformation of transformations) {
      const trick = isTrick(transformation)
      if (trick && trickForms.has(transformation.to)) continue
      if (!validQuestion(deps.words[entry], forms, deps.conjugations[entry], transformation, deps.options)) continue
      if (trick) trickForms.add(transformation.to)
      visit(entry, transformation)
    }
  }
}

/** How many questions the options allow. */
export function countQuestions(deps: PickQuestionDeps): number {
  let total = 0
  eachQuestion(deps, filtered(deps), () => total++)
  return total
}

/** This many draws of a known question in a row: the pool is nearly empty. */
const MAX_REPEATS = 100

/** `count` different random questions, or all that the options allow when there are fewer. */
export function pickQuestionSpecs(deps: PickQuestionDeps, count: number): QuestionSpec[] {
  const { rng = Math.random } = deps
  const candidates = filtered(deps)
  const picked = new Map<string, QuestionSpec>()
  for (let repeats = 0; picked.size < count && repeats < MAX_REPEATS; ) {
    const spec = drawQuestion(deps, candidates)
    if (!spec) break
    repeats = picked.has(spec.id) ? repeats + 1 : 0
    picked.set(spec.id, picked.get(spec.id) ?? spec)
  }
  if (picked.size >= count) return [...picked.values()]

  // The draws do not find the last questions of a small pool. Trick questions stay rare: they come only when there is nothing else.
  const rest: QuestionSpec[] = []
  eachQuestion(deps, { ...candidates, transformations: shuffled(candidates.transformations, rng) }, (entry, transformation) => {
    const spec = specOf(entry, transformation)
    if (!picked.has(spec.id)) rest.push(spec)
  })
  const tricksLast = shuffled(rest, rng).sort((a, b) => Number(isTrick(a.transformation)) - Number(isTrick(b.transformation)))
  // Mixed, so that the trick questions do not all come at the end.
  return shuffled([...picked.values(), ...tricksLast.slice(0, count - picked.size)], rng)
}

/**
 * Picks a random (word, transformation) pair that satisfies the current
 * filters. Returns undefined if no valid pair is found within maxAttempts.
 */
export function pickQuestionSpec(deps: PickQuestionDeps): QuestionSpec | undefined {
  return drawQuestion(deps, filtered(deps))
}

function drawQuestion(deps: PickQuestionDeps, { pool: filteredPool, transformations: filteredTransformations }: ReturnType<typeof filtered>): QuestionSpec | undefined {
  const { words, conjugations, options, rng = Math.random, trickKeepChance = 0.033, maxAttempts = 800 } = deps

  let wordSelection = filteredPool.slice()

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let entry = randomElement(wordSelection, rng)
    if (entry === undefined) {
      wordSelection = filteredPool.slice()
      entry = randomElement(wordSelection, rng)
    }
    if (entry === undefined) return undefined // pool itself is empty

    const transformation = randomElement(filteredTransformations, rng)
    if (transformation === undefined) return undefined

    let valid = validQuestion(words[entry], formsOf(deps, entry), conjugations[entry], transformation, options)

    if (!valid) {
      const index = wordSelection.indexOf(entry)
      wordSelection.splice(index, 1)
    }

    // Trick questions are intentionally rare: only ~1-in-30 selected trick
    // transformations are actually kept, matching the live app's tuning.
    if (isTrick(transformation) && rng() > trickKeepChance) {
      valid = false
    }

    if (valid) {
      return specOf(entry, transformation)
    }
  }

  return undefined
}
