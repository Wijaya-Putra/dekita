import { buildChoices, type Choice } from './choices'
import { getConversionHint } from './conversionHint'
import { getVerbForms } from './conjugate'
import { splitSentence } from './fillInBlank'
import { kanaForm, kanjiForm, wordWithParenReading } from './furigana'
import { buildMeaningChoices } from './meaningQuiz'
import { getLevelLabels } from './options'
import { changeWording, fillInWording, formName, MEANING_QUESTION } from './questionWording'
import { explainRule, GROUP_LABELS, type GivenForm, type RuleExplanation, type RuleWord } from './ruleExplanation'
import { MEANING } from './transformations'
import type { DisplayMode, QuestionSpec, QuizOptions, Rules, Word, WordConjugations, WordsMap } from './types'
import { wordRules } from './wordRules'

const KATAKANA_PATTERN = /[゠-ヿ]/

function renderWord(kanjiRaw: string, kanjiPlain: string, kana: string, mode: DisplayMode): string {
  if (mode === 'kana') return kana
  if (mode === 'kanji-paren') return wordWithParenReading(kanjiRaw, kana)
  return kanjiPlain
}

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** One step of the explanation: a Form of the Word in each spelling, with its reading, and the name of the Form. */
export interface FormStep {
  words: string[]
  caption: string
}

export interface QuestionData {
  spec: QuestionSpec
  questionPhrase: string
  /** The part of questionPhrase that the UI shows in bold, such as "past"; empty for none. */
  questionHighlight: string
  givenWordHtml: string
  answerKanji: string[]
  answerKana: string[]
  /** Accepted forms in the user's kanji-vs-kana preference, but never with the kanji-paren reading
   * annotation — that annotation isn't actually part of a valid answer, so showing it as "the
   * correct answer" would teach players to type something that always gets marked wrong. */
  answerPlain: string[]
  /** Same forms as answerPlain, but always annotated with the hiragana reading (kanji(かな)) so the
   * "correct answer" feedback is legible regardless of the player's kanji/kana display preference. */
  answerReadingHtml: string[]
  /** True for loanword verbs (サボる, コメントする, ...) whose reading is itself katakana, not
   * hiragana - lets the UI's romaji-assist typing target the right script automatically. */
  isKatakana: boolean
  isTrick: boolean
  levelLabels: string[]
  /** The kana reading of the given Word in a Meaning Quiz question, when it differs from the Word; null otherwise. */
  givenReading: string | null
  /** The 4 choices of a Choice question; null for a Typed question. */
  choices: Choice[] | null
  /** The Example Sentence of a Fill-in-the-Blank Question, split around the blank; null for other questions. */
  sentence: { before: string; after: string; blank: string; en: string } | null
  explanation: {
    dictionaryHtml: string
    /** From the given Form to the asked Form; one step when both are the same (a trick question). */
    steps: FormStep[]
    meaning: string
    sentenceJp: string
    sentenceEn: string
    notes: string
    groupLabel: string
    /** Explains the suffix rule for reaching the answer's form (for the dictionary form: the given Form's rule in reverse), without revealing the answer itself. */
    conversionHint: string
    /** The rule that makes the Accepted Answer, shown after the answer; null when no rules were given. */
    rule: RuleExplanation | null
    /** The kana reading of the dictionary form, for the browser to speak. */
    reading: string
  }
}

export function buildQuestionData(
  spec: QuestionSpec,
  words: WordsMap,
  conjugations: Record<string, WordConjugations>,
  options: QuizOptions,
  rng: () => number = Math.random,
  readingConjugations?: Record<string, WordConjugations>,
  rules?: Rules,
): QuestionData {
  const { entry, transformation } = spec
  const word: Word = words[entry]
  const forms = getVerbForms(conjugations[entry], readingConjugations?.[entry])

  // A Meaning Quiz question shows the Form in kanji with its reading below it, whatever "Show Words as" says.
  const isMeaning = transformation.type === MEANING
  const mode = isMeaning ? 'kanji' : options.displayMode

  // The forms already conjugated from the plain-kana `reading` field
  // (forms.hiragana) are used directly rather than stripping furigana
  // brackets out of the kanji forms — correct even when `dictionary` has no
  // brackets at all (true for every word in an imported list with none).
  const fromCandidatesFurigana = forms.furigana[transformation.from]
  const fromCandidatesKanji = forms.kanji[transformation.from]
  const fromCandidatesKana = forms.hiragana[transformation.from]
  // A Meaning Quiz question shows the first spelling, the one its English choices name.
  const candidateIndex = transformation.type === MEANING ? 0 : Math.floor(rng() * fromCandidatesFurigana.length)
  const givenWordHtml = renderWord(
    fromCandidatesFurigana[candidateIndex],
    fromCandidatesKanji[candidateIndex],
    fromCandidatesKana[candidateIndex] ?? fromCandidatesKana[0] ?? '',
    mode,
  )

  const answerKanji = forms.kanji[transformation.to]
  const answerKana = forms.hiragana[transformation.to]
  const answerPlain = mode === 'kana' ? answerKana : answerKanji
  const answerReadingHtml = answerKanji.map((kanji, i) => wordWithParenReading(kanji, answerKana[i] ?? answerKana[0] ?? kanji))

  const dictionaryFormRaw = conjugations[entry].dictionary.forms[0]
  const dictionaryFormKanji = word.group === 'na-adjective' ? dictionaryFormRaw.replace(/だ$/, '') : dictionaryFormRaw
  const dictionaryFormKana = readingConjugations?.[entry]?.dictionary.forms[0] ?? kanaForm(dictionaryFormKanji)
  const dictionaryHtml = renderWord(dictionaryFormKanji, kanjiForm(dictionaryFormKanji), dictionaryFormKana, mode)

  const wording = spec.sentence ? fillInWording(transformation.to) : isMeaning ? { text: MEANING_QUESTION, highlight: 'mean' } : changeWording(transformation, word.group)

  const groupLabel = GROUP_LABELS[word.group] ?? word.group
  // A Meaning Quiz question gives and asks the same Form, so its explanation starts at the dictionary form.
  const [firstForm, firstIndex] = isMeaning ? ['dictionary', 0] : [transformation.from, candidateIndex]
  const firstWord = wordWithParenReading(forms.furigana[firstForm][firstIndex], forms.hiragana[firstForm][firstIndex] ?? forms.hiragana[firstForm][0] ?? '')
  const askedName = capitalized(formName(transformation.to))
  const steps: FormStep[] =
    firstForm === transformation.to
      ? [{ words: answerReadingHtml, caption: `${askedName}, ${groupLabel}` }]
      : [
          { words: [firstWord], caption: `${capitalized(formName(firstForm))}, ${groupLabel}` },
          { words: answerReadingHtml, caption: askedName },
        ]
  const note = word.notes[0] ?? ''
  const noteRepeatsGroup = / is an? (.*)\.$/.exec(note)?.[1] === groupLabel

  // The Accepted Answer choice keeps the spelling that the question shows: the blank of the sentence, or the given Word of a trick question.
  const blankIndex = spec.sentence ? Math.max(0, answerKanji.indexOf(spec.sentence.blank), answerKana.indexOf(spec.sentence.blank)) : 0
  const answerIndex = transformation.from === transformation.to && !spec.sentence ? candidateIndex : blankIndex

  // A Meaning Quiz question is Choice only: its Accepted Answer is the English meaning of the Word in the asked Form.
  const meaningChoices = isMeaning
    ? buildMeaningChoices(entry, transformation.to, words, (key) => getVerbForms(conjugations[key], readingConjugations?.[key]), rng)
    : null
  const meaningAnswer = meaningChoices ? [meaningChoices.find((c) => c.accepted)!.text] : null
  const givenKana = fromCandidatesKana[candidateIndex] ?? fromCandidatesKana[0]
  const ownRules = rules && wordRules(entry, word, rules)
  const ruleWord: RuleWord = { ...word, key: entry }
  const given: GivenForm = { form: transformation.from, spelling: fromCandidatesFurigana[candidateIndex] }

  return {
    spec,
    questionPhrase: wording.text,
    questionHighlight: wording.highlight,
    givenWordHtml,
    givenReading: isMeaning && givenKana !== fromCandidatesKanji[candidateIndex] ? givenKana : null,
    answerKanji: meaningAnswer ?? answerKanji,
    answerKana: meaningAnswer ?? answerKana,
    answerPlain: meaningAnswer ?? answerPlain,
    answerReadingHtml: meaningAnswer ?? answerReadingHtml,
    isKatakana: KATAKANA_PATTERN.test(word.reading),
    isTrick: transformation.tags.includes('trick'),
    levelLabels: getLevelLabels(word),
    choices: meaningChoices ?? (options.answerStyle === 'choice' ? buildChoices(transformation.to, forms, mode, rng, answerIndex) : null),
    sentence: spec.sentence ? { ...splitSentence(spec.sentence.jp, spec.sentence.blank), blank: spec.sentence.blank, en: spec.sentence.en } : null,
    explanation: {
      dictionaryHtml,
      steps,
      // In a Meaning Quiz the meaning is the answer, so the question does not show it.
      meaning: isMeaning ? '' : word.meaning,
      sentenceJp: word.sentences[0],
      sentenceEn: word.sentences[1],
      notes: noteRepeatsGroup ? '' : note,
      groupLabel,
      conversionHint: ownRules ? getConversionHint(ruleWord, transformation.to, ownRules, given) : '',
      rule: ownRules ? explainRule(ruleWord, transformation.to, ownRules, given) : null,
      reading: word.reading,
    },
  }
}
