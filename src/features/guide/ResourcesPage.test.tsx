import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import nextConfig from '../../../next.config'
import ResourcesPage from '../../../app/resources/page'
import { GRAMMAR_PATTERNS } from '@/features/grammar/grammarData'
import { PARTICLES } from '@/features/particles/particleData'
import { ALL_FORMS } from './guideData'

afterEach(cleanup)

describe('/resources (issue #94)', () => {
  it('shows a card for Forms, Particles and Grammar, each with its real count and examples (issues #97, #197)', () => {
    render(<ResourcesPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Resources' })).toBeInTheDocument()
    const cards = ['Forms', 'Particles', 'Grammar'].map((name) => screen.getByRole('link', { name: new RegExp(`^${name} \\d`) }))
    expect(cards.map((card) => [card.getAttribute('href'), within(card).getByRole('heading', { level: 2 }).textContent])).toEqual([
      ['/forms', `Forms ${ALL_FORMS.length}`],
      ['/particles', `Particles ${PARTICLES.length}`],
      ['/grammar', `Grammar ${GRAMMAR_PATTERNS.length}, N5–N1`],
    ])
    expect(within(cards[0]).getByText('Te-form')).toBeInTheDocument()
    expect(within(cards[1]).getByText('は')).toHaveAttribute('lang', 'ja')
    expect(within(cards[2]).getByText('〜てもいい')).toHaveAttribute('lang', 'ja')
  })

  it('links to "How do I say…?" and says what it does (issue #226)', () => {
    render(<ResourcesPage />)
    const link = screen.getByRole('link', { name: 'How do I say…?' })
    expect(link).toHaveAttribute('href', '/how-do-i-say')
    expect(link).toHaveAccessibleDescription(/own English sentence/)
    expect(within(link).getByRole('heading', { level: 2, name: 'How do I say…?' })).toBeInTheDocument()
  })

  it('links to the 4 Guides, each with a line that says what is in it (issue #197)', () => {
    render(<ResourcesPage />)
    const guides = within(screen.getByRole('region', { name: 'Guides' })).getAllByRole('link')
    expect(guides.map((a) => a.getAttribute('href'))).toEqual(['/forms/how-to-read', '/forms/verb-groups', '/forms/adjectives', '/forms/form-map'])
    expect(guides[1]).toHaveAccessibleName('Verb Groups Tell godan and ichidan verbs apart')
  })

  it('redirects /study permanently to /resources', async () => {
    expect(await nextConfig.redirects!()).toContainEqual({ source: '/study', destination: '/resources', permanent: true })
  })
})
