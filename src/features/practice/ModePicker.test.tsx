import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ModePicker } from './ModePicker'

afterEach(cleanup)

const props = { mode: 'conjugation' as const, onMode: () => {} }
const NAMES = ['Conjugation', 'Meaning Quiz', 'Particles', 'JLPT Drill', 'Say It']

describe('ModePicker', () => {
  it('shows Conjugation, the Meaning Quiz, Particles, the JLPT Drill and Say It; Conjugation is selected (issues #115, #121, #123, #220)', () => {
    render(<ModePicker {...props} />)
    expect(screen.getAllByRole('button').map((b) => b.firstChild?.textContent)).toEqual(NAMES)
    expect(screen.getByRole('button', { name: 'Conjugation' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Meaning Quiz' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('explains each mode in one line (issue #73)', () => {
    render(<ModePicker {...props} />)
    for (const name of NAMES) expect(screen.getByRole('button', { name })).toHaveAccessibleDescription(/\w/)
  })

  it('selects another mode, and Conjugation again', () => {
    const onMode = vi.fn()
    const { rerender } = render(<ModePicker {...props} onMode={onMode} />)
    fireEvent.click(screen.getByRole('button', { name: 'Particles' }))
    expect(onMode).toHaveBeenLastCalledWith('particles')

    rerender(<ModePicker mode="meaning" onMode={onMode} />)
    expect(screen.getByRole('button', { name: 'Meaning Quiz' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Conjugation' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Conjugation' }))
    expect(onMode).toHaveBeenLastCalledWith('conjugation')
  })
})
