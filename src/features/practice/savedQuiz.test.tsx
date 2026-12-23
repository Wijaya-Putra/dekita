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
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Your answer' })).toBeInTheDocument(), { timeout: 15_000 })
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
    await screen.findByText(/has no Word/, undefined, { timeout: 15_000 })
    press('Continue your quiz')
    expect(heading()).toHaveTextContent('Change to the negative.')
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
