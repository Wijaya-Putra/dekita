import { act, cleanup, createEvent, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SearchEntry } from './search'

// Next.js puts the URL into useSearchParams, also after history.replaceState and after Back.
const { listeners } = vi.hoisted(() => ({ listeners: new Set<() => void>() }))
vi.mock('next/navigation', async () => {
  const { useSyncExternalStore } = await import('react')
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
  return { useSearchParams: () => new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search, () => '')) }
})

const INDEX: SearchEntry[] = [
  { k: '食べる', w: '食べる', r: 'たべる', m: 'to eat', c: true, g: 'ichidan' },
  { k: '飲む', w: '飲む', r: 'のむ', m: 'to drink', c: true, g: 'godan' },
]

const box = () => screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search the Dictionary' })
const type = (value: string) => fireEvent.change(box(), { target: { value } })
const results = () => {
  const list = screen.queryByRole('list', { name: 'Search results' })
  return list ? within(list).getAllByRole('link').map((link) => link.getAttribute('href')) : []
}
const page = (word: string) => '/dictionary/' + encodeURIComponent(word)

// A new module for each test: the page keeps the index once it has loaded.
let DictionarySearch: typeof import('./DictionarySearch').DictionarySearch
beforeEach(async () => {
  vi.resetModules()
  ;({ DictionarySearch } = await import('./DictionarySearch'))
  window.history.replaceState(null, '', '/dictionary')
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(INDEX))))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('DictionarySearch (issue #76)', () => {
  it('shows each result on one line with the Word, reading, meaning and Verb Group label', async () => {
    render(<DictionarySearch />)
    type('taberu')

    const link = await screen.findByRole('link', { name: /食べる/ })
    expect(link).toHaveAttribute('href', page('食べる'))
    const line = within(link)
    expect(line.getByText('たべる')).toBeInTheDocument()
    expect(line.getByText('to eat')).toBeInTheDocument()
    expect(line.getByText('ichidan verb')).toBeInTheDocument()
  })
})

describe('DictionarySearch with the search text in the URL (issue #196)', () => {
  it('shows the results for the text of the URL when it opens', async () => {
    window.history.replaceState(null, '', '/dictionary?q=%E9%A3%B2%E3%82%80')
    render(<DictionarySearch />)
    expect(box()).toHaveValue('飲む')
    await screen.findByRole('link', { name: /飲む/ })
    expect(results()).toEqual([page('飲む')])
  })

  it('keeps the URL up to date while the learner types, in the same history entry', async () => {
    render(<DictionarySearch />)
    const entries = window.history.length
    type('taber')
    type('taberu')
    await screen.findByRole('link', { name: /食べる/ })
    expect(window.location.search).toBe('?q=taberu')
    expect(box()).toHaveValue('taberu')
    type('')
    expect(window.location.pathname + window.location.search).toBe('/dictionary')
    expect(window.history.length).toBe(entries)
  })

  it('follows the URL when it changes in another way, such as Back or the Dictionary tab', async () => {
    window.history.replaceState(null, '', '/dictionary?q=taberu')
    render(<DictionarySearch />)
    await screen.findByRole('link', { name: /食べる/ })
    const goTo = (url: string) =>
      act(() => {
        window.history.replaceState(null, '', url)
        listeners.forEach((listener) => listener())
      })
    goTo('/dictionary?q=nomu')
    expect(box()).toHaveValue('nomu')
    expect(results()).toEqual([page('飲む')])
    goTo('/dictionary')
    expect(box()).toHaveValue('')
    expect(results()).toEqual([])
  })

  it.each(['?q=', '?q=++'])('opens empty, with no index loaded and a clean URL, after an empty search: %s', (query) => {
    window.history.replaceState(null, '', `/dictionary${query}`)
    render(<DictionarySearch />)
    expect(box()).toHaveValue('')
    expect(fetch).not.toHaveBeenCalled()
    expect(window.location.search).toBe('')
  })

  it('keeps what the learner typed before the scripts loaded', async () => {
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(<DictionarySearch />)
    container.querySelector('input')!.value = 'taberu'
    render(<DictionarySearch />, { container, hydrate: true })
    await screen.findByRole('link', { name: /食べる/ })
    expect(box()).toHaveValue('taberu')
    expect(window.location.search).toBe('?q=taberu')
  })

  it('is a plain GET form in the HTML, so that a search also works before the scripts load; after that, Enter does not load the page again', () => {
    const html = document.createElement('div')
    html.innerHTML = renderToString(<DictionarySearch />)
    const form = html.querySelector('form')!
    expect([form.method, form.getAttribute('action'), form.querySelector('input')!.name]).toEqual(['get', '/dictionary', 'q'])

    render(<DictionarySearch />)
    const submit = createEvent.submit(screen.getByRole('search'))
    fireEvent(screen.getByRole('search'), submit)
    expect(submit.defaultPrevented).toBe(true)
  })
})

describe('DictionarySearch, what the learner can do next (issue #204)', () => {
  const ways = () => screen.queryByRole('table', { name: 'Ways to search' })
  const message = () => screen.getByRole('status').textContent

  it('shows the four ways to search when it is empty, each with an example that is a link, and loads no index', () => {
    render(<DictionarySearch />)
    expect(screen.getByRole('heading', { level: 2, name: 'You can search in four ways' })).toBeInTheDocument()
    const rows = within(ways()!).getAllByRole('row').slice(1)
    expect(rows.map((row) => within(row).getByRole('rowheader').textContent)).toEqual(['Kanji', 'Kana', 'Romaji', 'English'])
    const examples = rows.map((row) => within(row).getByRole('link'))
    expect(examples.map((link) => link.textContent)).toEqual(['食べる', 'たべる', 'taberu', 'eat'])
    expect(examples.map((link) => new URL(link.getAttribute('href')!, 'https://x').searchParams.get('q'))).toEqual(['食べる', 'たべる', 'taberu', 'eat'])
    expect(message()).toBe('')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('shows the results in place of the four ways, and the four ways again when the text is gone', async () => {
    render(<DictionarySearch />)
    type('taberu')
    await waitFor(() => expect(results()).toEqual([page('食べる')]))
    expect(ways()).toBeNull()
    type('')
    expect(ways()).toBeInTheDocument()
    expect(message()).toBe('')
  })

  it('puts the focus into the search box after a key press on an example, which goes away, but opens no phone keyboard after a tap', () => {
    render(<DictionarySearch />)
    const example = screen.getByRole('link', { name: 'eat' })
    example.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(example, { detail: 1 })
    expect(box()).not.toHaveFocus()
    fireEvent.click(example, { detail: 0 })
    expect(box()).toHaveFocus()
  })

  it('says that the Dictionary loads, and then how many results there are', async () => {
    render(<DictionarySearch />)
    fireEvent.focus(box())
    expect(message()).toBe('')
    type('to')
    expect(message()).toBe('Loading the Dictionary…')
    await waitFor(() => expect(message()).toBe('2 results'))
    type('taberu')
    expect(message()).toBe('1 result')
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('says that a long list stops at 50 results', async () => {
    const many = Array.from({ length: 60 }, (_, i) => ({ ...INDEX[0], k: `食べる${i}` }))
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(many))))
    render(<DictionarySearch />)
    type('taberu')
    await waitFor(() => expect(results()).toHaveLength(50))
    expect(message()).toBe('50+ results. These are the first 50.')
  })

  it('says once that the Dictionary did not load, also while the learner types on, and loads it again with "Try again"', async () => {
    const online = fetch
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })))
    render(<DictionarySearch />)
    type('tab')
    const again = await screen.findByRole('button', { name: 'Try again' })
    expect(message()).toBe('The Dictionary did not load.')
    type('taberu')
    fireEvent.focus(box())
    expect(message()).toBe('The Dictionary did not load.')
    expect(fetch).toHaveBeenCalledTimes(1)

    vi.stubGlobal('fetch', online)
    // A key press: the button goes away, so the focus goes to the search box.
    fireEvent.click(again, { detail: 0 })
    expect(message()).toBe('Loading the Dictionary…')
    expect(box()).toHaveFocus()
    await waitFor(() => expect(results()).toEqual([page('食べる')]))
    expect(online).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('helps the learner to go on when there are no results', async () => {
    render(<DictionarySearch />)
    type('食べた')
    await waitFor(() => expect(message()).toBe('No results'))
    expect(screen.getByText(/only verbs and adjectives/)).toHaveTextContent('Search for the dictionary form: 食べる, not 食べた.')
    expect(ways()).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Search results' })).toBeNull()
  })

  it('does not repeat the reading of a Word in kana, and tells two Words with the same spelling and reading apart', async () => {
    const same = { w: '絶える', r: 'たえる', m: 'to die out', c: true, g: 'ichidan' }
    const index: SearchEntry[] = [{ k: '絶える', ...same }, { k: '断える', ...same, n: 'listed as 断える' }, { k: 'マクる', w: 'マクる', r: 'マクる', m: 'to eat at McDonald\'s', c: false, g: 'godan' }]
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(index))))
    render(<DictionarySearch />)
    type('taeru')
    await waitFor(() => expect(results()).toEqual([page('絶える'), page('断える')]))
    const names = () => within(screen.getByRole('list', { name: 'Search results' })).getAllByRole('link').map((link) => link.textContent)
    expect(names()).toEqual(['絶える たえる to die out ichidan verb', '絶える たえる to die out (listed as 断える) ichidan verb'])
    type('eat')
    expect(names()).toEqual(["マクる to eat at McDonald's godan verb"])
  })

  it('keeps the state that Next.js needs for Back in the history entry when the page opens', () => {
    window.history.replaceState({ __NA: true }, '', '/dictionary?q=taberu')
    render(<DictionarySearch />)
    expect(window.history.state).toEqual({ __NA: true })
    cleanup()

    window.history.replaceState({ __NA: true }, '', '/dictionary?q=%20')
    render(<DictionarySearch />)
    expect(window.location.search).toBe('')
    expect(window.history.state).toEqual({ __NA: true })
  })

  it('shows the results at once after Back from a Word page, so that the browser can go to the same place', async () => {
    window.history.replaceState(null, '', '/dictionary?q=taberu')
    const { unmount } = render(<DictionarySearch />)
    await waitFor(() => expect(results()).toEqual([page('食べる')]))
    unmount()
    // Before any effect runs: the browser goes to the old place in the first frame.
    const container = document.createElement('div')
    const root = createRoot(container)
    flushSync(() => root.render(<DictionarySearch />))
    expect(container).toHaveTextContent('to eat')
    act(() => root.unmount())
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('says in the HTML what works with scripts off, and hides there the controls that need them', () => {
    const html = document.createElement('div')
    html.innerHTML = renderToString(<DictionarySearch />)
    const off = document.createElement('div')
    off.innerHTML = html.querySelector('noscript')!.innerHTML
    expect(off).toHaveTextContent('The search needs JavaScript.')
    expect([...off.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/resources'])
    expect(html.querySelector('form')!.closest('[data-needs-scripts]')).not.toBeNull()
    expect(html.querySelector('table')!.closest('[data-needs-scripts]')).not.toBeNull()
  })
})
