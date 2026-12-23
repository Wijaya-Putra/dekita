'use client'
import { useState } from 'react'
import { CardLink } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { BLOCK_STYLES } from './blockStyles'
import type { Level, StructureBlock } from './grammarData'

/** One row of the Grammar list: what the client needs of a Grammar Pattern. */
export interface GrammarRow {
  slug: string
  pattern: string
  meaning: string
  level: Level
  /** The blocks of the first alternative of the formation. */
  blocks: StructureBlock[]
  moreAlternatives: number
  /** The lower-case text that the search looks in. */
  search: string
}

/** The /grammar list: one JLPT Level at a time, and a search over every JLPT Level. */
export function GrammarList({ rows, levels }: { rows: GrammarRow[]; levels: readonly Level[] }) {
  const [level, setLevel] = useState<Level>(levels[0])
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = q ? rows.filter((row) => row.search.includes(q)) : rows.filter((row) => row.level === level)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="JLPT Level" className="flex flex-wrap gap-2">
          {levels.map((option) => (
            <button
              key={option}
              type="button"
              // A search shows every JLPT Level, so no Level is chosen while it runs.
              aria-pressed={!q && option === level}
              onClick={() => {
                setLevel(option)
                setQuery('')
              }}
              className={cn(
                'min-h-11 rounded-md border-2 px-4 text-sm font-bold',
                !q && option === level ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground bg-background',
              )}
            >
              {option} · {rows.filter((row) => row.level === option).length}
            </button>
          ))}
        </div>
        <Input
          type="search"
          aria-label="Search Grammar Patterns"
          placeholder="Search もいい, after, te-form…"
          autoComplete="off"
          spellCheck={false}
          className="h-11 sm:w-80"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p aria-live="polite" className="text-muted-foreground text-sm">
        {q ? (shown.length ? `${shown.length} Grammar Patterns in every JLPT Level` : `No Grammar Pattern matches “${query.trim()}”.`) : `JLPT ${level} (est.)`}
      </p>
      <ul aria-label="Grammar Patterns" className="space-y-3">
        {shown.map((row) => (
          <li key={row.slug}>
            <CardLink
              href={`/grammar/${row.slug}`}
              // The blocks are a visual aid; the name and meaning make a short, clear link name.
              aria-label={`${row.pattern}: ${row.meaning}`}
              className="shadow-raised-sm flex flex-wrap items-baseline gap-x-2.5 gap-y-2 px-4 py-3"
            >
              <span className="flex basis-full flex-wrap items-center gap-1.5">
                {row.blocks.map((block, i) => (
                  <span key={i} className="contents">
                    {i > 0 && <span className="text-input font-bold"> + </span>}
                    <span lang={block.kind === 'slot' ? undefined : 'ja'} className={cn('rounded-sm px-2 py-0.5 font-bold', BLOCK_STYLES[block.kind].className)}>
                      {block.text}
                    </span>
                  </span>
                ))}
                {row.moreAlternatives > 0 && <span className="text-muted-foreground text-xs"> +{row.moreAlternatives} more</span>}
              </span>{' '}
              <span data-pattern lang="ja" className="text-muted-foreground">
                {row.pattern}
              </span>{' '}
              <span>{row.meaning}</span>
              {q && <span className="text-muted-foreground text-xs"> JLPT {row.level}</span>}
            </CardLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
