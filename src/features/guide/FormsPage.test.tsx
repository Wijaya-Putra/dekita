import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import nextConfig from '../../../next.config'
import FormsSlugPage from '../../../app/forms/[slug]/page'
import FormsPage from '../../../app/forms/page'
import { FORM_FAMILIES } from '@/engine'
import { formSlug, ALL_FORMS, GUIDES } from './guideData'

// Vitest has no MDX compiler; the prose is not under test here.
vi.mock('../../../content/guide/forms/te-form.mdx', () => ({ default: () => <p>Prose here</p> }))

afterEach(cleanup)

/** The heading of a Form Family shows the part in brackets as a note: "Desire (〜たい)" is "Desire 〜たい". */
const regionName = (label: string) => label.replace(/ \((.*)\)$/, ' $1')

describe('/forms (issue #93)', () => {
  it('shows every Form as a card with the Form of 食べる, the Form name and the Form Gloss', () => {
    render(<FormsPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Forms' })).toBeInTheDocument()
    const connective = within(screen.getByRole('region', { name: 'Connective and other' }))
    const teForm = connective.getByRole('link', { name: '食べて Te-form · ~ and…; please ~' })
    expect(teForm).toHaveAttribute('href', '/forms/te-form')
    const cards = FORM_FAMILIES.flatMap((f) => within(screen.getByRole('region', { name: regionName(f.label) })).getAllByRole('link'))
    expect(cards.map((a) => a.getAttribute('href')).sort()).toEqual(ALL_FORMS.map((form) => `/forms/${formSlug(form)}`).sort())
    expect(cards.filter((a) => !a.querySelector('[lang="ja"]')!.textContent)).toEqual([])
  })

  it('has one jump button for each Form Family that goes to its section', () => {
    render(<FormsPage />)
    const jumps = within(screen.getByRole('navigation', { name: 'Form Families' })).getAllByRole('link')
    expect(jumps.map((a) => a.textContent)).toEqual(FORM_FAMILIES.map((f) => f.label.replace(/ \(.*/, '')))
    jumps.forEach((jump, i) => expect(document.querySelector(jump.getAttribute('href')!)).toHaveAccessibleName(regionName(FORM_FAMILIES[i].label)))
  })

  it('keeps the address of each Form Family section (issue #197)', () => {
    render(<FormsPage />)
    const jumps = within(screen.getByRole('navigation', { name: 'Form Families' })).getAllByRole('link')
    expect(jumps.map((a) => a.getAttribute('href'))).toEqual(['#plain', '#progressive', '#desire', '#potential', '#passive', '#causative', '#causative-passive', '#keigo', '#other'])
  })

  it('says how many Forms there are, and links to the 4 Guides (issue #197)', () => {
    render(<FormsPage />)
    expect(screen.getByText(/78 Forms in 9 Form Families/)).toHaveTextContent('食べる (to eat)')
    const guides = within(screen.getByRole('navigation', { name: 'Guides' })).getAllByRole('link')
    expect(guides.map((a) => [a.textContent, a.getAttribute('href')])).toEqual(GUIDES.map(({ slug, title }) => [title, `/forms/${slug}`]))
  })

  it('shows a Form page at /forms/[slug] that links back to /forms', async () => {
    render(await FormsSlugPage({ params: Promise.resolve({ slug: 'te-form' }) }))
    expect(screen.getByRole('heading', { level: 1, name: '食べて Te-form' })).toBeInTheDocument()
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
