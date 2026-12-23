import { act, cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import GrammarPage from '../../../app/grammar/page'
import { GRAMMAR_PATTERNS, patternsOfLevel, structureRows } from './grammarData'

beforeEach(() => window.history.replaceState(null, '', '/grammar'))
afterEach(cleanup)

const level = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) })
const search = () => screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search Grammar Patterns' })
const type = (value: string) => fireEvent.change(search(), { target: { value } })
/** The links of the shown Grammar Patterns, without the hidden JLPT Levels. Faster than a role query over all 526. */
function rows() {
  const known = new Map<Element, boolean>()
  const isShown = (element: Element | null): boolean => {
    if (!element) return true
    if (!known.has(element)) known.set(element, getComputedStyle(element).display !== 'none' && isShown(element.parentElement))
    return known.get(element)!
  }
  return [...document.querySelectorAll<HTMLAnchorElement>('a[href^="/grammar/"]')].filter(isShown)
}
const slugs = () => rows().map((a) => a.getAttribute('href')!.replace('/grammar/', ''))
const row = (slug: string) => rows().find((a) => a.getAttribute('href') === `/grammar/${slug}`)
const jumps = () => within(screen.getByRole('navigation', { name: 'Jump to a kana row' })).getAllByRole('link')
const slugsOfLevel = (name: 'N5' | 'N4' | 'N3' | 'N2' | 'N1') => patternsOfLevel(name).map((p) => p.slug).sort()

describe('the Grammar list (issue #203)', () => {
  it('shows one JLPT Level at a time, N5 first, with the number of Grammar Patterns on each level button', () => {
    render(<GrammarPage />)
    const buttons = within(screen.getByRole('group', { name: 'JLPT Level' })).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['N5 81', 'N4 98', 'N3 101', 'N2 123', 'N1 123'])
    expect(buttons[0]).toHaveAccessibleName('N5, 81 Grammar Patterns')
    expect(level('N5')).toHaveAttribute('aria-pressed', 'true')
    expect(slugs().sort()).toEqual(slugsOfLevel('N5'))

    fireEvent.click(level('N4'))
    expect(level('N4')).toHaveAttribute('aria-pressed', 'true')
    expect(level('N5')).toHaveAttribute('aria-pressed', 'false')
    expect(slugs().sort()).toEqual(slugsOfLevel('N4'))
  })

  it('has a link to every Grammar Pattern in the HTML, once each', () => {
    const html = document.createElement('div')
    html.innerHTML = renderToString(<GrammarPage />)
    const links = [...html.querySelectorAll('a[href^="/grammar/"]')].map((a) => a.getAttribute('href'))
    expect(links).toHaveLength(526)
    expect(links.sort()).toEqual(GRAMMAR_PATTERNS.map((p) => `/grammar/${p.slug}`).sort())
  })

  it('groups the patterns by kana row, a kanji in the row of its reading', () => {
    render(<GrammarPage />)
    fireEvent.click(level('N3'))
    const a = within(screen.getByRole('region', { name: 'あ' }))
    expect(a.getAllByRole('link').map((link) => link.querySelector('[lang=ja]')!.textContent)).toEqual(['〜合う', '〜一方だ', '〜一方で', '〜うちに', '〜おかげで'])
    expect(within(screen.getByRole('region', { name: 'か' })).getByRole('link', { name: /^〜がち/ })).toHaveAttribute('href', '/grammar/gachi')
    expect(within(screen.getByRole('region', { name: 'は' })).getByRole('link', { name: /^〜ぶり/ })).toBeInTheDocument()
  })

  it('jumps only to the kana rows of the shown JLPT Level', () => {
    render(<GrammarPage />)
    expect(jumps().map((a) => a.textContent)).toEqual(['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'わ'])
    for (const name of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      fireEvent.click(level(name))
      const targets = jumps().map((a) => document.querySelector(a.getAttribute('href')!)?.textContent)
      expect(targets).toEqual(jumps().map((a) => a.textContent))
      expect(targets).toEqual(screen.getAllByRole('heading', { level: 2 }).map((h2) => h2.textContent))
    }
  })

  it('moves the focus to the kana row, so that the next Tab goes to its first Grammar Pattern', () => {
    render(<GrammarPage />)
    fireEvent.click(jumps().find((a) => a.textContent === 'ま')!)
    expect(screen.getByRole('heading', { name: 'ま' })).toHaveFocus()
  })

  it('shows the pattern, its note, its meaning, the first structure and the number of other structures', () => {
    render(<GrammarPage />)
    expect(row('te-mo-ii')).toHaveTextContent(/^〜てもいい may; it's okay to Verb te-form \+ もいい$/)
    expect(row('ka-question')).toHaveTextContent(/^〜か question \(question marker\)/)
    expect(row('ato-de')).toHaveTextContent(/^〜後で after \(doing\); after \(an event\) Verb ta-form \+ 後で · 1 more$/)
    for (const name of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      fireEvent.click(level(name))
      for (const link of rows()) {
        const structures = structureRows(GRAMMAR_PATTERNS.find((p) => `/grammar/${p.slug}` === link.getAttribute('href'))!.formation)
        const more = structures.length > 1 ? ` ·\u00a0${structures.length - 1}\u00a0more` : ''
        expect(link.textContent!.endsWith(` ${structures[0].map((block) => block.text).join(' + ')}${more}`), link.textContent!).toBe(true)
      }
    }
  })
})

describe('the search of the Grammar list (issue #203)', () => {
  it('looks through every JLPT Level, and shows the results by JLPT Level', () => {
    render(<GrammarPage />)
    type('もいい')
    expect(slugs()).toEqual(['te-mo-ii', 'nakute-mo-ii'])
    type('te-form')
    expect(screen.getAllByRole('heading', { level: 2 }).map((h2) => h2.textContent)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1'])
    // No JLPT Level is chosen and there is no kana row to jump to while a search runs.
    expect(screen.queryByRole('button', { pressed: true })).toBeNull()
    expect(screen.queryByRole('navigation', { name: 'Jump to a kana row' })).toBeNull()
  })

  it('takes no notice of capitals, or of spaces around the text', () => {
    render(<GrammarPage />)
    type('te mo ii')
    const found = slugs()
    expect(found).toContain('te-mo-ii')
    type('  TE MO II ')
    expect(slugs()).toEqual(found)
  })

  it('says how many it found, and when nothing matches', () => {
    render(<GrammarPage />)
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    type('もいい')
    expect(status).toHaveTextContent('2 Grammar Patterns in all JLPT Levels')
    type('ippou da')
    expect(status).toHaveTextContent('1 Grammar Pattern in all JLPT Levels')
    type('zzz ')
    expect(status).toHaveTextContent('No Grammar Pattern matches “zzz”.')
    expect(rows()).toEqual([])
  })

  it('ends when the learner chooses a JLPT Level or clears the text', () => {
    render(<GrammarPage />)
    type('もいい')
    fireEvent.click(level('N3'))
    expect(search()).toHaveValue('')
    expect(slugs().sort()).toEqual(slugsOfLevel('N3'))
    type('もいい')
    type('')
    expect(level('N3')).toHaveAttribute('aria-pressed', 'true')
    expect(slugs().sort()).toEqual(slugsOfLevel('N3'))
  })
})

describe('the URL of the Grammar list (issue #203)', () => {
  const url = () => window.location.pathname + window.location.search + window.location.hash
  const open = (path: string) => window.history.replaceState(null, '', path)
  /** The page as it comes from the server, before the scripts of the page load. */
  function serverPage() {
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(<GrammarPage />)
    return container
  }

  it.each(['/grammar#n3', '/grammar#n3-ka'])('opens the JLPT Level of the link %s', (path) => {
    open(path)
    render(<GrammarPage />)
    expect(level('N3')).toHaveAttribute('aria-pressed', 'true')
    expect(slugs().sort()).toEqual(slugsOfLevel('N3'))
    expect(url()).toBe(path)
  })

  it('opens the results of a link with a search text', () => {
    open('/grammar?q=%E3%82%82%E3%81%84%E3%81%84#n4')
    render(<GrammarPage />)
    expect(search()).toHaveValue('もいい')
    expect(slugs()).toEqual(['te-mo-ii', 'nakute-mo-ii'])
  })

  it('keeps the JLPT Level and the search text in the URL, in the same history entry', () => {
    render(<GrammarPage />)
    const entries = window.history.length
    expect(url()).toBe('/grammar')
    fireEvent.click(level('N2'))
    expect(url()).toBe('/grammar#n2')
    type('te mo')
    expect(url()).toBe('/grammar?q=te+mo#n2')
    type('')
    expect(url()).toBe('/grammar#n2')
    type('te')
    fireEvent.click(level('N1'))
    expect(url()).toBe('/grammar#n1')
    expect(window.history.length).toBe(entries)
  })

  it('keeps the state that Next.js needs for Back when the learner typed before the scripts loaded (issue #205)', () => {
    window.history.replaceState({ __NA: true }, '', '/grammar#n3')
    const container = serverPage()
    container.querySelector('input')!.value = 'もいい'
    render(<GrammarPage />, { container, hydrate: true })
    expect(slugs()).toEqual(['te-mo-ii', 'nakute-mo-ii'])
    expect(url()).toBe('/grammar?q=%E3%82%82%E3%81%84%E3%81%84#n3')
    expect(window.history.state).toEqual({ __NA: true })
  })

  it('opens without the last search when the learner comes from another page (issue #205)', () => {
    open('/grammar?q=zzz')
    render(<GrammarPage />)
    cleanup()
    // Next.js renders the page before it changes the URL.
    open('/resources')
    render(<GrammarPage />)
    expect(search()).toHaveValue('')
  })

  it('follows Back and Forward', () => {
    render(<GrammarPage />)
    const goTo = (path: string) =>
      act(() => {
        open(path)
        window.dispatchEvent(new PopStateEvent('popstate'))
      })
    goTo('/grammar#n4-sa')
    expect(slugs().sort()).toEqual(slugsOfLevel('N4'))
    goTo('/grammar?q=zzz')
    expect(search()).toHaveValue('zzz')
    goTo('/grammar')
    expect(search()).toHaveValue('')
    expect(slugs().sort()).toEqual(slugsOfLevel('N5'))
    // The next page of the site is not a link to a JLPT Level.
    fireEvent.click(level('N2'))
    goTo('/resources')
    expect(slugs().sort()).toEqual(slugsOfLevel('N2'))
  })

  it.each<[path: string, expected: string[], pressed: string[]]>([
    ['/grammar', slugsOfLevel('N5'), ['N5 81']],
    ['/grammar#n2-ka', slugsOfLevel('N2'), ['N2 123']],
    ['/grammar#something', slugsOfLevel('N5'), ['N5 81']],
    // The results need the scripts, so no other list shows in their place.
    ['/grammar?q=te#n2', [], []],
  ])('shows the right JLPT Level of %s before the scripts of the page load', (path, expected, pressed) => {
    open(path)
    const page = serverPage()
    for (const script of page.querySelectorAll('script:not([type="application/ld+json"])')) window.eval(script.textContent!)
    expect(slugs().sort()).toEqual(expected)
    expect([...page.querySelectorAll('button[aria-pressed=true]')].map((button) => button.textContent)).toEqual(pressed)
    page.remove()
  })

  it('keeps what the learner typed before the scripts loaded', () => {
    const container = serverPage()
    const form = container.querySelector('form')!
    expect([form.method, form.getAttribute('action'), form.querySelector('input')!.name]).toEqual(['get', '/grammar', 'q'])
    form.querySelector('input')!.value = 'もいい'
    render(<GrammarPage />, { container, hydrate: true })
    expect(search()).toHaveValue('もいい')
    expect(slugs()).toEqual(['te-mo-ii', 'nakute-mo-ii'])
    expect(window.location.search).toBe(`?q=${encodeURIComponent('もいい')}`)
  })

  it('does not load the page again on Enter', () => {
    render(<GrammarPage />)
    const submit = createEvent.submit(screen.getByRole('search'))
    fireEvent(screen.getByRole('search'), submit)
    expect(submit.defaultPrevented).toBe(true)
  })
})
