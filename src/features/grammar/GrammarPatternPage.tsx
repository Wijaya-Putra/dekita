import Link from 'next/link'
import { ReadingPage, ReadingSection } from '@/components/layout/ReadingPage'
import { MarkedText } from '@/components/ui/changed-part'
import { ExampleList } from '@/components/ui/example-list'
import { MixedText } from '@/components/ui/mixed-text'
import type { MarkedPart } from '@/engine'
import { isJapanese } from '@/engine/furigana'
import { FormLink } from '@/features/guide/FormPage'
import { RESOURCES_CRUMB } from '@/lib/site'
import { cn } from '@/lib/utils'
import { BLOCK_STYLES } from './blockStyles'
import { structureRows, type BlockKind, type GrammarPattern } from './grammarData'
import { highlightOf } from './highlight'
import { joinedRows, wordSet, type WordSet } from './joinedRows'
import { PatternName } from './PatternName'
import { romajiWithoutNote, splitMeaning } from './patternText'
import { JoinedBlocks } from './StructureBlocks'

/** An Example Sentence in parts, with each part of its pattern marked. */
function sentenceParts(pattern: GrammarPattern, ja: string): MarkedPart[] {
  const highlight = highlightOf(pattern, ja)
  return [
    ...highlight.flatMap(([start, end], i) => [
      { text: ja.slice(highlight[i - 1]?.[1] ?? 0, start), changed: false },
      { text: ja.slice(start, end), changed: true },
    ]),
    { text: ja.slice(highlight.at(-1)?.[1] ?? 0), changed: false },
  ]
}

/** What the colors of the blocks on this page mean. Each block already says it to a screen reader. */
function Key({ kinds }: { kinds: Set<BlockKind> }) {
  return (
    <div aria-hidden="true" data-testid="structure-key" className="text-muted-foreground flex flex-wrap gap-x-4.5 gap-y-1 text-sm">
      {Object.entries(BLOCK_STYLES).map(
        ([kind, { key, keyClassName }]) =>
          kinds.has(kind as BlockKind) && (
            <span key={kind} className="inline-flex items-center gap-1.75">
              <span className={cn('rounded-2xs size-3.5 border', keyClassName)} />
              {key}
            </span>
          ),
      )}
    </div>
  )
}

const PANEL = 'bg-panel rounded-lg px-3.5 py-1 md:px-5 md:py-1.5'

/** The words of a Grammar Pattern that has nothing to build, such as 尊敬語. Two short columns fit on a phone too. */
function WordTable({ label, words: { columns, words } }: { label: string; words: WordSet }) {
  return (
    <div className={PANEL}>
      <table aria-label={label} className="w-full table-fixed text-left">
        <thead>
          <tr className="border-b">
            {columns.map((column) => (
              <th key={column} scope="col" className="text-muted-foreground py-2.75 pr-3 align-baseline text-sm font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {words.map(({ word, use }) => (
            <tr key={word} className="*:py-2.75 *:pr-3 *:align-baseline *:leading-[1.7]">
              <th scope="row" lang="ja" className="text-pattern-words-foreground text-19 font-bold">
                {word}
              </th>
              <td lang={isJapanese(use) ? 'ja' : undefined} className="text-19 break-keep wrap-anywhere">
                {use}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The words of the pattern, or its structure as blocks with their key; then the Forms that no block links to. */
function Build({ pattern }: { pattern: GrammarPattern }) {
  const words = wordSet(pattern)
  const rows = structureRows(pattern.formation)
  const blocks = rows.flat()
  const otherForms = pattern.forms.filter((form) => form !== 'dictionary' && !blocks.some((block) => block.form === form))
  return (
    <ReadingSection id="build" title={words ? 'The words' : 'How to build it'} action={!words && <Key kinds={new Set(blocks.map(({ kind }) => kind))} />} className="mt-0">
      {words ? (
        <WordTable label={pattern.pattern} words={words} />
      ) : (
        <ul aria-label="Structure" className={cn(PANEL, 'divide-y')}>
          {joinedRows(rows).map((row, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2 py-3.5">
              <JoinedBlocks row={row} />
            </li>
          ))}
        </ul>
      )}
      {otherForms.length > 0 && (
        <p className="text-muted-foreground text-15 mt-3">
          Form page:{' '}
          {otherForms.map((form, i) => (
            <span key={form}>
              {i > 0 && ', '}
              <FormLink form={form} />
            </span>
          ))}
        </p>
      )}
    </ReadingSection>
  )
}

function Related({ patterns }: { patterns: GrammarPattern[] }) {
  return (
    <ReadingSection id="related" title="Compare with">
      <ul className="gap-x-10 border-t md:grid md:grid-cols-2">
        {patterns.map(({ slug, pattern, meaning }) => (
          <li key={slug} className="border-b">
            <Link href={`/grammar/${slug}`} className="hover:bg-row-hover -mx-2 grid items-baseline gap-x-2 rounded-sm px-2 py-3 md:grid-cols-[184px_minmax(0,1fr)]">
              <span className="text-blue-ink text-lg leading-[1.7] font-bold break-keep wrap-anywhere">
                <PatternName pattern={pattern} labelClassName="text-15 font-medium" />
              </span>{' '}
              <span className="text-ink-soft text-15 leading-normal **:leading-[inherit]">
                <MixedText text={meaning} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </ReadingSection>
  )
}

/** One Grammar Pattern page: its name and meaning, how to build it beside the notes, the Example Sentences, and the Grammar Patterns to compare with. */
export function GrammarPatternPage({ pattern, related }: { pattern: GrammarPattern; related: GrammarPattern[] }) {
  const [meaning, more] = splitMeaning(pattern.meaning)
  const isLong = pattern.pattern.length > 17
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['Grammar', '/grammar'], [pattern.pattern, `/grammar/${pattern.slug}`]]}>
      <header>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 id="pattern" className={cn(isLong ? 'text-26 md:text-34' : 'text-4xl md:text-44', 'leading-[1.35] font-extrabold tracking-[-0.01em] break-keep wrap-anywhere')}>
            <PatternName pattern={pattern.pattern} labelClassName="text-muted-foreground text-lg font-medium tracking-normal" />
          </h1>{' '}
          <span className="bg-slot text-blue-ink rounded-xs px-2.5 py-0.75 text-sm font-bold">{pattern.level} (est.)</span>{' '}
          <span className="text-muted-foreground text-17">{romajiWithoutNote(pattern)}</span>
        </div>{' '}
        <p className="mt-2 text-xl leading-[1.4] font-bold text-pretty **:leading-[inherit] md:text-2xl">
          <span>
            <MixedText text={meaning} />
          </span>
          {more && (
            <span className="text-muted-foreground font-normal">
              <MixedText text={more} />
            </span>
          )}
        </p>
      </header>

      <div className="mt-7 grid items-start gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_300px]">
        <Build pattern={pattern} />
        <ReadingSection id="note" title="Good to know" className="mt-0">
          <div className="space-y-3">
            {pattern.body.split(/\n\s*\n/).map((paragraph) => (
              <p key={paragraph} className="leading-[1.7] text-pretty">
                <MixedText text={paragraph} />
              </p>
            ))}
          </div>
        </ReadingSection>
      </div>

      <ReadingSection id="examples" title="Example Sentences">
        <ExampleList items={pattern.examples.map(({ ja, en, source, id }) => ({ ja: <MarkedText parts={sentenceParts(pattern, ja)} />, en, source, id }))} />
      </ReadingSection>

      {related.length > 0 && <Related patterns={related} />}
    </ReadingPage>
  )
}
