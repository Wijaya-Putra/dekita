import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { OPEN_GRAPH } from '@/lib/site'
import NotFound, { metadata } from './not-found'

describe('Not found page (issue #204)', () => {
  it('says that the page does not exist, and links to Practice, Resources and Dictionary', () => {
    render(<NotFound />)
    const main = within(screen.getByRole('main'))
    expect(main.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(main.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Practice', '/practice'],
      ['Resources', '/resources'],
      ['Dictionary', '/dictionary'],
    ])
  })

  it('has a title of its own, and no canonical URL, because every wrong URL shows it', () => {
    expect(metadata.title).toBe('Page not found | Dekita')
    expect(metadata.description).toBeTruthy()
    expect(metadata.alternates).toBeUndefined()
    expect(metadata.openGraph).toEqual({ ...OPEN_GRAPH, title: metadata.title, description: metadata.description })
  })
})
