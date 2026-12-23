import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import nextConfig from '../../../next.config'
import FormsSlugPage from '../../../app/forms/[slug]/page'
import FormsPage from '../../../app/forms/page'
import { FORM_FAMILIES } from '@/engine'
import { formSlug, ALL_FORMS } from './guideData'

// Vitest has no MDX compiler; the prose is not under test here.
vi.mock('../../../content/guide/forms/te-form.mdx', () => ({ default: () => <p>Prose here</p> }))

afterEach(cleanup)

describe('/forms (issue #93)', () => {
  it('shows every Form as a card with the Form of 食べる, the Form name and the Form Gloss', () => {
    render(<FormsPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Forms' })).toBeInTheDocument()
    const connective = within(screen.getByRole('region', { name: 'Connective and other' }))
    const teForm = connective.getByRole('link', { name: '食べて Te-form ~ and…; please ~' })
    expect(teForm).toHaveAttribute('href', '/forms/te-form')
    const cards = FORM_FAMILIES.flatMap((f) => within(screen.getByRole('region', { name: f.label })).getAllByRole('link'))
    expect(cards.map((a) => a.getAttribute('href')).sort()).toEqual(ALL_FORMS.map((form) => `/forms/${formSlug(form)}`).sort())
    expect(cards.filter((a) => !a.querySelector('[lang="ja"]')!.textContent)).toEqual([])
  })

  it('has one jump button for each Form Family that goes to its section', () => {
    render(<FormsPage />)
    const jumps = within(screen.getByRole('navigation', { name: 'Form Families' })).getAllByRole('link')
    expect(jumps.map((a) => a.textContent)).toEqual(FORM_FAMILIES.map((f) => f.label))
    for (const jump of jumps) {
      const section = document.querySelector(jump.getAttribute('href')!)
      expect(section).toHaveAccessibleName(jump.textContent!)
    }
  })

  it('shows a Form page at /forms/[slug] that links back to /forms', async () => {
    render(await FormsSlugPage({ params: Promise.resolve({ slug: 'te-form' }) }))
    expect(screen.getByRole('heading', { level: 1, name: 'Te-form' })).toBeInTheDocument()
    expect(screen.getByText('Prose here')).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'Forms' })).toHaveAttribute('href', '/forms')
  })

  it('redirects every old /guide URL permanently to /forms', async () => {
    expect(await nextConfig.redirects!()).toEqual(
      expect.arrayContaining([
        { source: '/guide', destination: '/forms', permanent: true },
        { source: '/guide/:slug', destination: '/forms/:slug', permanent: true },
      ]),
    )
  })
})
