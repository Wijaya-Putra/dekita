'use client'
import Link from 'next/link'
import { Fragment, memo, useDeferredValue, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { MixedText } from '@/components/ui/mixed-text'
import type { Level } from './grammarData'
import type { GrammarRow, LevelRows } from './listRows'

const PATH = '/grammar'

/**
 * What the list shows is in the URL: /grammar?q=te searches, /grammar#n3 shows N3, and /grammar#n3-ka goes to a kana row
 * of it. The JLPT Level is in the hash, so that every link opens the same static page.
 */
const LEVEL_IN_HASH = /^#(n[1-5])(-|$)/
const readUrl = (url: string) => {
  const { searchParams, hash } = new URL(url, 'https://list')
  return { query: searchParams.get('q') ?? '', linkedLevel: LEVEL_IN_HASH.exec(hash)?.[1] }
}

const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  window.addEventListener('hashchange', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
    window.removeEventListener('hashchange', listener)
  }
}
let lastUrl = PATH
/** Back to another page changes the URL just before this list goes away, so only a URL of this page counts. */
const currentUrl = () => {
  const { pathname, search, hash } = window.location
  if (pathname === PATH) lastUrl = pathname + search + hash
  return lastUrl
}

/** Shows a search or a JLPT Level, in the same history entry. */
function show(query: string, hash = window.location.hash) {
  window.history.replaceState(null, '', PATH + (query ? `?${new URLSearchParams({ q: query })}` : '') + hash)
  listeners.forEach((listener) => listener())
}

/**
 * Runs while the browser reads the HTML: the JLPT Level of the URL shows from the first paint, and the browser can scroll
 * to its kana row. See "Preventing flash before hydration" in the Next.js docs.
 */
const SHOW_LEVEL_OF_URL = `{const l=${LEVEL_IN_HASH}.exec(location.hash)?.[1],q=new URLSearchParams(location.search).get('q')?.trim();if(l||q){for(const s of document.querySelectorAll('[data-level]'))s.style.display=!q&&s.dataset.level===l?'':'none';for(const b of document.querySelectorAll('button[data-choose]'))b.ariaPressed=!q&&b.dataset.choose===l}}`

/** The /grammar list: one JLPT Level at a time in kana order, and a search over every JLPT Level. */
export function GrammarList({ levels }: { levels: LevelRows[] }) {
  const { query, linkedLevel = levels[0].level.toLowerCase() } = readUrl(useSyncExternalStore(subscribe, currentUrl, () => PATH))
  // One letter can find 500 Grammar Patterns. Deferred, so that a slow phone shows the letter first and drops the results of a text that has already changed.
  const text = useDeferredValue(query).trim()
  // A search shows every JLPT Level, so none is chosen while it runs.
  const isShown = (level: Level) => !text && level.toLowerCase() === linkedLevel

  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    // What the learner typed before the scripts loaded wins over the link.
    const typed = inputRef.current!.value
    if (typed) show(typed)
  }, [])

  return (
    <>
      <div data-needs-scripts className="mt-5.5 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="JLPT Level" className="flex flex-wrap gap-2">
          {levels.map(({ level, count }) => (
            <button
              key={level}
              type="button"
              data-choose={level.toLowerCase()}
              aria-label={`${level}, ${count} Grammar Patterns`}
              aria-pressed={isShown(level)}
              suppressHydrationWarning
              onClick={() => show('', `#${level.toLowerCase()}`)}
              className="group text-15 bg-background shadow-raised-sm hover:border-blue-ink aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground min-h-11 rounded-sm border-2 px-3.5 font-bold active:translate-y-0.75 active:shadow-none aria-pressed:translate-y-0 aria-pressed:shadow-none"
            >
              {level} <span className="text-muted-foreground group-aria-pressed:text-on-ink-soft font-medium">{count}</span>
            </button>
          ))}
        </div>
        {/* A plain GET form until the scripts load. After that, the results are there without Enter. */}
        <form role="search" action={PATH} className="w-full md:w-80" onSubmit={(e) => e.preventDefault()}>
          <Input
            ref={inputRef}
            type="search"
            name="q"
            maxLength={100}
            aria-label="Search Grammar Patterns"
            placeholder="Search もいい, after, te-form…"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="px-3.5 md:text-base"
            value={query}
            onChange={(e) => show(e.target.value)}
          />
        </form>
      </div>
      {levels.map((rows) => (
        <LevelSection key={rows.level} {...rows} shown={isShown(rows.level)} />
      ))}
      <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SHOW_LEVEL_OF_URL }} />
      <noscript>
        <style>{'[data-level]{display:block!important}[data-needs-scripts]{display:none!important}'}</style>
      </noscript>
      <SearchResults levels={levels} text={text} />
    </>
  )
}

/**
 * Every JLPT Level is in the HTML, so that search engines find a link to each Grammar Pattern. `display: none` keeps the
 * hidden ones from the keyboard and from screen readers. With scripts off, all of them show, each with its heading.
 */
const LevelSection = memo(function LevelSection({ level, kanaRows, shown }: LevelRows & { shown: boolean }) {
  const idOf = (key: string) => `${level.toLowerCase()}-${key}`
  return (
    <section aria-label={`JLPT ${level}`} data-level={level.toLowerCase()} style={shown ? undefined : { display: 'none' }} suppressHydrationWarning>
      <noscript>
        <h2 className="mt-11 text-xl font-extrabold">JLPT {level}</h2>
      </noscript>
      <nav aria-label="Jump to a kana row" className="text-muted-foreground mt-5 flex flex-wrap items-center gap-1 text-sm">
        <span aria-hidden>Jump to</span>
        {kanaRows.map(({ key, kana }) => (
          // A plain <a href="#…"> would leave the Next.js router without a state for its history entry: Back from a Grammar Pattern then changes only the URL.
          <Link
            key={key}
            href={`#${idOf(key)}`}
            prefetch={false}
            // The router scrolls but leaves the focus on this link; the next Tab must go to the row.
            onClick={() => document.getElementById(idOf(key))?.focus({ preventScroll: true })}
            lang="ja"
            className="text-blue-ink hover:bg-slot inline-flex size-11 items-center justify-center rounded-sm text-lg font-bold"
          >
            {kana}
          </Link>
        ))}
      </nav>
      {kanaRows.map(({ key, kana, patterns }) => (
        <RowGroup key={key} id={idOf(key)} title={<span lang="ja">{kana}</span>} rows={patterns} />
      ))}
    </section>
  )
})

/** The Grammar Patterns of every JLPT Level that have the text in their Japanese, romaji, meaning or structure. */
function SearchResults({ levels, text }: { levels: LevelRows[]; text: string }) {
  const wanted = text.toLowerCase()
  const found = (text ? levels : [])
    .map(({ level, kanaRows }) => ({
      level,
      rows: kanaRows.flatMap(({ patterns }) => patterns).filter((row) => [row.pattern, row.meaning, row.search].join('\n').toLowerCase().includes(wanted)),
    }))
    .filter(({ rows }) => rows.length > 0)
  const count = found.reduce((sum, { rows }) => sum + rows.length, 0)
  return (
    <>
      <p role="status" className="text-muted-foreground mt-5 empty:mt-0">
        {text && (count ? `${count} Grammar ${count === 1 ? 'Pattern' : 'Patterns'} in all JLPT Levels` : `No Grammar Pattern matches “${text}”.`)}
      </p>
      {found.map(({ level, rows }) => (
        <RowGroup key={level} id={`found-${level.toLowerCase()}`} title={level} rows={rows} />
      ))}
    </>
  )
}

/** The patterns of one kana row, or of one JLPT Level in the results of a search. */
function RowGroup({ id, title, rows }: { id: string; title: ReactNode; rows: GrammarRow[] }) {
  return (
    <section aria-labelledby={id} className="border-foreground mt-7 border-t-2 md:grid md:grid-cols-[56px_minmax(0,1fr)] md:gap-4">
      <h2 id={id} tabIndex={-1} className="text-26 self-start pt-2 leading-normal font-extrabold">
        {title}
      </h2>
      <ul className="divide-y">
        {rows.map((row) => (
          <PatternRow key={row.slug} {...row} />
        ))}
      </ul>
    </section>
  )
}

/** "〜か（question）" → 〜か, with "question" as its note. */
const NOTE = /（([a-z].*)）$/
/** The meaning up to the first ";" outside brackets, and the rest of it. */
const MEANING = /^((?:\([^)]*\)|[^;(])*)(.*)$/

function PatternRow({ slug, pattern, meaning, structure, more }: GrammarRow) {
  const note = NOTE.exec(pattern)?.[1]
  const alternatives = pattern.replace(NOTE, '').split(' / ')
  const [, first, rest] = MEANING.exec(meaning)!
  return (
    <li>
      <Link
        href={`/grammar/${slug}`}
        className="hover:bg-row-hover grid items-baseline gap-x-6 rounded-sm px-2 py-2.75 leading-normal md:grid-cols-[minmax(0,230px)_minmax(0,1fr)_minmax(0,236px)]"
      >
        <span>
          <b lang="ja" className="text-19 leading-normal">
            {alternatives.map((alternative, i) => (
              <Fragment key={alternative}>
                {i > 0 && ' / '}
                <span className="whitespace-nowrap">{alternative}</span>
              </Fragment>
            ))}
          </b>
          {note && <small className="text-muted-foreground text-13 font-medium whitespace-nowrap"> {note}</small>}
        </span>{' '}
        <span>
          <MixedText text={first} />
          {rest && (
            <span className="text-muted-foreground">
              <MixedText text={rest} />
            </span>
          )}
        </span>{' '}
        <span className="text-muted-foreground text-sm leading-[1.6] break-keep wrap-anywhere">
          {structure.map(({ text, slot }, i) => (
            <span key={i}>
              {i > 0 && ' + '}
              <b lang={slot ? undefined : 'ja'} className={slot ? 'text-blue-ink font-semibold' : 'text-pattern-words-foreground'}>
                {text}
              </b>
            </span>
          ))}
          {more > 0 && ` ·\u00a0${more}\u00a0more`}
        </span>
      </Link>
    </li>
  )
}
