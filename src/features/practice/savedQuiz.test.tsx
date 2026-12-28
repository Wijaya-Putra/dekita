import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS, startSession, type QuestionSpec, type QuizOptions } from '@/engine'
import { modeFlags, type Mode } from './modes'
import { PracticeScreen } from './PracticeApp'
import savedSessions from './savedSessions.json'
import { useQuizEngine } from './useQuizEngine'

/** The Practice page without the Next.js router. */
function Practice({ search }: { search: string }) {
  return <PracticeScreen {...useQuizEngine(search)} />
}
/** Opens /practice again in the same tab: Back, a reload, or a click on the Practice tab or a link. */
function open(search = '') {
  cleanup()
  window.history.replaceState(null, '', `/practice${search}`)
  render(<Practice search={search} />)
}
const newTab = () => sessionStorage.clear()

const save = (session: object, options: Partial<QuizOptions> = {}, mode: Mode = 'conjugation') => {
  localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, ...options, flags: { ...DEFAULT_OPTIONS.flags, ...options.flags, ...modeFlags(mode) } }))
  localStorage.setItem('conjugationDrillSession', JSON.stringify(session))
}
const change = (entry: string, from: string, to: string, phrase: string): QuestionSpec => ({ entry, id: `${entry}::${from}::${to}`, transformation: { from, to, phrase, type: phrase, from_tags: [], to_tags: [], tags: [] } })
const TWO = startSession([change('食べる', 'dictionary', 'negative', 'negative'), change('飲む', 'dictionary', 'past', 'past')])

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const heading = () => screen.getByRole('heading', { level: 1 })
function answer(text: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: text } })
  press('Check')
}
const onSetup = () => expect(heading()).toHaveTextContent(/^Practice$/)

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

describe('the score comes back in the same tab (issue #195)', () => {
  /** 食べない right, 飲んだ wrong, then End session. */
  function toScore() {
    save(TWO)
    open()
    answer('食べない')
    press('Next')
    answer('飲みた')
    press('End session')
  }

  it('after a study link and Back, and "Practise this one again" still works', () => {
    toScore()
    open()
    expect(heading()).toHaveTextContent('Session ended early')
    expect(within(screen.getByRole('table', { name: 'To review' })).getByRole('rowheader')).toHaveTextContent('to the past')
    expect(within(screen.getByRole('table', { name: 'Completed' })).getByRole('rowheader')).toHaveTextContent('to the negative')
    open()
    press('Practise this one again')
    expect(heading()).toHaveTextContent('Change to the past.')
    // The new quiz ends the score: it is the unfinished quiz now.
    open()
    expect(heading()).toHaveTextContent('Change to the past.')
  })

  it('after the last right answer, when the learner opens "See this Form" before Next', () => {
    save(startSession(TWO.queue.slice(0, 1)))
    open()
    answer('食べない')
    open()
    expect(heading()).toHaveTextContent('Perfect run')
    expect(screen.queryByRole('button', { name: /^Practise/ })).not.toBeInTheDocument()
  })

  it('a new tab opens the setup, and "New session" ends the score', () => {
    toScore()
    const score = sessionStorage.length
    expect(score).toBe(1)
    newTab()
    open()
    onSetup()

    toScore()
    press('New session')
    onSetup()
    open()
    onSetup()
  })

  it.each(['?mode=meaning', '?mode=scenes'])('a link with a mode (%s) wins over the score and ends it', (search) => {
    toScore()
    open(search)
    onSetup()
    expect(window.location.search).toBe('')
    open()
    onSetup()
  })

  it('"Practise this Word" wins over the score', () => {
    toScore()
    open(`?word=${encodeURIComponent('書く')}`)
    expect(screen.getByText('0 of 10 done')).toBeInTheDocument()
  })

  it('a score with a Word that is not curated can practise it again', async () => {
    open(`?word=${encodeURIComponent('明白だ')}`)
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Your answer' })).toBeInTheDocument(), { timeout: 60_000 })
    const question = heading().textContent
    answer('まちがい')
    // The unfinished quiz comes back too, though its Word is in no file that is loaded.
    open()
    expect(screen.getByText('0 of 10 done')).toBeInTheDocument()
    press('End session')
    open()
    press('Practise this one again')
    expect(heading()).toHaveTextContent(question!)
  })

  it('does not touch a quiz that another tab left unfinished, and offers it after "New session"', () => {
    toScore()
    save({ ...TWO, masteredCount: 0 })
    open()
    expect(heading()).toHaveTextContent('Session ended early')
    press('New session')
    press('Continue your quiz')
    expect(heading()).toHaveTextContent('Change to the negative.')
  })
})

describe('a mode link while a quiz is unfinished (issue #190)', () => {
  const continueButton = () => screen.queryByRole('button', { name: 'Continue your quiz' })

  it.each(['conjugation', 'meaning', 'particles', 'jlpt'] as const)('?mode=%s opens the setup in that mode, and "Continue your quiz" opens the same question', (mode) => {
    save(TWO, { displayMode: 'kana', answerStyle: 'choice' })
    open()
    fireEvent.click(within(screen.getByRole('group', { name: 'Choices' })).getByRole('button', { name: /たべない/ }))
    press('Next')

    open(`?mode=${mode}`)
    onSetup()
    expect(within(screen.getByRole('group', { name: 'Mode' })).getByRole('button', { pressed: true })).toHaveAttribute('aria-describedby', `mode-${mode}`)
    expect(continueButton()).toHaveAccessibleDescription('Conjugation, 1 of 2 done')

    press('Continue your quiz')
    expect(heading()).toHaveTextContent('Change to the past.')
    expect(heading()).toHaveFocus()
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()
    // Its own settings: 4 choices, in hiragana.
    expect(within(screen.getByRole('group', { name: 'Choices' })).getByRole('button', { name: /のんだ/ })).toBeInTheDocument()
  })

  it('options that the learner changes in the setup stay out of the quiz, also after a reload', () => {
    save(TWO, { displayMode: 'kana', answerStyle: 'choice' })
    open('?mode=conjugation')
    fireEvent.click(screen.getByRole('radio', { name: 'Typed' }))
    press('Clear all Forms')
    press('Meaning Quiz')
    // A reload of /practice opens the quiz directly.
    open()
    expect(heading()).toHaveTextContent('Change to the negative.')
    expect(within(screen.getByRole('group', { name: 'Choices' })).getByRole('button', { name: /たべない/ })).toBeInTheDocument()
  })

  it.each(['conjugation', 'meaning', 'particles', 'jlpt'] as const)('continues an old saved %s quiz in its own mode', (mode) => {
    save(savedSessions[mode].main, {}, mode)
    open(`?mode=${mode === 'jlpt' ? 'meaning' : 'jlpt'}`)
    const label = { conjugation: 'Conjugation', meaning: 'Meaning Quiz', particles: 'Particles', jlpt: 'JLPT Drill' }[mode]
    expect(continueButton()).toHaveAccessibleDescription(new RegExp(`^${label}, 1 of \\d done$`))
    press('Continue your quiz')
    expect(screen.getByText(/^1 of \d done$/)).toBeInTheDocument()
    expect(document.body).not.toHaveFocus()
    press('End session')
    press('New session')
    expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true')
    expect(continueButton()).not.toBeInTheDocument()
  })

  it('a new quiz replaces it', () => {
    save(TWO)
    open('?mode=conjugation')
    press('Start')
    expect(screen.getByText('0 of 10 done')).toBeInTheDocument()
    open('?mode=conjugation')
    expect(continueButton()).toHaveAccessibleDescription('Conjugation, 0 of 10 done')
  })

  it('a change in the setup leaves the quiz of another tab as it is', () => {
    save(TWO)
    open('?mode=conjugation')
    // The other tab goes on with the quiz, or starts one.
    const further = JSON.stringify({ ...TWO, queue: TWO.queue.slice(1), masteredCount: 1 })
    localStorage.setItem('conjugationDrillSession', further)
    press('Clear all Forms')
    press('Meaning Quiz')
    expect(localStorage.getItem('conjugationDrillSession')).toBe(further)
  })

  it('there is no button without an unfinished quiz, and "End session" removes it', () => {
    open('?mode=conjugation')
    expect(continueButton()).not.toBeInTheDocument()
    save(TWO)
    open()
    press('End session')
    open('?mode=conjugation')
    expect(continueButton()).not.toBeInTheDocument()
  })

  it('"Practise this Word" offers it too when it cannot start', async () => {
    save(TWO)
    open('?word=__no_such_word__')
    await screen.findByText(/has no Word/, undefined, { timeout: 60_000 })
    press('Continue your quiz')
    expect(heading()).toHaveTextContent('Change to the negative.')
  })
})

describe('"Practise this Word" with an unfinished quiz (issue #205)', () => {
  const wordLink = (word: string) => `?word=${encodeURIComponent(word)}`
  const continueButton = () => screen.queryByRole('button', { name: 'Continue your quiz' })
  const drillButton = (name = '食べる') => screen.queryByRole('button', { name: `Practise ${name}` })
  const savedWords = () => [...new Set((JSON.parse(localStorage.getItem('conjugationDrillSession')!).queue as QuestionSpec[]).map(({ entry }) => entry))]

  it('asks first: the setup names both quizzes, and nothing changes until the learner picks one', () => {
    save({ ...TWO, queue: TWO.queue.slice(1), masteredCount: 1 })
    const saved = savedWords()
    // A reload, or Forward from the Word page, asks again.
    for (let i = 0; i < 2; i++) {
      open(wordLink('食べる'))
      onSetup()
      expect(screen.getByRole('heading', { level: 2, name: 'You have an unfinished quiz' })).toHaveFocus()
      expect(continueButton()).toHaveAccessibleDescription('Conjugation, 1 of 2 done')
      expect(drillButton()).toHaveAccessibleDescription('A new quiz with only this Word. It replaces your unfinished quiz.')
      expect(window.location.search).toBe(wordLink('食べる'))
      expect(savedWords()).toEqual(saved)
    }
    press('Clear all Forms')
    press('Particles')
    expect(drillButton()).toBeInTheDocument()
    expect(savedWords()).toEqual(saved)
  })

  it('"Practise 食べる" starts the drill, which is the unfinished quiz from then on', () => {
    save(TWO)
    open(wordLink('食べる'))
    press('Practise 食べる')
    expect(screen.getByText('0 of 10 done')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your answer' })).toHaveFocus()
    expect(savedWords()).toEqual(['食べる'])
    expect(window.location.search).toBe('')
  })

  it('"Continue your quiz" opens the old question, and a reload does not ask again', () => {
    save(TWO)
    open(wordLink('来る'))
    press('Continue your quiz')
    expect(heading()).toHaveTextContent('Change to the negative.')
    expect(window.location.search).toBe('')
    expect(savedWords()).toEqual(['食べる', '飲む'])
    press('End session')
    press('New session')
    expect(continueButton()).not.toBeInTheDocument()
    expect(drillButton('来る')).not.toBeInTheDocument()
  })

  it('Start in the setup also answers the question', () => {
    save(TWO)
    open(wordLink('来る'))
    press('Start')
    expect(screen.getByText('0 of 10 done')).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })

  it('loads a rare Word first, and the unfinished quiz can go on in the meantime', async () => {
    save(TWO)
    open(wordLink('あどけない'))
    expect(screen.getByText('Loading the Word…')).toBeInTheDocument()
    expect(continueButton()).toBeInTheDocument()
    await waitFor(() => expect(drillButton('あどけない')).toBeInTheDocument(), { timeout: 60_000 })
    onSetup()
    expect(savedWords()).toEqual(['食べる', '飲む'])
    press('Practise あどけない')
    expect(savedWords()).toEqual(['あどけない'])
  })

  it.each([
    ['__no_such_word__', /has no Word/],
    ['禁ず', /No questions for/],
  ])('offers only the unfinished quiz for %s, which has no drill', async (word, message) => {
    save(TWO)
    open(wordLink(word))
    expect(await screen.findByRole('alert', undefined, { timeout: 60_000 })).toHaveTextContent(message)
    expect(continueButton()).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Practise / })).not.toBeInTheDocument()
    expect(window.location.search).toBe('')
  })

  it.each([
    ['meaning', 'Meaning Quiz'],
    ['particles', 'Particles'],
    ['jlpt', 'JLPT Drill'],
  ] as const)('names an unfinished %s quiz by its own mode, and then the drill by Conjugation', (mode, label) => {
    save(savedSessions[mode].main, {}, mode)
    open(wordLink('食べる'))
    expect(continueButton()).toHaveAccessibleDescription(new RegExp(`^${label}, 1 of \\d done$`))
    press('Practise 食べる')
    open('?mode=conjugation')
    expect(continueButton()).toHaveAccessibleDescription('Conjugation, 0 of 10 done')
  })
})

describe('the focus after "New session" (issue #195)', () => {
  it('goes to the heading of the setup, but not when the page opens', () => {
    save(TWO)
    open('?mode=conjugation')
    expect(document.body).toHaveFocus()
    press('Continue your quiz')
    press('End session')
    press('New session')
    onSetup()
    expect(heading()).toHaveFocus()
  })
})
