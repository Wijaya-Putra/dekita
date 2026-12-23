import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { JumpLink } from './jump-link'

it('goes to a part of the page and moves the focus to its heading, so that the next Tab is there (issues #197, #199 and #203)', () => {
  render(
    <>
      <JumpLink to="keigo">Keigo</JumpLink>
      <JumpLink to="use-1">First use</JumpLink>
      <section id="keigo">
        <h2>Keigo Forms</h2>
      </section>
      <h2 id="use-1">1. The subject</h2>
    </>,
  )
  const link = screen.getByRole('link', { name: 'Keigo' })
  expect(link).toHaveAttribute('href', '#keigo')
  fireEvent.click(link)
  expect(screen.getByRole('heading', { name: 'Keigo Forms' })).toHaveFocus()
  fireEvent.click(screen.getByRole('link', { name: 'First use' }))
  expect(screen.getByRole('heading', { name: '1. The subject' })).toHaveFocus()
})
