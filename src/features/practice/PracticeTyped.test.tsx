import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS, fillInBlankTransformation, startSession, type QuestionSpec, type QuizOptions } from '@/engine'
import { PracticeScreen } from './PracticeApp'
import { useQuizEngine } from './useQuizEngine'

/** The Practice page without the Next.js router. */
function Practice() {
  return <PracticeScreen {...useQuizEngine('')} />
}

const spec = (entry: string, from: string, to: string, phrase: string): QuestionSpec => ({
  entry,
  id: `${entry}::${from}::${to}`,
  transformation: { from, to, phrase, type: phrase, from_tags: [], to_tags: [], tags: [] },
})
const PAST_NEGATIVE = spec('食べる', 'negative', 'past negative', 'past')
const PRESENT = spec('取り扱う', 'past', 'dictionary', 'present')

/** Opens the Practice page on a saved Typed quiz with these questions. */
function openQuiz(specs: QuestionSpec[], options: Partial<QuizOptions> = {}, flags: Record<string, boolean> = {}) {
  localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, ...options, flags: { ...DEFAULT_OPTIONS.flags, ...flags } }))
  localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession(specs)))
  render(<Practice />)
}

const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Your answer' })
const ask = () => screen.getByRole('heading', { level: 1 })
const result = () => screen.getAllByRole('status').at(-1)!

/** Types as a keyboard does, one letter at a time, so that romaji turns into kana. */
function type(text: string) {
  for (const letter of text) {
    input().value += letter
    input().setSelectionRange(input().value.length, input().value.length)
    fireEvent.input(input())
  }
}

/** Enter in the element with the focus. As in a browser, it submits the form unless the page handled the key. */
function pressEnter() {
  const target = document.activeElement!
  const form = target.closest('form')
  if (fireEvent.keyDown(target, { key: 'Enter' }) && form) fireEvent.submit(form)
}

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('Typed questions (issue #192)', () => {
  it('goes from question to question with romaji and Enter: Enter for Next does not answer the next question, and the text field keeps the focus', () => {
    openQuiz([PAST_NEGATIVE, PRESENT])
    const field = input()
    expect(ask()).toHaveTextContent('Change to the past. Keep it negative.')
    expect(field).toHaveFocus()

    type('tabemasita')
    expect(field).toHaveValue('たべました')
    pressEnter()
    expect(screen.getByText(/^Your answer:/)).toHaveTextContent('Your answer: たべました')
    expect(screen.getByText(/^Your answer:/).querySelector('mark')).toHaveTextContent('まし')
    expect(result()).toHaveTextContent('Accepted Answer: 食(た)べなかった')
    expect(field).toHaveFocus()

    pressEnter()
    expect(ask()).toHaveTextContent('Change to the present.')
    expect(result()).toBeEmptyDOMElement()
    // The same field, so that a phone keeps its keyboard open.
    expect(input()).toBe(field)
    expect(field).toHaveFocus()
    expect(field).toHaveValue('')
    expect(screen.getByText('0 of 2 done')).toBeInTheDocument()

    type('toriatukau')
    pressEnter()
    expect(result()).toHaveTextContent(/^Correct$/)
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()

    // The wrong question comes back.
    pressEnter()
    expect(ask()).toHaveTextContent('Change to the past. Keep it negative.')
    type('食べなかった')
    pressEnter()
    pressEnter()
    expect(screen.getByRole('heading', { name: /^Completed/ })).toBeInTheDocument()
  })

  it.each([
    ['kanji', '取り扱った', 0],
    ['kana', 'とりあつかった', 0],
    ['kanji-paren', '取(と)り扱(あつか)った', 2],
  ] as const)('shows the Word as the display setting "%s" says', (displayMode, given, rubies) => {
    openQuiz([PRESENT], { displayMode })
    expect(screen.getByRole('main')).toHaveTextContent(`Change to the present.${given}`)
    expect(screen.getByRole('main').querySelectorAll('ruby')).toHaveLength(rubies)
  })

  it('a Fill-in-the-Blank Question shows the sentence with its blank, and fills it after the answer', () => {
    const sentence = { jp: '昨日は何も食べなかった。', en: 'I ate nothing yesterday.', form: 'past negative', blank: '食べなかった' }
    openQuiz([{ entry: '食べる', transformation: fillInBlankTransformation('past negative'), id: '食べる::fill::past negative', sentence }])
    expect(ask()).toHaveTextContent('Fill in the blank. Use the plain past negative.')
    expect(screen.getByRole('img', { name: 'blank' })).toHaveTextContent(/^$/)
    type('たべない')
    pressEnter()
    expect(screen.getByTestId('example-sentence')).toHaveTextContent('昨日は何も食べなかった。')
    expect(screen.queryByRole('img', { name: 'blank' })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Why' })).toHaveTextContent('Dictionary form, ichidan verb')
  })

  it('with automatic next, a right answer brings the next question at once and still tells a screen reader the result', () => {
    openQuiz([PAST_NEGATIVE, PRESENT], {}, { go_to_next_question: true })
    const lastAnswer = screen.getByRole('status', { name: 'Last answer' })
    expect(lastAnswer).toBeEmptyDOMElement()
    type('たべなかった')
    pressEnter()
    expect(ask()).toHaveTextContent('Change to the present.')
    expect(lastAnswer).toHaveTextContent('Correct. 1 of 2 done.')
    expect(input()).toHaveFocus()

    // A wrong answer stays, and only the result bar tells it.
    type('とりあつかわない')
    pressEnter()
    expect(result()).toHaveTextContent('Accepted Answer: 取(と)り扱(あつか)う')
    expect(lastAnswer).toBeEmptyDOMElement()
  })

  it('loads an unfinished quiz that the site saved before the new wording, and scores it', () => {
    localStorage.setItem('conjugationDrillOptions', '{"flags":{"plain":true,"negative":true,"past":true,"godan":true,"ichidan":true,"n5":true},"questionFocus":"none","numQuestions":"10","displayMode":"kanji-paren","answerStyle":"typed"}')
    localStorage.setItem(
      'conjugationDrillSession',
      '{"queue":[{"entry":"取り扱う","transformation":{"from":"past","to":"dictionary","phrase":"present","type":"past","from_tags":["plain","past"],"to_tags":["plain"],"tags":["plain","past"]},"id":"取り扱う::past::dictionary"}],"masteredCount":1,"totalQuestions":2,"log":[{"id":"食べる::negative::past negative","question":"convert the following to the past tense, keeping it negative","givenWordHtml":"食(た)べない","response":"たべなかった","answer":["食べなかった"],"correct":true}]}',
    )
    render(<Practice />)
    expect(ask()).toHaveTextContent('Change to the present.')
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()
    type('とりあつかう')
    pressEnter()
    pressEnter()
    expect(screen.getByRole('heading', { name: /^Completed/ })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('convert the following to the past tense, keeping it negative')
  })
})
