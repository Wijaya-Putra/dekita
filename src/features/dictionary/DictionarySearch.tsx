'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import { GROUP_HIGHLIGHTS, GROUP_LABELS } from '@/engine'
import { wordPath } from '@/lib/site'
import { MAX_RESULTS, searchWords, type SearchEntry } from './search'

const INDEX_URL = '/dictionary/search-index.json'

/** The /dictionary search. The index of every Word (a few MB) loads only when the learner starts to use the search box. */
export function DictionarySearch() {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState<SearchEntry[] | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  function loadIndex() {
    if (index || status === 'loading') return
    setStatus('loading')
    fetch(INDEX_URL)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((entries: SearchEntry[]) => {
        setIndex(entries)
        setStatus('idle')
      })
      .catch(() => setStatus('error'))
  }

  const results = useMemo(() => (index ? searchWords(index, query) : []), [index, query])

  return (
    <div className="space-y-4">
      <Input
        type="search"
        aria-label="Search the Dictionary"
        placeholder="食べる, たべる, taberu or eat"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="h-12 text-lg md:text-lg"
        value={query}
        onFocus={loadIndex}
        onChange={(e) => {
          setQuery(e.target.value)
          loadIndex()
        }}
      />
      <div aria-live="polite" className="text-muted-foreground text-sm">
        {status === 'loading' && 'Loading the search index…'}
        {status === 'error' && (
          <>
            The search index did not load.{' '}
            <button type="button" className="underline underline-offset-4" onClick={loadIndex}>
              Try again
            </button>
          </>
        )}
        {index && query.trim() && `${results.length === MAX_RESULTS ? `${MAX_RESULTS}+` : results.length} results`}
      </div>
      {/* Like the index of a paper dictionary: one line per Word. */}
      <ul aria-label="Search results" className="divide-y border-y empty:hidden">
        {results.map((entry) => (
          <li key={entry.k}>
            <Link href={wordPath(entry.k)} className="hover:bg-accent flex items-baseline gap-3 overflow-hidden px-2 py-2 focus-visible:-outline-offset-3">
              <span className="jp-text shrink-0 text-lg font-semibold" lang="ja">
                {entry.w}
              </span>
              <span className="jp-text text-muted-foreground min-w-0 shrink truncate" lang="ja">
                {entry.r}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{entry.m}</span>
              {/* The label is visible text too, so that the color is never the only signal. */}
              <span className="shrink-0 rounded-sm px-1.5 text-xs" style={{ backgroundColor: GROUP_HIGHLIGHTS[entry.g] }}>
                {GROUP_LABELS[entry.g] ?? entry.g}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
