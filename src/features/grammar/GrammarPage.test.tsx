import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import GrammarPage from '../../../app/grammar/page'
import GrammarSlugPage, { generateMetadata, generateStaticParams } from '../../../app/grammar/[slug]/page'
import { GRAMMAR_PATTERNS, patternsOfLevel } from './grammarData'

afterEach(cleanup)

const params = (slug: string) => ({ params: Promise.resolve({ slug }) })

describe('/grammar (issue #96)', () => {
  const rows = () => within(screen.getByRole('list', { name: 'Grammar Patterns' })).queryAllByRole('link')
  const row = (name: string) => rows().find((a) => a.querySelector('[data-pattern]')?.textContent === name)

  it('shows one JLPT Level at a time, N5 first, each row with its structure blocks, name and meaning', () => {
    render(<GrammarPage />)
    expect(screen.getByRole('button', { name: /^N5/ })).toHaveAttribute('aria-pressed', 'true')
    expect(rows()).toHaveLength(patternsOfLevel('N5').length)
    expect(screen.queryByRole('table')).toBeNull()
    const teMoIi = row('〜てもいい')!
    expect(teMoIi).toHaveAttribute('href', '/grammar/te-mo-ii')
    expect(teMoIi).toHaveTextContent("Verb te-form + もいい 〜てもいい may; it's okay to")

    fireEvent.click(screen.getByRole('button', { name: /^N4/ }))
    expect(screen.getByRole('button', { name: /^N4/ })).toHaveAttribute('aria-pressed', 'true')
    expect(rows()).toHaveLength(patternsOfLevel('N4').length)
    expect(row('〜てもいい')).toBeUndefined()
    expect(row('〜ために')).toHaveTextContent('+2 more')
  })

  it('searches every Level by pattern, meaning and structure', () => {
    render(<GrammarPage />)
    const search = screen.getByRole('searchbox', { name: 'Search Grammar Patterns' })
    fireEvent.change(search, { target: { value: 'te-form' } })
    const levels = new Set(rows().map((a) => GRAMMAR_PATTERNS.find((p) => `/grammar/${p.slug}` === a.getAttribute('href'))!.level))
    expect(levels.size).toBeGreaterThan(1)
    fireEvent.change(search, { target: { value: 'もいい' } })
    expect(row('〜てもいい')).toBeDefined()
    fireEvent.change(search, { target: { value: 'te mo ii' } })
    expect(row('〜てもいい')).toBeDefined()
    expect(screen.getByRole('link', { name: "〜てもいい: may; it's okay to" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^N5/ })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.change(search, { target: { value: 'zzz' } })
    expect(rows()).toHaveLength(0)
    expect(screen.getByText('No Grammar Pattern matches “zzz”.')).toBeInTheDocument()
    // Choosing a Level ends the search.
    fireEvent.click(screen.getByRole('button', { name: /^N3/ }))
    expect(search).toHaveValue('')
    expect(rows()).toHaveLength(patternsOfLevel('N3').length)
  })
})

describe('/grammar/[slug]', () => {
  it('shows the structure, meaning, level, Forms, notes, Example Sentences and related patterns', async () => {
    render(await GrammarSlugPage(params('te-mo-ii')))
    expect(screen.getByRole('heading', { level: 1, name: '〜てもいい' })).toBeInTheDocument()
    expect(screen.getByText('N5 (est.)')).toBeInTheDocument()
    const meaning = screen.getByText('may').closest('p')!
    expect(meaning).toHaveTextContent("may; it's okay to")
    const structure = screen.getByRole('list', { name: 'Structure' })
    expect(within(structure).getAllByRole('listitem').map((row) => row.textContent)).toEqual(['Fill in Verb te-form + Pattern もいい'])
    expect(within(structure).getByRole('link', { name: 'Verb te-form' })).toHaveAttribute('href', '/forms/te-form')
    // The meaning comes right before the blocks.
    expect(structure.compareDocumentPosition(meaning) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Good to know' })).toBeInTheDocument()
    const examples = within(screen.getByRole('region', { name: 'Example Sentences' }))
    expect(examples.getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(examples.getAllByRole('link', { name: /^Tatoeba #\d+$/ })[0]).toHaveAttribute('href', expect.stringMatching(/^https:\/\/tatoeba\.org\/sentences\/show\/\d+$/))
    expect(screen.getByRole('link', { name: /^〜ても構わない/ })).toHaveAttribute('href', '/grammar/te-mo-kamawanai')
  })

  it('marks the pattern in each Example Sentence, and shows the notes under Good to know (issues #78 and #202)', async () => {
    render(await GrammarSlugPage(params('te-mo-ii')))
    const examples = within(screen.getByRole('region', { name: 'Example Sentences' }))
    const marks = examples.getAllByText('てもいい', { selector: 'mark' })
    expect(marks.length).toBeGreaterThanOrEqual(3)
    expect(within(screen.getByRole('region', { name: 'Good to know' })).getByText(/./, { selector: 'p' })).toBeInTheDocument()
  })

  it('marks each piece of a pattern in two parts (issue #201)', async () => {
    render(await GrammarSlugPage(params('ba-hodo')))
    const sentence = screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === '早ければ早いほどいい。')
    expect([...sentence.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['ければ', 'ほど'])
  })

  it('marks a sentence written for the site', async () => {
    render(await GrammarSlugPage(params('katawara')))
    const written = screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === '兄は高校で数学を教えるかたわら、小説を書いている。').closest('li')!
    const number = [...written.parentElement!.children].indexOf(written) + 1
    expect(screen.getByText(/^Sentence sources:/)).toHaveTextContent(new RegExp(`${number} written for this site`))
  })

  it('knows every page at build time, and gives each its own title', async () => {
    expect(generateStaticParams()).toHaveLength(GRAMMAR_PATTERNS.length)
    expect((await generateMetadata(params('te-mo-ii'))).title).toContain('〜てもいい')
  })
})

describe('structure blocks on /grammar/[slug] (issue #95)', () => {
  it('shows one row of blocks for each alternative, with a Particle block', async () => {
    render(await GrammarSlugPage(params('tame-ni')))
    const rows = within(screen.getByRole('list', { name: 'Structure' })).getAllByRole('listitem')
    expect(rows.length).toBeGreaterThan(1)
    expect(within(rows.at(-1)!).getByText('Particle').parentElement).toHaveTextContent('Particle の')
  })
})
