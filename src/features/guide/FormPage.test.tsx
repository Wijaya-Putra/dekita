import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { patternsUsingForm } from '@/features/grammar/grammarData'
import { FormPage } from './FormPage'
import { formDetails } from './guideData'

afterEach(cleanup)

describe('Form page', () => {
  it('shows the prose, the rule for each Verb Group, the exceptions, and links each example Word to its Dictionary page', () => {
    render(<FormPage details={formDetails('te-form')!}>{<p>Prose here</p>}</FormPage>)
    expect(screen.getByRole('heading', { level: 1, name: 'Te-form' })).toBeInTheDocument()
    expect(screen.getByText('Prose here')).toBeInTheDocument()

    const rules = screen.getByRole('table', { name: 'Rules' })
    expect(within(rules).getByText('〜く → 〜いて')).toBeInTheDocument()
    const exceptions = screen.getByRole('table', { name: 'Exceptions' })
    const iku = within(exceptions).getByText('行く → 行って').closest('tr')!
    expect(within(iku).getByRole('link', { name: /行く/ })).toHaveAttribute('href', '/dictionary/' + encodeURIComponent('行く'))
  })

  it('shows each rule with its Verb Group name, marks the conjugated Word, and puts the exceptions in a margin note (issue #78)', () => {
    render(<FormPage details={formDetails('te-form')!}>{null}</FormPage>)
    const rules = within(screen.getByRole('table', { name: 'Rules' }))
    expect(rules.getByRole('rowheader', { name: 'godan verb' })).toBeInTheDocument()
    expect(rules.getAllByText(/て$/, { selector: 'mark' }).length).toBeGreaterThan(0)
    const note = within(screen.getByRole('complementary', { name: 'Exceptions' }))
    expect(note.getByRole('table', { name: 'Exceptions' })).toBeInTheDocument()
  })

  it('lists the Grammar Patterns that use the Form, and shows no list when none do', () => {
    render(<FormPage details={formDetails('te-form')!} patterns={patternsUsingForm('te-form')}>{null}</FormPage>)
    const list = within(screen.getByRole('heading', { name: 'Grammar Patterns that use it' }).parentElement!)
    expect(list.getByRole('link', { name: '〜てもいい' })).toHaveAttribute('href', '/grammar/te-mo-ii')
    expect(list.getByRole('link', { name: '〜てください' })).toHaveAttribute('href', '/grammar/te-kudasai')
    cleanup()
    render(<FormPage details={formDetails('te-form')!}>{null}</FormPage>)
    expect(screen.queryByRole('heading', { name: 'Grammar Patterns that use it' })).toBeNull()
  })

  it('links to the Form that it builds on and the Forms that build on it', () => {
    render(<FormPage details={formDetails('past negative')!}>{null}</FormPage>)
    expect(screen.getByRole('link', { name: 'Negative' })).toHaveAttribute('href', '/forms/negative')
    expect(screen.getByRole('link', { name: 'Polite past negative' })).toHaveAttribute('href', '/forms/polite-past-negative')
  })
})
