import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { calculateAllConjugations, calculateTransformations, DEFAULT_OPTIONS, fillInBlankTransformation, meaningTransformation, startSession, type QuestionSpec, type Rules, type Transformation, type WordsMap } from '@/engine'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { PracticeScreen } from './PracticeApp'
import { useQuizEngine } from './useQuizEngine'

/** The Practice page without the Next.js router. */
function Practice() {
  return <PracticeScreen {...useQuizEngine('')} />
}

const conjugations = calculateAllConjugations(wordsData as unknown as WordsMap, rulesData as unknown as Rules)
const toPastNegative = calculateTransformations(conjugations).find((t) => t.from === 'negative' && t.to === 'past negative')!
const noForm = (type: string): Transformation => ({ from: type, to: type, phrase: type, type, from_tags: [], to_tags: [], tags: [] })

/** One Choice question of each quiz type: the flag of the mode, the question and its Accepted Answer. */
const QUESTIONS: Array<[mode: string, flag: string, spec: Omit<QuestionSpec, 'id'>, answer: string]> = [
  ['Conjugation', 'plain', { entry: '食べる', transformation: toPastNegative }, '食べなかった'],
  [
    'Fill-in-the-Blank',
    'fill_in_blank',
    { entry: '食べる', transformation: fillInBlankTransformation('past negative'), sentence: { jp: '昨日は何も食べなかった。', en: 'I ate nothing yesterday.', form: 'past negative', blank: '食べなかった' } },
    '食べなかった',
  ],
  ['Meaning Quiz', 'meaning_quiz', { entry: '飲む', transformation: meaningTransformation('past negative') }, 'did not drink'],
  [
    'Particles',
    'particle_quiz',
    { entry: 'wa', transformation: noForm('particle'), particle: { id: 1, ja: '僕は左利きです。', en: "I'm left-handed.", kana: 'ぼくはひだりききです。', blank: [1, 2], kanaBlank: [2, 3], particle: 'は' } },
    'は',
  ],
  [
    'JLPT Drill',
    'jlpt_drill',
    {
      entry: 'kanji-reading',
      transformation: noForm('jlpt'),
      jlpt: { id: 'q', level: 'N5', type: 'kanji-reading', instruction: '', stem: [{ text: '勉強した', target: true }], choices: ['べんきょした', 'べんきょうした', 'へんきょした', 'へんきょうした'], answer: 1, explanation: '', source: 'generated', tatoeba: 1 },
    },
    'べんきょうした',
  ],
]

/** Opens the Practice page on a saved quiz with this question, in Choice style. */
function openQuiz(flag: string, spec: Omit<QuestionSpec, 'id'>) {
  localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, displayMode: 'kanji', answerStyle: 'choice', flags: { ...DEFAULT_OPTIONS.flags, [flag]: true } }))
  localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession([{ ...spec, id: 'q' }])))
  render(<Practice />)
}
const group = () => screen.getByRole('group', { name: 'Choices' })
const rows = () => within(group()).getAllByRole('button')

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('the choices of every quiz type look like the JLPT Drill (issue #180)', () => {
  it.each(QUESTIONS)('%s: 4 numbered choices, one per row on every screen width', (_mode, flag, spec) => {
    openQuiz(flag, spec)
    expect(rows().map((row) => row.textContent![0])).toEqual(['1', '2', '3', '4'])
    expect(group().className.split(' ').filter((name) => name.includes('grid-cols'))).toEqual(['grid-cols-1'])
  })

  it.each(QUESTIONS)('%s: a number key picks a choice, and the rows name a wrong pick and the Accepted Answer', (_mode, flag, spec, answer) => {
    openQuiz(flag, spec)
    const texts = rows().map((row) => row.textContent!.slice(1))
    const wrong = texts.findIndex((text) => text !== answer)
    fireEvent.keyDown(window, { key: String(wrong + 1) })
    expect(rows()[wrong]).toHaveTextContent('Your answer')
    expect(rows()[texts.indexOf(answer)]).toHaveTextContent('Accepted Answer')
  })
})
