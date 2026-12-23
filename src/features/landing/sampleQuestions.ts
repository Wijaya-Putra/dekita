import {
  buildQuestionData,
  calculateAllConjugations,
  calculateAllReadingConjugations,
  calculateTransformations,
  DEFAULT_OPTIONS,
  type QuestionData,
  type RuleExplanation,
  type Rules,
  type WordsMap,
} from '@/engine'

/** One question for the landing page: the parts of a Practice question that its card shows. */
export interface SampleQuestion extends Pick<QuestionData, 'questionPhrase' | 'questionHighlight' | 'givenWordHtml' | 'answerKanji' | 'answerKana' | 'answerReadingHtml'> {
  meaning: string
  rule: RuleExplanation
}

const SAMPLES: Array<[word: string, form: string]> = [
  ['食べる', 'past'],
  ['飲む', 'negative'],
  ['行く', 'te-form'],
  ['書く', 'polite'],
  ['来る', 'past'],
]

/** The Practice question that goes from the dictionary form of a Word to a Form. */
export function practiceQuestion(words: WordsMap, rules: Rules, entry: string, form: string): QuestionData {
  const own = { [entry]: words[entry] }
  const conjugations = calculateAllConjugations(own, rules)
  const transformation = calculateTransformations(conjugations).find((t) => t.from === 'dictionary' && t.to === form)
  if (!transformation) throw new Error(`Practice does not ask for the ${form} Form of ${entry}.`)
  const spec = { id: `${entry}::dictionary::${form}`, entry, transformation }
  return buildQuestionData(spec, own, conjugations, DEFAULT_OPTIONS, () => 0, calculateAllReadingConjugations(own, rules), rules)
}

/** Runs at build time, so the landing page ships these questions and not the Word data. */
export function buildSampleQuestions(words: WordsMap, rules: Rules): SampleQuestion[] {
  return SAMPLES.map(([entry, form]) => {
    const { questionPhrase, questionHighlight, givenWordHtml, answerKanji, answerKana, answerReadingHtml, explanation } = practiceQuestion(words, rules, entry, form)
    return { questionPhrase, questionHighlight, givenWordHtml, answerKanji, answerKana, answerReadingHtml, meaning: explanation.meaning, rule: explanation.rule! }
  })
}
