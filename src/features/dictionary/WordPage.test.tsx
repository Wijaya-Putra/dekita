import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import moved from '@/data/moved-words.json'
import DictionaryWordPage, { generateMetadata, generateStaticParams } from '../../../app/dictionary/[word]/page'
import { ALL_WORDS, PRERENDERED_KEYS } from './data'
import { wordPageProps } from './wordPageData'

afterEach(cleanup)

const params = (word: string) => ({ params: Promise.resolve({ word }) })

describe('/dictionary/[word]', () => {
  it('shows the spelling, reading, every meaning, Verb Group, JLPT Level and a table of every Form', async () => {
    render(await DictionaryWordPage(params('食べる')))
    expect(screen.getByRole('heading', { level: 1, name: '食べる' })).toBeInTheDocument()
    expect(within(screen.getByRole('banner')).getByText('たべる')).toBeInTheDocument()
    const meanings = within(screen.getByRole('heading', { name: 'Meanings' }).parentElement!).getAllByRole('listitem')
    expect(meanings.map((li) => li.textContent)).toContain('to eat')
    expect(meanings.length).toBeGreaterThan(1)
    expect(screen.getByText('ichidan verb')).toBeInTheDocument()
    expect(screen.getByText('JLPT N5 (est.)')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Example Sentences' })).toBeInTheDocument()
  })

  it('shows a summary, then every Form in one table with Positive and Negative columns (issue #75)', async () => {
    render(await DictionaryWordPage(params('食べる')))
    const summary = within(screen.getByRole('region', { name: 'Summary' }))
    expect(summary.getByText('ichidan verb')).toBeInTheDocument()
    expect(summary.getByText('Stem').nextElementSibling).toHaveTextContent('食べ')
    expect(summary.getByText('Te-form').nextElementSibling).toHaveTextContent('食べて')

    const table = within(screen.getByRole('table', { name: 'Every Form' }))
    expect(table.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Positive', 'Negative'])
    expect(table.getByRole('heading', { level: 3, name: /^Progressive/ })).toBeInTheDocument()
    expect(table.getByRole('link', { name: 'Progressive (〜ている) in Forms' })).toHaveAttribute('href', '/forms/progressive')
    const politePast = table.getAllByRole('rowheader', { name: /^Polite past/ })[0].closest('tr')!
    expect(politePast).toHaveTextContent('食べました')
    expect(politePast).toHaveTextContent('食べませんでした')
    expect(politePast).toHaveTextContent('did ~')
    expect(table.getAllByRole('rowheader', { name: /^Te-form/ })[0].closest('tr')).toHaveTextContent('食べて')
  })

  it('takes the stem of an adjective from its dictionary form, not from 無さそう (issue #178)', async () => {
    render(await DictionaryWordPage(params('無い')))
    const stem = within(screen.getByRole('region', { name: 'Summary' })).getByText('Stem').nextElementSibling
    expect(stem).toHaveTextContent('無')
    expect(stem).not.toHaveTextContent('さ')
  })

  it('still shows every Form of the Word (issue #75)', async () => {
    const props = wordPageProps('来る')!
    render(await DictionaryWordPage(params('来る')))
    const table = screen.getByRole('table', { name: 'Every Form' })
    for (const row of props.forms) for (const kanji of row.kanji) expect(table).toHaveTextContent(kanji)
  })

  it('says "No level" for a Word with no JLPT Level, and links "Practise this Word" to a quiz with only this Word', async () => {
    render(await DictionaryWordPage(params(encodeURIComponent('爽快だ'))))
    expect(screen.getByText('No level')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Practise this Word' })).toHaveAttribute('href', '/practice?word=' + encodeURIComponent('爽快だ'))
  })

  it('gives each Word its own title and meta description', async () => {
    const taberu = await generateMetadata(params('食べる'))
    const kaku = await generateMetadata(params('書く'))
    expect(taberu.title).toContain('食べる')
    expect(taberu.description).toContain('to eat')
    expect(kaku.title).not.toBe(taberu.title)
    expect(kaku.description).not.toBe(taberu.description)
  })

  it('prerenders the curated and Common Words only; the other Words render on demand', () => {
    const keys = generateStaticParams().map((p) => p.word)
    expect(keys).toContain('食べる')
    expect(keys).toContain('爽快だ')
    expect(keys).not.toContain('あどけない') // an uncommon Word
    expect(keys.length).toBe(PRERENDERED_KEYS.length)
    expect(ALL_WORDS['あどけない']).toBeDefined()
  })

  it('sends the old link of a Word that has a new key to its page (issue #180)', async () => {
    // Next.js redirects by an error with the kind of redirect and the URL in its digest.
    await expect(DictionaryWordPage(params(encodeURIComponent('直る(なおる)')))).rejects.toMatchObject({
      digest: `NEXT_REDIRECT;replace;/dictionary/${encodeURIComponent('直る')};308;`,
    })
    await expect(DictionaryWordPage(params('no such Word'))).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
    expect(Object.entries(moved).filter(([from, to]) => ALL_WORDS[from] || !ALL_WORDS[to])).toEqual([])
  })
})
