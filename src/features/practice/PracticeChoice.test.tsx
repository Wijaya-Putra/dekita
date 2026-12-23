import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { calculateTransformations, calculateAllConjugations, DEFAULT_OPTIONS, fillInBlankTransformation, meaningTransformation, startSession, type QuestionSpec, type QuizOptions, type Rules, type WordsMap } from '@/engine'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { OptionsScreen } from './OptionsScreen'
import { QuizScreen } from './QuizScreen'
import { ScoreScreen } from './ScoreScreen'
import { useQuizEngine } from './useQuizEngine'

const screens = { quiz: QuizScreen, score: ScoreScreen, options: OptionsScreen }

/** The Practice page without the Next.js router. */
function Practice() {
  const engine = useQuizEngine('')
  const Screen = screens[engine.screen]
  return <Screen {...engine} />
}

/** Opens the Practice page on a saved quiz with these questions, in Choice style. */
function openQuiz(specs: QuestionSpec[], options: Partial<QuizOptions> = {}, flags: Record<string, boolean> = {}) {
  localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, answerStyle: 'choice', ...options, flags: { ...DEFAULT_OPTIONS.flags, ...flags } }))
  localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession(specs)))
  render(<Practice />)
}

const choiceButtons = () => within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button')
// A choice button starts with its key number 1–4.
const choiceTexts = () => choiceButtons().map((b) => b.textContent!.slice(1))
const pick = (text: string) => fireEvent.click(choiceButtons()[choiceTexts().indexOf(text)])

const conjugations = calculateAllConjugations(wordsData as unknown as WordsMap, rulesData as unknown as Rules)
const transformation = (from: string, to: string, trick = false) =>
  calculateTransformations(conjugations).find((t) => t.from === from && t.to === to && t.tags.includes('trick') === trick)!
const formQuestion = (word: string, from: string, to: string): QuestionSpec => ({ entry: word, transformation: transformation(from, to), id: `${word}::${from}::${to}` })

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('Conjugation settings in Choice style (issue #117)', () => {
  it('Fill-in-the-Blank shows the real sentence with the blank and 4 Form choices; the right Form fills the blank', () => {
    const sentence = { jp: '昨日は何も食べなかった。', en: 'I ate nothing yesterday.', form: 'past negative', blank: '食べなかった' }
    openQuiz([{ entry: '食べる', transformation: fillInBlankTransformation('past negative'), id: '食べる::fill::past negative', sentence }], { displayMode: 'kanji' })

    expect(screen.getByTestId('example-sentence')).toHaveTextContent('昨日は何も')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(choiceButtons()).toHaveLength(4)
    pick('食べなかった')
    expect(screen.getByRole('status')).toHaveTextContent(/^Correct/)
    expect(screen.getByTestId('example-sentence')).toHaveTextContent('昨日は何も食べなかった。')
  })

  it.each([
    ['kanji', '食べない', '食べなかった'],
    ['kana', 'たべない', 'たべなかった'],
    ['kanji-paren', '食(た)べない', '食(た)べなかった'],
  ] as const)('the choices follow "Show Words as" %s, like the given Word', (displayMode, given, answer) => {
    openQuiz([formQuestion('食べる', 'negative', 'past negative')], { displayMode })
    expect(screen.getByRole('main')).toHaveTextContent(`Keep it negative.${given}to eat`)
    expect(choiceTexts()).toContain(answer)
    pick(answer)
    expect(screen.getByRole('status')).toHaveTextContent(/^Correct/)
  })

  it('a trick question lets the asked Form match the given Form: the given Word is the Accepted Answer', () => {
    openQuiz([{ entry: '食べる', transformation: transformation('negative', 'negative', true), id: '食べる::negative::negative' }], { displayMode: 'kanji' })
    expect(screen.getByText('食べない', { ignore: 'button *' })).toBeInTheDocument()
    pick('食べない')
    expect(screen.getByRole('status')).toHaveTextContent(/^Correct/)
    expect(screen.getByText(/This was a trick question/)).toBeInTheDocument()
  })

  it('"Automatically go to the next question on success" moves on after a right pick, and stays after a wrong pick', () => {
    openQuiz([formQuestion('食べる', 'negative', 'past negative'), formQuestion('飲む', 'dictionary', 'past')], { displayMode: 'kanji' }, { go_to_next_question: true })
    pick('食べなかった')
    expect(screen.getAllByRole('status').at(-1)).toBeEmptyDOMElement()
    expect(screen.getByText('飲む', { ignore: 'button *' })).toBeInTheDocument()
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()

    pick(choiceTexts().find((text) => text !== '飲んだ')!)
    expect(screen.getAllByRole('status').at(-1)).not.toHaveTextContent(/^Correct/)
  })

  it('the score screen lists the answers of a Choice session', () => {
    openQuiz([formQuestion('食べる', 'negative', 'past negative'), formQuestion('飲む', 'dictionary', 'past')], { displayMode: 'kanji' })
    pick('食べなかった')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    const wrong = choiceTexts().find((text) => text !== '飲んだ')!
    pick(wrong)
    fireEvent.click(screen.getByRole('button', { name: 'End session' }))

    const completed = screen.getByRole('heading', { name: /^Completed/ }).closest('section')!
    expect(completed).toHaveTextContent('食べなかった')
    const missed = screen.getByRole('heading', { name: /^Not completed/ }).closest('section')!
    expect(missed).toHaveTextContent(wrong)
    expect(missed).toHaveTextContent('飲んだ')
  })
})

describe('a Choice session with the keyboard (issue #193)', () => {
  it('a number key answers, Enter goes on, and the next question has the focus', () => {
    openQuiz([formQuestion('食べる', 'negative', 'past negative'), formQuestion('飲む', 'dictionary', 'past')], { displayMode: 'kanji' })
    fireEvent.keyDown(document.activeElement!, { key: String(choiceTexts().indexOf('食べなかった') + 1) })
    expect(screen.getByRole('status')).toHaveTextContent(/^Correct$/)
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
    // Enter on the focused Next button is a click in a browser.
    fireEvent.click(document.activeElement!)
    expect(screen.getByRole('heading', { level: 1, name: 'Change to the past.' })).toHaveFocus()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    const wrong = choiceTexts().findIndex((text) => text !== '飲んだ')
    fireEvent.keyDown(document.activeElement!, { key: String(wrong + 1) })
    expect(choiceButtons()[wrong]).toHaveTextContent(/Your answer$/)
    expect(screen.getByRole('status')).toHaveTextContent('Accepted Answer: 飲んだ')
    // Also with the focus on nothing, Enter goes on.
    ;(document.activeElement as HTMLElement).blur()
    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('a choice that is two Forms names both', () => {
    openQuiz([formQuestion('食べる', 'dictionary', 'potential')], { displayMode: 'kanji' })
    pick('食べられる')
    expect(choiceTexts()).toContain('食べられるpotential or passiveYour answer, correct')
  })
})

describe('the Meaning Quiz (issue #118)', () => {
  const meaningQuestion = (word: string, form: string): QuestionSpec => ({ entry: word, transformation: meaningTransformation(form), id: `${word}::meaning::${form}` })

  it('is Choice only: there is no Typed style but a note, and the Conjugation-only options are hidden', () => {
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, answerStyle: 'typed' }))
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'Meaning Quiz' }))
    expect(screen.queryByRole('radio', { name: 'Typed' })).not.toBeInTheDocument()
    expect(screen.getByText('This mode always gives you 4 choices.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Question Focus')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Display' }))
    expect(screen.queryByText('Word display')).not.toBeInTheDocument()
    expect(screen.queryByRole('switch', { name: /Trick questions/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('switch', { name: /Fill-in-the-Blank/ })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(choiceButtons()).toHaveLength(4)
  })

  it('the Forms filters change which questions are asked', () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'Meaning Quiz' }))
    const size = () => Number(screen.getByText('To draw from').nextElementSibling!.textContent!.replace(',', ''))
    const before = size()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Progressive 食べている' }))
    expect(size()).toBeGreaterThan(before)
  })

  it('shows the Form with its reading and 4 English choices; the right meaning is Correct, and every choice shows its Japanese Form', () => {
    openQuiz([meaningQuestion('飲む', 'past negative')], {}, { meaning_quiz: true })
    expect(screen.getByRole('heading', { level: 1, name: 'What does this mean?' })).toBeInTheDocument()
    expect(screen.getByText('飲まなかった')).toBeInTheDocument()
    expect(screen.getByText('のまなかった')).toBeInTheDocument()
    expect(choiceTexts()).toContain('did not drink')
    expect(choiceTexts()).toHaveLength(4)

    pick('did not drink')
    expect(screen.getByRole('status')).toHaveTextContent(/^Correct/)
    expect(choiceTexts().find((text) => text.startsWith('did not drink'))).toBe('did not drink飲(の)まなかったYour answer, correct')
    const others = choiceTexts().filter((text) => !text.startsWith('did not drink'))
    // Two other Forms of 飲む, and one other Word in the same Form.
    expect(others.filter((text) => /飲\(の\)/.test(text))).toHaveLength(2)
    expect(others.filter((text) => /なかった, another Word$/.test(text))).toHaveLength(1)
  })

  it('a wrong English choice is marked, and the score screen lists the English answers', () => {
    openQuiz([meaningQuestion('飲む', 'past negative')], {}, { meaning_quiz: true })
    const wrong = choiceTexts().find((t) => t !== 'did not drink')!
    pick(wrong)
    expect(screen.getByRole('status')).not.toHaveTextContent(/^Correct/)
    expect(screen.getByRole('button', { name: /did not drink/ })).toHaveTextContent('Accepted Answer')
    fireEvent.click(screen.getByRole('button', { name: 'End session' }))
    const missed = screen.getByRole('heading', { name: /^Not completed/ }).closest('section')!
    expect(missed).toHaveTextContent(wrong)
    expect(missed).toHaveTextContent('did not drink')
    expect(missed).toHaveTextContent('飲まなかった')
  })
})
