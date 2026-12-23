import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS } from '@/engine'
import { PracticeScreen } from './PracticeApp'
import { useQuizEngine } from './useQuizEngine'

/** The Practice page without the Next.js router. */
function Practice({ search = '' }: { search?: string }) {
  return <PracticeScreen {...useQuizEngine(search)} />
}

const session = () => within(screen.getByRole('region', { name: 'Your session' }))
const row = (label: string) => session().getByText(label, { selector: 'dt' }).nextElementSibling!.textContent!
const drawFrom = () => Number(row('To draw from').replace(',', ''))
const loaded = () => screen.findByText(/^[\d,]+$/, { selector: '[aria-live]' }, { timeout: 10_000 })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const start = () => press('Start')

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('the Practice setup with the real Words (issue #190)', () => {
  it('counts the questions to draw from and the Forms again after each choice, and says why nothing can start', () => {
    render(<Practice />)
    const before = drawFrom()
    expect(before).toBeGreaterThan(1000)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Potential 食べられる' }))
    expect(row('Forms')).toBe('4')
    expect(drawFrom()).toBeGreaterThan(before)

    press('Clear all Forms')
    expect(row('Forms')).toBe('0')
    expect(drawFrom()).toBe(0)
    start()
    expect(session().getAllByRole('alert').map((a) => a.textContent)).toEqual(['Select at least one Form to start.'])

    // The message goes away as soon as the session can start.
    press('Select these: Plain and polite')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    start()
    expect(screen.queryByRole('region', { name: 'Your session' })).not.toBeInTheDocument()
  })

  it('a Question Focus of the Conjugation mode does not empty the Meaning Quiz, which has no such option', () => {
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, questionFocus: 'negative' }))
    render(<Practice />)
    press('Meaning Quiz')
    expect(drawFrom()).toBeGreaterThan(1000)
  })

  it('Reset brings back the default options and keeps the mode', () => {
    render(<Practice search="mode=meaning" />)
    press('Clear all Forms')
    fireEvent.change(screen.getByLabelText('Questions'), { target: { value: '3' } })
    press('Reset')
    expect(screen.getByRole('button', { name: 'Meaning Quiz' })).toHaveAttribute('aria-pressed', 'true')
    expect(row('Forms')).toBe('3')
    expect(row('Questions')).toBe('10')
  })

  it('loads the options that the site saved before the redesign', () => {
    // As the first versions saved them: kana and furigana_always switches, no Answer Style, no JLPT Drill.
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ questionFocus: 'none', numQuestions: '7', flags: { polite: true, past: false, kana: false, furigana_always: true } }))
    render(<Practice />)
    expect(row('Questions')).toBe('7')
    expect(screen.getByRole('checkbox', { name: 'Polite 食べます' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Past 食べた' })).not.toBeChecked()
    press('Display')
    expect(screen.getByLabelText('Word display')).toHaveTextContent('Kanji with furigana')
  })
})

describe('the Particles setup (issue #190)', () => {
  it('groups the Particles by JLPT Level, and counts them and their questions', async () => {
    render(<Practice search="mode=particles" />)
    await loaded()
    const texts = (level: string) => within(screen.getByRole('group', { name: level })).getAllByRole('checkbox').map((box) => box.textContent)
    expect(texts('N5').slice(0, 4)).toEqual(['は', 'が', 'を', 'に'])
    expect(texts('N4')).toEqual(['など', 'ばかり', 'ほど', 'でも'])
    expect(texts('N3')).toEqual(['さえ', 'こそ'])
    expect(row('Particles')).toBe('10')
    expect(drawFrom()).toBe(300)

    press('Select these: N3')
    expect(row('Particles')).toBe('12')
    expect(drawFrom()).toBe(360)
  })

  it('says so when Start comes before the sentences, and when no Particle is selected', async () => {
    render(<Practice search="mode=particles" />)
    expect(row('To draw from')).toBe('Loading…')
    start()
    expect(session().getByRole('alert')).toHaveTextContent('still loading')
    await loaded()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    press('Clear all Particles')
    expect(session().getByRole('alert')).toHaveTextContent('Select at least one Particle')
  })
})
