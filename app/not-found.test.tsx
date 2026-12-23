import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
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
    expect(metadata.description).toBe('This page does not exist, or it has moved.')
    expect(metadata.alternates).toBeUndefined()
    expect(metadata.openGraph).toEqual({
      type: 'website',
      siteName: 'Dekita',
      locale: 'en',
      images: [{ url: 'https://dekita-verb-conjugation.vercel.app/share-image.png', width: 1200, height: 630, alt: 'Dekita: conjugate every Form until it feels natural.' }],
      title: 'Page not found | Dekita',
      description: 'This page does not exist, or it has moved.',
    })
  })
})
