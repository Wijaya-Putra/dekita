import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations, calculateAllReadingConjugations, calculateConjugation } from './conjugate'
import { wordWithParenReading } from './furigana'
import { DEFAULT_OPTIONS } from './options'
import { buildQuestionData } from './renderQuestion'
import type { QuestionSpec, Rules, Transformation, WordConjugations, WordsMap } from './types'

const words = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules
const conjugations = calculateAllConjugations(words, rules)
const readingConjugations = calculateAllReadingConjugations(words, rules)

function negativeTransformation(): Transformation {
  return { from: 'dictionary', to: 'negative', phrase: 'negative', type: 'negative', from_tags: [], to_tags: ['negative'], tags: ['negative'] }
}

describe('buildQuestionData', () => {
  it('produces an answer that matches what calculateConjugation computed directly for the same word/group', () => {
    const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'なる::dictionary::negative' }
    const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
    const expected = calculateConjugation(words['なる'].dictionary, words['なる'].group, 'negative', rules)
    expect(data.answerKanji).toEqual(expected?.forms)
  })

  it('shows a plain-kana given word and answer in kana display mode, derived from the reading field (not bracket-stripping)', () => {
    const options = { ...DEFAULT_OPTIONS, displayMode: 'kana' as const }
    const spec: QuestionSpec = { entry: '守る', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, options, () => 0, readingConjugations)

    const expected = calculateConjugation(words['守る'].reading, words['守る'].group, 'negative', rules)
    expect(data.givenWordHtml).not.toContain('[')
    expect(data.givenWordHtml).not.toContain('(')
    expect(data.answerKana).toEqual(expected?.forms)
    expect(data.answerPlain).toEqual(data.answerKana)
  })

  it('answerPlain never contains the kanji-paren reading annotation, even in kanji-paren mode', () => {
    // Regression: the "correct answer was X" feedback used to show the
    // paren-annotated form (e.g. "検討(けんとう)する"), which a player could
    // reasonably retype verbatim expecting it to be accepted — but the
    // parenthetical reading was never part of a valid answer, so it always
    // got marked wrong.
    const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0, readingConjugations)
    expect(data.answerPlain).toEqual(data.answerKanji)
    data.answerPlain.forEach((answer) => {
      expect(answer).not.toContain('(')
      expect(data.answerKanji.includes(answer) || data.answerKana.includes(answer)).toBe(true)
    })
  })

  it('renders kanji-paren mode with a parenthetical reading per segment for a word whose dictionary form has bracket annotations', () => {
    const bracketedConjugations: Record<string, WordConjugations> = {
      ...conjugations,
      __bracketed_test_word__: {
        dictionary: { forms: ['突[とっ]出[しゅつ]する'] },
        negative: { forms: ['突[とっ]出[しゅつ]しない'] },
      },
    }
    const bracketedWords: WordsMap = {
      ...words,
      __bracketed_test_word__: { ...words['なる'], dictionary: '突[とっ]出[しゅつ]する', group: 'suru' },
    }
    const spec: QuestionSpec = { entry: '__bracketed_test_word__', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, bracketedWords, bracketedConjugations, DEFAULT_OPTIONS, () => 0)
    expect(data.givenWordHtml).toBe('突(とっ)出(しゅつ)する')
  })

  it('shows kanji+hiragana together via kanji-paren mode for bracket-less words, when readingConjugations is supplied', () => {
    // なる's dictionary form ("成る") has no bracket data at all, matching the
    // imported 2834-word dataset. kanji-paren is the default display mode.
    const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0, readingConjugations)
    expect(data.givenWordHtml).toBe('成(な)る')
  })

  it('shows plain kanji only in kanji display mode', () => {
    const options = { ...DEFAULT_OPTIONS, displayMode: 'kanji' as const }
    const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, options, () => 0, readingConjugations)
    expect(data.givenWordHtml).toBe('成る')
  })

  it("includes the word's JLPT level / common-verb badges", () => {
    const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
    expect(data.levelLabels.length).toBeGreaterThan(0)
    data.levelLabels.forEach((label) => expect(['N5 (est.)', 'N4 (est.)', 'N3 (est.)', 'N2 (est.)', 'N1 (est.)']).toContain(label))
  })

  it('marks trick questions via isTrick', () => {
    const trickTransformation: Transformation = { ...negativeTransformation(), from: 'negative', to: 'negative', tags: ['negative', 'trick'] }
    const spec: QuestionSpec = { entry: 'なる', transformation: trickTransformation, id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
    expect(data.isTrick).toBe(true)
  })

  describe('questionPhrase / questionHighlight', () => {
    it('highlight is always an exact substring of the full phrase, so the UI can always find it to bold', () => {
      const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.questionPhrase).toBe('make the following negative')
      expect(data.questionHighlight).toBe('negative')
      expect(data.questionPhrase.includes(data.questionHighlight)).toBe(true)
    })

    it('handles a phrase whose highlight sits in the middle, not at the end (て-form)', () => {
      const teTransformation: Transformation = { ...negativeTransformation(), to: 'te-form', phrase: 'て' }
      const spec: QuestionSpec = { entry: 'なる', transformation: teTransformation, id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.questionPhrase).toBe('add the て pattern to the following')
      expect(data.questionHighlight).toBe('て pattern')
    })

    it('falls back to the raw phrase key with no highlight for an unmapped transformation phrase', () => {
      const unknownTransformation: Transformation = { ...negativeTransformation(), phrase: 'some-unmapped-phrase' }
      const spec: QuestionSpec = { entry: 'なる', transformation: unknownTransformation, id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.questionPhrase).toBe('some-unmapped-phrase')
    })

    it('spells out tags carried over from the given form, so e.g. "non-progressive" is not ambiguous about tense/formality', () => {
      // Regression: a reviewer flagged that "make the following non-progressive" alone doesn't say
      // whether the target should stay plain or polite, present or past - only the ONE tag that
      // actually changed (progressive) was ever named, leaving every other required tag implicit.
      const transformation: Transformation = {
        from: 'past negative',
        to: 'desire past negative',
        phrase: "'desire'",
        type: 'desire',
        from_tags: ['plain', 'past', 'negative'],
        to_tags: ['plain', 'desire', 'past', 'negative'],
        tags: ['plain', 'past', 'negative', 'desire'],
      }
      const spec: QuestionSpec = { entry: 'なる', transformation, id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.questionPhrase).toBe("convert the following to the 'desire' form, keeping it past and negative")
      // the highlight substring must still be findable in the now-longer sentence
      expect(data.questionPhrase.includes(data.questionHighlight)).toBe(true)
    })

    it('leaves the phrase unchanged when nothing besides the named tag is actually carried over', () => {
      const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.questionPhrase).toBe('make the following negative')
    })
  })

  it('explains a question that goes back to the dictionary form from the spelling that it shows (issue #191)', () => {
    const affirmative: Transformation = { from: 'negative', to: 'dictionary', phrase: 'affirmative', type: 'negative', from_tags: ['plain', 'negative'], to_tags: ['plain'], tags: ['plain', 'negative'] }
    const build = (rng: number) => buildQuestionData({ entry: '静かだ', transformation: affirmative, id: 'x' }, words, conjugations, DEFAULT_OPTIONS, () => rng, readingConjugations, rules)
    expect(build(0).givenWordHtml).toContain('ではない')
    expect(build(0).explanation.rule).toEqual({ text: 'な-adjective: 〜ではない → 〜だ', exception: false, formHref: '/forms/negative', linkText: 'See this Form' })
    expect(build(0.9).givenWordHtml).toContain('じゃない')
    expect(build(0.9).explanation.rule?.text).toBe('な-adjective: 〜じゃない → 〜だ')
    expect(build(0).explanation.conversionHint).toContain('drop 「ではない」 and add 「だ」')
  })

  describe('explanation.conversionHint', () => {
    it('is empty when no rules are supplied (callers that do not need it, e.g. most existing tests)', () => {
      const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.explanation.conversionHint).toBe('')
    })

    it('describes the suffix rule for a regular godan verb when rules are supplied', () => {
      const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0, readingConjugations, rules)
      expect(data.explanation.conversionHint).toContain('drop 「る」')
      expect(data.explanation.conversionHint).toContain('add 「らない」')
    })

    it('describes the own rule of a Word that breaks the rule of its Verb Group (issue #178)', () => {
      const sou: Transformation = { from: 'dictionary', to: 'sou', phrase: 'sou', type: 'sou', from_tags: [], to_tags: ['sou'], tags: ['sou'] }
      const own: WordsMap = { 無い: { ...words['高い'], dictionary: '無い', reading: 'ない', word: '無い', sasou: true } }
      const data = buildQuestionData({ entry: '無い', transformation: sou, id: 'x' }, own, calculateAllConjugations(own, rules), DEFAULT_OPTIONS, () => 0, calculateAllReadingConjugations(own, rules), rules)
      expect(data.answerKanji).toEqual(['無さそう'])
      expect(data.answerKana).toEqual(['なさそう'])
      expect(data.explanation.conversionHint).toContain('add 「さそう」')
      expect(data.explanation.rule?.exception).toBe(true)
    })

    it('never leaks the literal answer for an irregular closed-class word (来る/kuru) end-to-end', () => {
      const spec: QuestionSpec = { entry: '来る', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0, readingConjugations, rules)
      expect(data.explanation.conversionHint.toLowerCase()).toContain('irregular')
      expect(data.explanation.conversionHint).not.toContain(data.answerKanji[0])
      expect(data.explanation.conversionHint).not.toContain(data.answerKana[0])
    })
  })

  describe('isKatakana', () => {
    it('is true for a loanword verb whose reading is katakana, so the UI can romaji-assist into the matching script', () => {
      const spec: QuestionSpec = { entry: 'サボる', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.isKatakana).toBe(true)
      // and the actual accepted answers are indeed katakana-scripted, confirming this isn't a false positive
      expect(data.answerKana[0]).toMatch(/[゠-ヿ]/)
    })

    it('is false for an ordinary hiragana-reading word', () => {
      const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
      expect(data.isKatakana).toBe(false)
    })
  })

  it('carries the reading of the dictionary form, so that the browser can speak it', () => {
    const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
    expect(data.explanation.reading).toBe(words['なる'].reading)
  })

  it("carries the Word's Verb Group, so that the quiz can color the Word with its highlighter (issue #72)", () => {
    const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
    expect(buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0).explanation.group).toBe(words['なる'].group)
  })

  it("strips the trailing だ from a na-adjective's dictionary form, matching dictionaryDisplay's behavior", () => {
    const spec: QuestionSpec = { entry: '静かだ', transformation: negativeTransformation(), id: 'x' }
    const data = buildQuestionData(spec, words, conjugations, DEFAULT_OPTIONS, () => 0)
    expect(data.explanation.dictionaryHtml).toBe('静か')
  })

  describe('answerReadingHtml', () => {
    it('annotates each kanji answer with its hiragana reading, independent of the kanji-only display mode', () => {
      const spec: QuestionSpec = { entry: 'なる', transformation: negativeTransformation(), id: 'x' }
      const options = { ...DEFAULT_OPTIONS, displayMode: 'kanji' as const }
      const data = buildQuestionData(spec, words, conjugations, options, () => 0, readingConjugations)

      // displayMode is 'kanji', so answerPlain carries no reading at all...
      expect(data.answerPlain).toEqual(data.answerKanji)
      // ...but answerReadingHtml still annotates every entry with its reading.
      expect(data.answerReadingHtml).toHaveLength(data.answerKanji.length)
      data.answerReadingHtml.forEach((reading, i) => {
        expect(reading).toBe(wordWithParenReading(data.answerKanji[i], data.answerKana[i]))
        if (data.answerKanji[i] !== data.answerKana[i]) expect(reading).toContain('(')
      })
    })

    it('stays plain (no parens) when the kanji and kana forms are identical, e.g. already-kana words', () => {
      const kanaOnlyConjugations: Record<string, WordConjugations> = {
        ...conjugations,
        __kana_only_test_word__: { dictionary: { forms: ['する'] }, negative: { forms: ['しない'] } },
      }
      const kanaOnlyWords: WordsMap = {
        ...words,
        __kana_only_test_word__: { ...words['なる'], dictionary: 'する', group: 'suru' },
      }
      const spec: QuestionSpec = { entry: '__kana_only_test_word__', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, kanaOnlyWords, kanaOnlyConjugations, DEFAULT_OPTIONS, () => 0)

      expect(data.answerReadingHtml).toEqual(['しない'])
    })

    it('keeps annotating the kanji reading even in kana display mode, where answerPlain drops the kanji entirely', () => {
      const options = { ...DEFAULT_OPTIONS, displayMode: 'kana' as const }
      const spec: QuestionSpec = { entry: '守る', transformation: negativeTransformation(), id: 'x' }
      const data = buildQuestionData(spec, words, conjugations, options, () => 0, readingConjugations)

      expect(data.answerPlain).toEqual(data.answerKana) // the accepted-answer form has no kanji at all...
      expect(data.answerReadingHtml).toEqual(data.answerKanji.map((k, i) => wordWithParenReading(k, data.answerKana[i]))) // ...but the reveal still shows both
    })
  })
})
