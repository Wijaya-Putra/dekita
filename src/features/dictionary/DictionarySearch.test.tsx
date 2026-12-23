import { act, cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DictionarySearch } from './DictionarySearch'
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
const results = () => screen.queryAllByRole('link').map((link) => link.getAttribute('href'))
const page = (word: string) => '/dictionary/' + encodeURIComponent(word)

beforeEach(() => {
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
