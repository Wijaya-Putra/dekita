import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import nextConfig from '../../../next.config'
import ResourcesPage from '../../../app/resources/page'
import { GRAMMAR_PATTERNS } from '@/features/grammar/grammarData'
import { PARTICLES } from '@/features/particles/particleData'
import { ALL_FORMS } from './guideData'

afterEach(cleanup)

describe('/resources (issue #94)', () => {
  it('shows a card for Forms and a card for Grammar, each with its count and examples', () => {
    render(<ResourcesPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Resources' })).toBeInTheDocument()
    const forms = screen.getByRole('heading', { level: 2, name: 'Forms' }).closest('a')!
    expect(forms).toHaveAttribute('href', '/forms')
    expect(within(forms).getByText(`${ALL_FORMS.length} Forms`)).toBeInTheDocument()
    expect(within(forms).getByText('Te-form')).toBeInTheDocument()
    const grammar = screen.getByRole('heading', { level: 2, name: 'Grammar' }).closest('a')!
    expect(grammar).toHaveAttribute('href', '/grammar')
    expect(within(grammar).getByText(`${GRAMMAR_PATTERNS.length} Grammar Patterns · N5–N1`)).toBeInTheDocument()
    expect(within(grammar).getByText('〜てもいい')).toBeInTheDocument()
  })

  it('shows the Particles card with its count, between Forms and Grammar (issue #97)', () => {
    render(<ResourcesPage />)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Forms', 'Particles', 'Grammar'])
    const particles = screen.getByRole('heading', { level: 2, name: 'Particles' }).closest('a')!
    expect(particles).toHaveAttribute('href', '/particles')
    expect(within(particles).getByText(`${PARTICLES.length} Particles`)).toBeInTheDocument()
    expect(within(particles).getByText('は')).toBeInTheDocument()
  })

  it('redirects /study permanently to /resources', async () => {
    expect(await nextConfig.redirects!()).toContainEqual({ source: '/study', destination: '/resources', permanent: true })
  })
})
