'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { memo, Suspense, useDeferredValue, useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import { GroupLabel } from '@/components/ui/group-label'
import { Input } from '@/components/ui/input'
import { MixedText } from '@/components/ui/mixed-text'
import { wordPath } from '@/lib/site'
import { cn } from '@/lib/utils'
import { MAX_RESULTS, searchWords, type SearchEntry } from './search'

const PATH = '/dictionary'
const INDEX_URL = '/dictionary/search-index.json'

const listeners = new Set<() => void>()
const urlChanged = () => listeners.forEach((listener) => listener())
let lastText = ''
function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
    lastText = ''
  }
}
/** The search text in the URL: /dictionary?q=taberu. A link to a Word changes the URL just before this page goes away, so only a URL of this page counts. */
function textInUrl() {
  if (window.location.pathname === PATH) lastText = new URLSearchParams(window.location.search).get('q') ?? ''
  return lastText
}

/** Puts the search text into the URL, in the same history entry. */
function showInUrl(text: string, state: unknown = null) {
  const params = new URLSearchParams(window.location.search)
  if (text) params.set('q', text)
  else params.delete('q')
  window.history.replaceState(state, '', PATH + (params.size ? `?${params}` : ''))
  urlChanged()
}

/** Tells the page that a link changed the URL. It renders nothing, so its Suspense boundary keeps nothing out of the static HTML. */
function UrlListener() {
  const search = useSearchParams().toString()
  useEffect(() => urlChanged(), [search])
  return null
}

/** Kept after the learner leaves the page: Back then shows the results at once, and the browser finds the old place in them. */
let loadedIndex: SearchEntry[] | null = null

/** Runs while the browser reads the HTML, so that a shared link does not show the four ways for a moment. */
const HIDE_WAYS = `if(new URLSearchParams(location.search).get('q')?.trim())document.querySelector('[data-ways]').style.display='none'`

/** The /dictionary search. The index of every Word (a few MB) loads only when there is a text to search for, or the learner goes to the search box. */
export function DictionarySearch() {
  const query = useSyncExternalStore(subscribe, textInUrl, () => '')
  // Deferred, so that a slow phone shows each letter first and drops the results of a text that has already changed.
  const text = useDeferredValue(query).trim()
  const [index, setIndex] = useState(loadedIndex)
  const [failed, setFailed] = useState(false)
  const loading = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function loadIndex() {
    loading.current = true
    fetch(INDEX_URL)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((entries: SearchEntry[]) => {
        loadedIndex = entries
        setIndex(entries)
      })
      .catch(() => setFailed(true))
      .finally(() => (loading.current = false))
  }
  /** After a failure only the learner starts it again, or each letter would send a request. */
  const loadOnce = () => {
    if (!index && !failed && !loading.current) loadIndex()
  }

  const open = useEffectEvent(() => {
    // What the learner typed before the scripts loaded wins over the link. A blank search from the landing page is no search.
    const typed = inputRef.current!.value || textInUrl()
    const start = typed.trim() ? typed : ''
    // Next.js adds its state for Back only to later changes, so this one must keep the state of the entry.
    if ((start || null) !== new URLSearchParams(window.location.search).get('q')) showInUrl(start, window.history.state)
  })
  useEffect(() => open(), [])
  const load = useEffectEvent(loadOnce)
  useEffect(() => {
    if (text) load()
  }, [text])

  /** The control goes away, so a key press needs a new place for the focus. A tap does not, and there it would open the phone keyboard. */
  const focusBox = (e: MouseEvent) => {
    if (e.detail === 0) inputRef.current!.focus()
  }

  const results = useMemo(() => (index ? searchWords(index, text) : []), [index, text])
  const nothingFound = !!text && !!index && !results.length

  return (
    <>
      <Suspense>
        <UrlListener />
      </Suspense>
      {/* A plain GET form until the scripts load. After that, the results are there without Enter. */}
      <form data-needs-scripts role="search" action={PATH} className="mt-4.5 max-w-160" onSubmit={(e) => e.preventDefault()}>
        <Input
          ref={inputRef}
          type="search"
          name="q"
          maxLength={100}
          aria-label="Search the Dictionary"
          placeholder="食べる, たべる, taberu or eat"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="h-14 rounded-md border-2 px-4.5 text-xl md:text-xl"
          value={query}
          onFocus={loadOnce}
          onChange={(e) => showInUrl(e.target.value)}
        />
      </form>
      <noscript>
        <style>{'[data-needs-scripts]{display:none!important}'}</style>
        <p className="text-17 mt-3 leading-[1.65]">
          The search needs JavaScript. Without it, you can still read every Word page, and the Forms, Particles and Grammar Patterns in{' '}
          <a href="/resources" className="underline underline-offset-4">
            Resources
          </a>
          .
        </p>
      </noscript>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p role="status" className="text-muted-foreground">
          {failed ? 'The Dictionary did not load.' : text && (index ? countText(results.length) : 'Loading the Dictionary…')}
        </p>
        {failed && (
          <Button
            type="button"
            variant="outline"
            onClick={(e) => {
              setFailed(false)
              loadIndex()
              focusBox(e)
            }}
          >
            Try again
          </Button>
        )}
      </div>
      {results.length > 0 && <Results results={results} />}
      {nothingFound && (
        <p className="text-17 mt-2 max-w-[68ch] leading-[1.65] text-pretty">
          <MixedText text="The Dictionary has only verbs and adjectives. Search for the dictionary form: 食べる, not 食べた." />
        </p>
      )}
      {(!text || nothingFound) && <WaysToSearch onExample={focusBox} />}
      <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: HIDE_WAYS }} />
    </>
  )
}

function countText(count: number): string {
  if (!count) return 'No results'
  if (count === MAX_RESULTS) return `${MAX_RESULTS}+ results. These are the first ${MAX_RESULTS}.`
  return `${count} ${count === 1 ? 'result' : 'results'}`
}

const Results = memo(function Results({ results }: { results: SearchEntry[] }) {
  return (
    <ul aria-label="Search results" className="mt-2 divide-y border-y">
      {results.map(({ k, w, r, m, g, n }) => (
        <li key={k}>
          {/* No prefetch: the list changes with each letter, and a rare Word is built on its first request (ADR 0004). */}
          <Link
            href={wordPath(k)}
            prefetch={false}
            className="hover:bg-row-hover -mx-2 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 rounded-sm px-2 py-2.5 leading-normal md:grid-cols-[150px_170px_minmax(0,1fr)_auto] md:gap-x-4"
          >
            <span className="break-keep wrap-anywhere md:contents" lang="ja">
              <b className="mr-3 text-xl leading-normal md:mr-0">{w}</b>
              {r !== w && <span className="text-muted-foreground inline-block leading-normal"> {r}</span>}
            </span>{' '}
            <span className="col-span-2 row-start-2 md:col-span-1 md:col-start-3 md:row-start-1">
              {m}
              {n && (
                <span className="text-muted-foreground">
                  {' '}
                  (<MixedText text={n} />)
                </span>
              )}
            </span>{' '}
            <span className="md:col-start-4">
              <GroupLabel group={g} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
})

const WAYS: Array<{ by: string; example: string; ja?: boolean }> = [
  { by: 'Kanji', example: '食べる', ja: true },
  { by: 'Kana', example: 'たべる', ja: true },
  { by: 'Romaji', example: 'taberu' },
  { by: 'English', example: 'eat' },
]

/** What the learner can type, each with an example to try. */
function WaysToSearch({ onExample }: { onExample: (e: MouseEvent) => void }) {
  return (
    <section data-needs-scripts data-ways suppressHydrationWarning aria-labelledby="ways" className="mt-8 max-w-160">
      <h2 id="ways" className="mb-3 text-xl leading-[1.4] font-extrabold">
        You can search in four ways
      </h2>
      <table aria-label="Ways to search" className="w-full table-fixed text-left leading-[1.6]">
        <thead className="text-muted-foreground text-sm">
          <tr className="border-b">
            <th scope="col" className="w-2/5 pb-2.75 font-semibold">
              Search by
            </th>
            <th scope="col" className="pb-2.75 font-semibold">
              Example
            </th>
          </tr>
        </thead>
        <tbody>
          {WAYS.map(({ by, example, ja }) => (
            <tr key={by} className="border-b">
              <th scope="row">{by}</th>
              <td>
                <Link
                  href={`${PATH}?${new URLSearchParams({ q: example })}`}
                  prefetch={false}
                  lang={ja ? 'ja' : undefined}
                  className={cn('hover:text-blue-ink inline-flex min-h-12 items-center rounded-xs underline decoration-1 underline-offset-4', ja && 'text-19 font-medium')}
                  onClick={onExample}
                >
                  {example}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
