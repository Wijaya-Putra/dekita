import { useEffect, useSyncExternalStore, type RefObject } from 'react'

const readUrl = (url: string) => {
  const { searchParams, hash } = new URL(url, 'https://list')
  return { query: searchParams.get('q') ?? '', hash }
}

/** The search text of a list page lives in its URL (/dictionary?q=taberu), so that a link, a reload and Back show the same results. One per page. */
export function searchUrl(path: string) {
  const listeners = new Set<() => void>()
  let lastUrl = path

  /** Tells the page that a link of Next.js changed the URL: the browser has no event for that. */
  const urlChanged = () => listeners.forEach((listener) => listener())

  function subscribe(listener: () => void) {
    listeners.add(listener)
    window.addEventListener('popstate', listener)
    window.addEventListener('hashchange', listener)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('popstate', listener)
      window.removeEventListener('hashchange', listener)
      lastUrl = path
    }
  }

  /** A link to another page changes the URL just before this page goes away, so only a URL of this page counts. */
  function currentUrl() {
    const { pathname, search, hash } = window.location
    if (pathname === path) lastUrl = pathname + search + hash
    return lastUrl
  }

  /** Puts the search text into the URL, in the same history entry. */
  function show(text: string, hash = window.location.hash, state: unknown = null) {
    const params = new URLSearchParams(window.location.search)
    if (text) params.set('q', text)
    else params.delete('q')
    window.history.replaceState(state, '', path + (params.size ? `?${params}` : '') + hash)
    urlChanged()
  }

  /** The search text and the hash of the URL. box: the search box, which can hold a text before the scripts load. */
  function useSearch(box: RefObject<HTMLInputElement | null>) {
    const url = useSyncExternalStore(subscribe, currentUrl, () => path)
    useEffect(() => {
      // What the learner typed before the scripts loaded wins over the link. A blank search is no search.
      const typed = box.current!.value || readUrl(currentUrl()).query
      const text = typed.trim() ? typed : ''
      // Next.js adds its state for Back only to later changes, so this one must keep the state of the entry.
      if ((text || null) !== new URLSearchParams(window.location.search).get('q')) show(text, window.location.hash, window.history.state)
    }, [box])
    return readUrl(url)
  }

  return { useSearch, show, urlChanged }
}
