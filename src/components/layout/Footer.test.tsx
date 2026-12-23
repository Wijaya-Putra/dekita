import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Footer } from './Footer'

vi.mock('next/navigation', () => ({ usePathname: () => '/forms' }))

afterEach(cleanup)

it('keeps the credits in the page while they are folded, with the original projects by name (issue #188)', () => {
  render(<Footer />)
  expect(screen.getByRole('group')).not.toHaveAttribute('open')
  expect(screen.getByText('Credits and licences')).toBeVisible()
  const credit = screen.getByText('LanDon\'s extended version')
  expect(credit).not.toBeVisible()
  expect(credit).toHaveAttribute('href', 'https://github.com/LandonJPGinn/jp-verb-quiz')
  expect(screen.getByText('Don\'s Japanese Conjugation Drill')).toHaveAttribute('href', 'https://github.com/wkdonc/wkdonc.github.io')
})

it('credits the kanji data of the JLPT kanji writing questions (issue #206)', () => {
  render(<Footer />)
  expect(screen.getByText(/KANJIDIC2 and KRADFILE/)).toHaveTextContent('Kanji readings and parts in the JLPT Drill: KANJIDIC2 and KRADFILE, the property of the same Group, under the same licence.')
})
