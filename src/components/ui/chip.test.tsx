import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RadioChip, RadioChips } from './chip'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const onValue = vi.fn()
function Words() {
  const [value, setValue] = useState('hidden')
  return (
    <>
      <RadioChips
        aria-label="Words"
        value={value}
        onValueChange={(next) => {
          onValue(next)
          setValue(next)
        }}
      >
        <RadioChip value="hidden">Hidden</RadioChip>
        <RadioChip value="shown">Shown</RadioChip>
      </RadioChips>
      <button type="button">Start</button>
    </>
  )
}

const radio = (name: string) => screen.getByRole('radio', { name })
/** Radix moves the focus a moment after the key goes down. */
const focusMoves = () => act(() => vi.runAllTimers())

describe('RadioChips', () => {
  beforeEach(() => {
    onValue.mockClear()
    render(<Words />)
    act(() => radio('Hidden').focus())
  })

  it('an arrow key moves the choice, also when it is released before the focus moves (issue #220)', () => {
    fireEvent.keyDown(radio('Hidden'), { key: 'ArrowRight' })
    fireEvent.keyUp(radio('Hidden'), { key: 'ArrowRight' })
    focusMoves()
    expect(radio('Shown')).toHaveFocus()
    expect(radio('Shown')).toBeChecked()
    expect(onValue).toHaveBeenCalledTimes(1)
  })

  it('an arrow key that is held a little longer moves the choice once', () => {
    fireEvent.keyDown(radio('Hidden'), { key: 'ArrowRight' })
    focusMoves()
    fireEvent.keyUp(radio('Shown'), { key: 'ArrowRight' })
    expect(radio('Shown')).toBeChecked()
    expect(onValue).toHaveBeenCalledTimes(1)
  })

  it('the focus alone chooses nothing, also after an arrow key that did not move it', () => {
    fireEvent.keyDown(radio('Hidden'), { key: 'ArrowRight', ctrlKey: true })
    fireEvent.keyUp(radio('Hidden'), { key: 'ArrowRight', ctrlKey: true })
    focusMoves()
    act(() => screen.getByRole('button', { name: 'Start' }).focus())
    act(() => radio('Shown').focus())
    expect(radio('Hidden')).toBeChecked()
    expect(onValue).not.toHaveBeenCalled()
  })
})
