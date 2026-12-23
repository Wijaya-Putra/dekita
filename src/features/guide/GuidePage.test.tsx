import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FormsSlugPage from '../../../app/forms/[slug]/page'
import sitemap from '../../../app/sitemap'
import { SITE_URL } from '@/lib/site'
import { ALL_FORMS, formSlug, GUIDES, parentForm } from './guideData'
// The sentences and links of the 4 Guides before the redesign, when they were plain prose and lists.
import before from './guideTextBefore197.json'
// The sentences that the redesign wrote in another way, most of them as a table row, with their text now.
import reworded from './guideTextReworded197.json'

vi.mock('../../../content/guide/how-to-read.mdx', async () => (await import('@/test/mdx')).loadMdx('guide/how-to-read.mdx'))
vi.mock('../../../content/guide/verb-groups.mdx', async () => (await import('@/test/mdx')).loadMdx('guide/verb-groups.mdx'))
vi.mock('../../../content/guide/adjectives.mdx', async () => (await import('@/test/mdx')).loadMdx('guide/adjectives.mdx'))
vi.mock('../../../content/guide/form-map.mdx', async () => (await import('@/test/mdx')).loadMdx('guide/form-map.mdx'))

afterEach(cleanup)

type Slug = keyof typeof before
const SLUGS = Object.keys(before) as Slug[]
const open = async (slug: Slug) => render(await FormsSlugPage({ params: Promise.resolve({ slug }) }))
const table = (name: string) => within(screen.getByRole('table', { name }))
/** The text of each cell of the row with this row header. */
const row = (tableName: string, header: RegExp | string) => {
  const cells = table(tableName).getByRole('rowheader', { name: header }).closest('tr')!.querySelectorAll('td')
  return [...cells].map((cell) => cell.textContent!.replace(/\s+/g, ' ').trim())
}

/** Spaces do not count, nor the end of a sentence: a table cell has no full stop. */
const flat = (text: string) => text.replace(/\s+/g, '').replace(/[.:]$/, '')

describe('The 4 Guides (issue #197)', () => {
  const pages = new Set(sitemap().map(({ url }) => decodeURIComponent(url.replace(SITE_URL, '') || '/')))

  it('has the old text of every Guide', () => {
    expect(SLUGS.sort()).toEqual(GUIDES.map(({ slug }) => slug).sort())
    expect(SLUGS.flatMap((slug) => before[slug].sentences).length).toBeGreaterThan(95)
  })

  it.each(SLUGS)('%s keeps every sentence of its text, word for word or as the redesign wrote it', async (slug) => {
    const { container } = await open(slug)
    const places = [...container.querySelectorAll('section, p')].map((element) => flat(element.textContent!))
    const isThere = (sentence: string) => places.some((place) => place.includes(flat(sentence)))
    for (const sentence of before[slug].sentences) {
      const now = (reworded as Record<string, string | string[]>)[sentence]
      expect(isThere(sentence), `${sentence} — word for word`).toBe(!now)
      for (const text of [now ?? []].flat()) expect(isThere(text), text).toBe(true)
    }
  })

  it.each(SLUGS)('%s keeps its links, and every link opens a page or a place that exists', async (slug) => {
    const { container } = await open(slug)
    const links = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href')!)
    expect(before[slug].links.filter((href) => !links.includes(href))).toEqual([])
    expect(links.filter((href) => (href.startsWith('#') ? !container.querySelector(href) : !pages.has(decodeURIComponent(href))))).toEqual([])
  })

  it.each(SLUGS)('%s has one title, a breadcrumb, and only real tables with named columns and rows', async (slug) => {
    await open(slug)
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([GUIDES.find((guide) => guide.slug === slug)!.title])
    expect(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getAllByRole('link').map((a) => a.textContent)).toEqual(['Resources', 'Forms'])
    const tables = screen.getAllByRole('table')
    for (const element of tables) {
      expect(element).toHaveAccessibleName()
      const columns = within(element).getAllByRole('columnheader')
      const [, ...rows] = within(element).getAllByRole('row')
      expect(rows.length).toBeGreaterThan(1)
      for (const r of rows) {
        expect(within(r).getAllByRole('rowheader')).toHaveLength(1)
        expect(within(r).getAllByRole('cell')).toHaveLength(columns.length - 1)
      }
    }
  })

  it('compares the endings of the two kinds of adjective, with the changed part marked', async () => {
    await open('adjectives')
    const endings = 'Adjective endings'
    expect(table(endings).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Form', 'い-adjective: 高い', 'な-adjective: 静かだ'])
    expect(table(endings).getAllByRole('rowheader').map((th) => th.textContent)).toEqual(['Negative', 'Past', 'Past negative', 'Polite', 'Te-form', 'Conditional', 'Provisional'])
    const marked = [...screen.getByRole('table', { name: endings }).querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('mark')].map((mark) => mark.textContent))
    expect(marked).toEqual([['くない', 'ではない'], ['かった', 'った'], ['くなかった', 'ではなかった'], ['です', 'です'], ['くて', 'で'], ['かったら', 'ったら'], ['ければ', 'なら']])
    const [i, na] = row(endings, 'Provisional')
    expect(i).toContain('高ければ')
    expect(na).toContain('静かなら 〜なら, 〜ならば or 〜であれば')
    expect(row('Exceptions and look-alikes', /いい/)[1]).toBe('よくない、よかった、よくて、よければ')
  })

  it('tells the Verb Groups apart, and lists what the irregular verbs do', async () => {
    await open('verb-groups')
    const tell = 'How to tell the Verb Groups apart'
    expect(row(tell, 'Does not end in る')).toEqual(['godan verb', '書く、話す、待つ、飲む'])
    expect(row(tell, /いる or える/)).toEqual(['ichidan verb usually', '食べる、起きる'])
    expect(row('The irregular verbs', /する/)[1]).toBe('しない、します、させる、される、できる')
    expect(row('The irregular verbs', /来る/)[1]).toBe('こない、きます、くれば、こよう')
    expect(row('Small special groups', /Honorific/)[1]).toBe('いらっしゃいます、いらっしゃい but いらっしゃりたい')
  })

  it('shows what romaji becomes', async () => {
    await open('how-to-read')
    expect(row('Typing in romaji', 'kinnyoubi')).toEqual(['きんようび', 'Type nn for ん when a vowel or y comes next'])
    expect(row('The three scripts', /Katakana/)).toEqual(['loan words'])
  })
})

describe('Form map (issue #197)', () => {
  /** The list item of a Form. */
  const item = (slug: string) => document.querySelector(`[aria-labelledby="map"] a[href="/forms/${slug}"]`)!.closest('li')!

  it('has a link to every Form, once, with its Form of 食べる and its name', async () => {
    await open('form-map')
    const links = within(screen.getByRole('region', { name: 'The map, from 食べる' })).getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href')).sort()).toEqual(ALL_FORMS.map((form) => `/forms/${formSlug(form)}`).sort())
    expect(links.filter((a) => !a.querySelector('[lang="ja"]')?.textContent)).toEqual([])
    expect(screen.getByRole('link', { name: '食べませんでした Polite past negative' })).toBeInTheDocument()
  })

  it('puts each Form in the list of the Form that it builds on', async () => {
    await open('form-map')
    for (const form of ALL_FORMS) {
      const above = item(formSlug(form)).parentElement!.closest('li')?.querySelector('a')?.getAttribute('href')
      expect(above, form).toBe(parentForm(form) === 'dictionary' ? undefined : `/forms/${formSlug(parentForm(form))}`)
    }
    expect(item('past').contains(item('conditional'))).toBe(true)
    expect(item('causative').contains(item('causative-passive'))).toBe(true)
  })

  it('marks what changed from the Form above', async () => {
    await open('form-map')
    const marked = (slug: string) => item(slug).querySelector('a mark')!.textContent
    expect(['negative', 'past-negative', 'polite-past-negative', 'progressive', 'causative-passive', 'sonkeigo'].map(marked)).toEqual(['ない', 'かった', 'ませんでした', 'いる', 'られる', '召し上がる'])
  })

  it('shows each kind of step with an example', async () => {
    await open('form-map')
    expect(table('The steps').getAllByRole('row').slice(1).map((r) => r.querySelector('td:last-child')!.textContent)).toEqual([
      '食べなかった → 食べませんでした',
      '食べさせる → 食べさせない',
      '食べない → 食べなかった',
      '食べた → 食べたら',
      '食べて → 食べている',
      '食べさせる → 食べさせられる',
    ])
  })
})
