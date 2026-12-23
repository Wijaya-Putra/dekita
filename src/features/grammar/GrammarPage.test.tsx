import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import GrammarSlugPage, { generateMetadata, generateStaticParams } from '../../../app/grammar/[slug]/page'
import { GRAMMAR_PATTERNS } from './grammarData'

afterEach(cleanup)

const params = (slug: string) => ({ params: Promise.resolve({ slug }) })

describe('/grammar/[slug]', () => {
  it('shows the structure, meaning, level, Forms, notes, Example Sentences and related patterns', async () => {
    render(await GrammarSlugPage(params('te-mo-ii')))
    expect(screen.getByRole('heading', { level: 1, name: '〜てもいい' })).toBeInTheDocument()
    expect(screen.getByText('JLPT N5 (est.)')).toBeInTheDocument()
    expect(screen.getByText("may; it's okay to")).toBeInTheDocument()
    const structure = screen.getByRole('list', { name: 'Structure' })
    expect(within(structure).getAllByRole('listitem').map((row) => row.textContent)).toEqual(['Fill in Verb te-form + Pattern もいい'])
    expect(within(structure).getByRole('link', { name: 'Verb te-form' })).toHaveAttribute('href', '/forms/te-form')
    // The meaning comes right after the blocks.
    expect(structure.compareDocumentPosition(screen.getByText("may; it's okay to")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Te-form' })).toHaveAttribute('href', '/forms/te-form')
    expect(screen.getByRole('heading', { name: 'Notes' })).toBeInTheDocument()
    const examples = within(screen.getByRole('heading', { name: 'Example Sentences' }).parentElement!)
    expect(examples.getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(examples.getAllByRole('link', { name: /^Tatoeba #\d+$/ })[0]).toHaveAttribute('href', expect.stringMatching(/^https:\/\/tatoeba\.org\/sentences\/show\/\d+$/))
    expect(screen.getByRole('link', { name: '〜ても構わない' })).toHaveAttribute('href', '/grammar/te-mo-kamawanai')
  })

  it('marks the pattern in each Example Sentence, and shows the notes as a margin note (issue #78)', async () => {
    render(await GrammarSlugPage(params('te-mo-ii')))
    const examples = within(screen.getByRole('heading', { name: 'Example Sentences' }).parentElement!)
    const marks = examples.getAllByText('てもいい', { selector: 'mark' })
    expect(marks.length).toBeGreaterThanOrEqual(3)
    expect(screen.getByRole('complementary', { name: 'Notes' })).toBeInTheDocument()
  })

  it('marks each piece of a pattern in two parts (issue #201)', async () => {
    render(await GrammarSlugPage(params('ba-hodo')))
    const sentence = screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === '早ければ早いほどいい。')
    expect([...sentence.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['ければ', 'ほど'])
  })

  it('marks a sentence written for the site', async () => {
    render(await GrammarSlugPage(params('katawara')))
    const written = screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === '兄は高校で数学を教えるかたわら、小説を書いている。').closest('li')!
    expect(within(written).getByText('Written for this site')).toBeInTheDocument()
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
