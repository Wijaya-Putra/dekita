import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { DEFAULT_OPTIONS, FORM_OPTION_KEYS, GROUP_OPTION_KEYS, LEVEL_OPTION_KEYS, type QuizOptions } from '@/engine'
import { OptionsScreen } from './OptionsScreen'

type Engine = ReturnType<typeof useQuizEngine>

afterEach(() => {
  cleanup()
})

function makeEngine(overrides: Partial<Engine> = {}): Engine {
  return {
    options: DEFAULT_OPTIONS,
    mode: 'conjugation',
    poolSize: 100,
    startError: null,
    setFlag: vi.fn(),
    setFlags: vi.fn(),
    setMode: vi.fn(),
    setQuestionFocus: vi.fn(),
    setNumQuestions: vi.fn(),
    setDisplayMode: vi.fn(),
    setAnswerStyle: vi.fn(),
    resetToDefaults: vi.fn(),
    startQuiz: vi.fn(),
    ...overrides,
  } as unknown as Engine
}

function renderScreen(overrides: Partial<Engine> = {}) {
  const engine = makeEngine(overrides)
  render(<OptionsScreen {...engine} />)
  return engine
}

const withFlags = (flags: Record<string, boolean>): QuizOptions => ({ ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, ...flags } })
const allOff = (keys: readonly string[]) => Object.fromEntries(keys.map((key) => [key, false]))

function openSection(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

const session = () => within(screen.getByRole('region', { name: 'Your session' }))
/** The rows of "Your session", such as { Mode: 'Conjugation' }. */
const summary = () => Object.fromEntries(session().getAllByRole('term').map((dt) => [dt.textContent, dt.nextElementSibling!.textContent]))

describe('OptionsScreen', () => {
  it('starts with the mode and the options, with no Preset step (issue #114)', () => {
    renderScreen()
    expect(screen.getByRole('group', { name: 'Mode' })).toBeInTheDocument()
    expect(screen.getByLabelText('Questions')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Forms' })).toBeInTheDocument()
    for (const name of ['Word filters', 'Display']) expect(screen.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('radiogroup', { name: 'Preset' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Customise' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Preset name')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save Preset' })).not.toBeInTheDocument()
  })

  it('"Your session" shows the mode, the questions, the Answer Style, the Forms and how many questions there are to draw from (issues #114, #190)', () => {
    const engine = renderScreen({ poolSize: 18672 })
    expect(summary()).toEqual({ Mode: 'Conjugation', Questions: '10', 'Answer Style': 'Typed', Forms: '3', 'To draw from': '18,672' })
    fireEvent.click(session().getByRole('button', { name: 'Start' }))
    expect(engine.startQuiz).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['25', 100, '25'],
    ['25', 7, '7'],
    ['', 100, '1'],
  ])('"Your session" shows the real length of a session: %s asked, %i to draw from (issue #190)', (numQuestions, poolSize, shown) => {
    renderScreen({ poolSize, options: { ...DEFAULT_OPTIONS, numQuestions } })
    expect(summary().Questions).toBe(shown)
  })

  it('shows "Loading…" and no count while the questions load (issue #190)', () => {
    renderScreen({ poolSize: 0, loading: true })
    expect(summary()).toMatchObject({ Questions: '10', 'To draw from': 'Loading…' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the start error beside Start (issues #73, #115)', () => {
    renderScreen({ startError: 'The Dictionary has no Word "xyz".' })
    expect(session().getByRole('alert')).toHaveTextContent('has no Word')
    expect(within(screen.getByRole('group', { name: 'Mode' })).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('has no Scenes or Review mode (issue #115)', () => {
    renderScreen()
    expect(screen.queryByRole('button', { name: 'Scenes' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Review/ })).not.toBeInTheDocument()
  })

  it('changing the number of questions calls setNumQuestions', () => {
    const engine = renderScreen()
    fireEvent.change(screen.getByLabelText('Questions'), { target: { value: '25' } })
    expect(engine.setNumQuestions).toHaveBeenCalledWith('25')
  })

  it('picking a question focus calls setQuestionFocus', () => {
    const engine = renderScreen()
    fireEvent.click(screen.getByLabelText('Question Focus'))
    fireEvent.click(screen.getByRole('option', { name: 'Potential (食べられる)' }))
    expect(engine.setQuestionFocus).toHaveBeenCalledWith('potential')
  })

  it('names each Form of the Question Focus with its example, because "While" or "Looks like" alone is not clear (issue #190)', () => {
    renderScreen()
    fireEvent.click(screen.getByLabelText('Question Focus'))
    const names = screen.getAllByRole('option').map((option) => option.textContent)
    expect(names).toEqual(expect.arrayContaining(['None', 'While (食べながら)', 'Looks like (食べそう)', 'Zu form (食べず)', 'Humble (いただく)', 'Godan て / た form']))
    expect(names.filter((name) => !/[(て]/.test(name!))).toEqual(['None'])
  })

  it('Reset calls resetToDefaults', () => {
    const engine = renderScreen()
    fireEvent.click(session().getByRole('button', { name: 'Reset' }))
    expect(engine.resetToDefaults).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['no Form', withFlags(allOff(FORM_OPTION_KEYS)), 'Select at least one Form'],
    ['neither Plain nor Polite', withFlags({ plain: false, polite: false }), 'Select Plain or Polite'],
    ['only one Form', withFlags({ negative: false, past: false }), 'Select one more Form'],
    ['no Verb Group', withFlags(allOff(GROUP_OPTION_KEYS)), 'Select at least one Verb Group in Word filters'],
    ['a Question Focus that is not selected', { ...DEFAULT_OPTIONS, questionFocus: 'nagara' }, 'The Question Focus is While (食べながら), but this Form is not selected.'],
    ['filters that no question passes', DEFAULT_OPTIONS, 'No questions fit'],
  ])('tells the learner why a session cannot start: %s (issue #190)', (_, options, message) => {
    renderScreen({ options, poolSize: 0 })
    expect(session().getByRole('alert')).toHaveTextContent(message)
  })
})

describe('OptionsScreen: Forms (issue #190)', () => {
  it('groups every Form by family, each with 食べる as its example', () => {
    renderScreen()
    const families = ['Plain and polite', 'Progressive, desire and potential', 'Passive and causative', 'Keigo', 'Connective and other']
    const shown = families.map((name) => within(screen.getByRole('group', { name })).getAllByRole('checkbox').map((box) => box.textContent))
    expect(shown[0]).toEqual(['Plain 食べる', 'Polite 食べます', 'Negative 食べない', 'Past 食べた'])
    expect(shown[3]).toEqual(['Honorific 召し上がる', 'Humble いただく'])
    expect(shown.flat()).toHaveLength(FORM_OPTION_KEYS.length)
  })

  it('a Form checkbox reflects its flag, and toggling it calls setFlag', () => {
    const engine = renderScreen()
    const negative = screen.getByRole('checkbox', { name: 'Negative 食べない' })
    expect(negative).toBeChecked()
    fireEvent.click(negative)
    expect(engine.setFlag).toHaveBeenCalledWith('negative', false)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Te-form 食べて' }))
    expect(engine.setFlag).toHaveBeenLastCalledWith('te-form', true)
  })

  it('selects or clears all Forms', () => {
    const engine = renderScreen()
    fireEvent.click(screen.getByRole('button', { name: 'Select all Forms' }))
    expect(engine.setFlags).toHaveBeenLastCalledWith(FORM_OPTION_KEYS, true)
    fireEvent.click(screen.getByRole('button', { name: 'Clear all Forms' }))
    expect(engine.setFlags).toHaveBeenLastCalledWith(FORM_OPTION_KEYS, false)
  })

  it('selects one group, and clears it when all of it is selected', () => {
    const engine = renderScreen({ options: withFlags({ passive: true, causative: true }) })
    fireEvent.click(screen.getByRole('button', { name: 'Select these: Plain and polite' }))
    expect(engine.setFlags).toHaveBeenLastCalledWith(['plain', 'polite', 'negative', 'past'], true)
    fireEvent.click(screen.getByRole('button', { name: 'Clear these: Passive and causative' }))
    expect(engine.setFlags).toHaveBeenLastCalledWith(['passive', 'causative'], false)
  })
})

describe('OptionsScreen: Word filters and Display', () => {
  it('Word filters hold every Verb Group, every JLPT Level and the uncommon Words (issue #190)', () => {
    const engine = renderScreen()
    openSection('Word filters')
    const boxes = (name: string) => within(screen.getByRole('group', { name })).getAllByRole('checkbox')
    expect(boxes('Verbs').length + boxes('Adjectives').length).toBe(GROUP_OPTION_KEYS.length)
    expect(boxes('JLPT Level (estimated)')).toHaveLength(LEVEL_OPTION_KEYS.length)
    fireEvent.click(screen.getByRole('checkbox', { name: 'N2' }))
    expect(engine.setFlag).toHaveBeenLastCalledWith('n2', true)
    fireEvent.click(screen.getByRole('switch', { name: /uncommon Words/ }))
    expect(engine.setFlag).toHaveBeenLastCalledWith('uncommon', true)
  })

  it('"Select these" on Adjectives calls setFlags with every key of that group', () => {
    const engine = renderScreen()
    openSection('Word filters')
    fireEvent.click(screen.getByRole('button', { name: 'Select these: Adjectives' }))
    expect(engine.setFlags).toHaveBeenCalledWith(['i-adjective', 'na-adjective', 'ii'], true)
  })

  it('has no Top 100 filter any more', () => {
    renderScreen()
    openSection('Word filters')
    expect(screen.queryByText(/Top 100/)).not.toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'N5' })).toBeInTheDocument()
  })

  it('the display mode and the switches call their setters', () => {
    const engine = renderScreen()
    openSection('Display')
    fireEvent.click(screen.getByLabelText('Word display'))
    fireEvent.click(screen.getByRole('option', { name: 'Hiragana only' }))
    expect(engine.setDisplayMode).toHaveBeenCalledWith('kana')

    for (const [name, key, on] of [[/Trick questions/, 'trick', false], [/Automatically go to the next question/, 'go_to_next_question', true], [/Fill-in-the-Blank/, 'fill_in_blank', true]] as const) {
      fireEvent.click(screen.getByRole('switch', { name }))
      expect(engine.setFlag).toHaveBeenLastCalledWith(key, on)
    }
  })

  it('calls the third display mode "Kanji with furigana"; its saved value stays "kanji-paren" (issue #190)', () => {
    const engine = renderScreen({ options: { ...DEFAULT_OPTIONS, displayMode: 'kanji' } })
    openSection('Display')
    fireEvent.click(screen.getByLabelText('Word display'))
    fireEvent.click(screen.getByRole('option', { name: 'Kanji with furigana' }))
    expect(engine.setDisplayMode).toHaveBeenCalledWith('kanji-paren')
  })
})

describe('OptionsScreen: Answer Style (issue #116)', () => {
  it('shows Typed and 4 choices at the top of the options, with the saved style selected', () => {
    renderScreen({ options: { ...DEFAULT_OPTIONS, answerStyle: 'choice' } })
    const group = within(screen.getByRole('radiogroup', { name: 'Answer Style' }))
    expect(group.getByRole('radio', { name: 'Typed' })).not.toBeChecked()
    expect(group.getByRole('radio', { name: '4 choices' })).toBeChecked()
    expect(screen.getByText('The site remembers your last choice.')).toBeInTheDocument()
    expect(summary()['Answer Style']).toBe('4 choices')
    // At the top: before the number of questions.
    expect(screen.getByRole('radiogroup', { name: 'Answer Style' }).compareDocumentPosition(screen.getByLabelText('Questions'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('a click on a style calls setAnswerStyle', () => {
    const engine = renderScreen()
    fireEvent.click(screen.getByRole('radio', { name: '4 choices' }))
    expect(engine.setAnswerStyle).toHaveBeenCalledWith('choice')
    cleanup()
    const other = renderScreen({ options: { ...DEFAULT_OPTIONS, answerStyle: 'choice' } })
    fireEvent.click(screen.getByRole('radio', { name: 'Typed' }))
    expect(other.setAnswerStyle).toHaveBeenLastCalledWith('typed')
  })

  it('offers no Typed style in the Meaning Quiz, with a note that it always has 4 choices (issues #118, #190)', () => {
    renderScreen({ mode: 'meaning', options: { ...DEFAULT_OPTIONS, answerStyle: 'typed', flags: { ...DEFAULT_OPTIONS.flags, meaning_quiz: true } } })
    expect(screen.queryByText('Typed')).not.toBeInTheDocument()
    expect(screen.getByText('This mode always gives you 4 choices.')).toBeInTheDocument()
    expect(screen.queryByText('The site remembers your last choice.')).not.toBeInTheDocument()
    expect(summary()).toMatchObject({ Mode: 'Meaning Quiz', 'Answer Style': '4 choices' })
  })
})
