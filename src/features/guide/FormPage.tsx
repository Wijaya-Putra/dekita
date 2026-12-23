import type { MDXContent } from 'mdx/types'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { ReadingPage, ReadingSection } from '@/components/layout/ReadingPage'
import { CardLink } from '@/components/ui/card'
import { ChangedForm, MarkedText } from '@/components/ui/changed-part'
import { GroupLabel } from '@/components/ui/group-label'
import { MixedText } from '@/components/ui/mixed-text'
import { StackedCell, StackedRow, StackedTable } from '@/components/ui/stacked-table'
import { formGloss, type MarkedPart } from '@/engine'
import { LEVELS, type GrammarPattern } from '@/features/grammar/grammarData'
import { RESOURCES_CRUMB, wordPath } from '@/lib/site'
import { cn } from '@/lib/utils'
import { formLabel, formSlug, taberuForm, type FormDetails, type RegularWord, type RuleGroup } from './guideData'
import { Arrow, GUIDE_PARTS } from './GuideProse'

const LINK = 'underline decoration-1 underline-offset-4'

/** A link to the page of a Form; the dictionary form has no page, so it stays text. */
export function FormLink({ form, children }: { form: string; children?: ReactNode }) {
  if (form === 'dictionary') return <span>{children ?? 'Dictionary form'}</span>
  return (
    <Link href={`/forms/${formSlug(form)}`} className="underline underline-offset-4">
      {children ?? formLabel(form)}
    </Link>
  )
}

/** One step from the dictionary form. Each side stays on one line where there is room. */
const Step = ({ from, to }: { from: ReactNode; to: MarkedPart[] }) => (
  <>
    <span className="inline-block">{from}</span> <Arrow />{' '}
    <span className="inline-block">
      <MarkedText parts={to} />
    </span>
  </>
)

/** The rules of some Verb Groups: a table that shows the ending beside its example on a phone too, except when an ending is long. */
function RuleTable({ name, groups, long, colored = false }: { name: string; groups: RuleGroup[]; long: boolean; colored?: boolean }) {
  const jp = cn('font-medium', long ? 'text-17' : 'text-17 md:text-19')
  const columns = [
    { name: 'Verb Group', className: long ? 'md:w-[18%]' : 'md:w-[22%]' },
    { name: 'Ending', className: long ? 'md:w-[29%]' : 'md:w-[26%]' },
    { name: 'Example', className: long ? 'md:w-[32%]' : 'md:w-[30%]' },
    { name: 'Reading' },
  ]
  return (
    <StackedTable label={name} columns={columns}>
      {groups.flatMap(({ group, label, rows }) =>
        rows.map(({ from, to, example }, i) => {
          const [first, last] = [i === 0, i === rows.length - 1]
          const cell = cn(!last && 'md:pb-0.75', !first && 'md:pt-1.75')
          return (
            <StackedRow
              key={`${group}-${i}`}
              className={cn('grid gap-x-3 md:table-row', !long && 'grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]', !last && 'border-b-0 pb-0.5', !first && 'pt-1.5')}
            >
              <StackedCell header className={cn('col-span-full', cell, !first && 'py-0')}>
                {/* The name of the Verb Group shows once; a screen reader hears it on each row. */}
                {first && colored ? <GroupLabel group={group} /> : <span className={first ? 'font-bold' : 'sr-only'}><MixedText text={label} /></span>}
              </StackedCell>
              <StackedCell className={cn(!long && 'row-span-2', cell)}>
                <span lang="ja" className={jp}>
                  <Step from={from} to={to} />
                </span>
              </StackedCell>
              <StackedCell className={cell}>
                <span lang="ja" className={jp}>
                  <Step from={<Link href={wordPath(example.key)} className={LINK}>{example.dictionary}</Link>} to={example.result} />
                </span>
              </StackedCell>
              <StackedCell className={cn(!long && 'col-start-2', cell)}>
                <span lang="ja" className="text-muted-foreground text-15">
                  <MarkedText parts={example.reading} />
                </span>
              </StackedCell>
            </StackedRow>
          )
        }),
      )}
    </StackedTable>
  )
}

/** The Words such as 行く that are an exception in some Forms, but not in this one. */
function RegularWords({ words }: { words: RegularWord[] }) {
  return (
    <p className="text-muted-foreground text-15 mt-3 leading-[1.7]">
      {words.length > 1 ? 'These Words are exceptions in other Forms, but they follow' : 'This Word is an exception in other Forms, but it follows'} the regular rule in this one:{' '}
      {words.map(({ key, dictionary, results }, i) => (
        <Fragment key={key}>
          {i > 0 && <span lang="ja">、</span>}
          <Link href={wordPath(key)} lang="ja" className={cn(LINK, 'text-foreground whitespace-nowrap')}>
            {dictionary}
          </Link>
          {' → '}
          <MixedText text={results.length > 2 ? `${results[0]} …` : results.join(' or ')} />
        </Fragment>
      ))}
    </p>
  )
}

/** The part of a Form page that comes from the engine. The text inside it is about the exceptions, so it stands below their table. */
function Rules({ details: { rules, exceptions, regularWords }, children }: { details: FormDetails; children?: ReactNode }) {
  const sample = rules[0].rows[0].to.findLast((part) => part.changed)!.text
  // A long ending such as 〜りませんでした needs the whole width of a phone, and more of the table. Both tables of a page look the same.
  const long = [...rules, ...exceptions].flatMap(({ rows }) => rows).some(({ to }) => to.reduce((sum, { text }) => sum + text.length, 0) > 6)
  return (
    <>
      <ReadingSection id="rules" title="The rules" note="The part that changes" sample={sample}>
        <RuleTable name="Rules" groups={rules} long={long} colored />
      </ReadingSection>
      {(exceptions.length > 0 || regularWords.length > 0 || children) && (
        <ReadingSection id="exceptions" title="Exceptions to learn">
          {exceptions.length > 0 && <RuleTable name="Exceptions" groups={exceptions} long={long} />}
          {regularWords.length > 0 && <RegularWords words={regularWords} />}
          {children}
        </ReadingSection>
      )}
    </>
  )
}

/** A Form of 食べる above the name of the Form. */
function FormCard({ form, from }: { form: string; from?: string }) {
  const text = taberuForm(form)
  return (
    <>
      <span lang="ja" className="text-17 block leading-normal font-bold">
        {from ? <ChangedForm from={from} to={text} /> : text}
      </span>{' '}
      <span className="text-muted-foreground block text-sm leading-normal font-medium">{form === 'dictionary' ? 'Dictionary form' : formLabel(form)}</span>
    </>
  )
}

const CARD = 'rounded-sm px-3.5 py-2'
const FormCardLink = ({ form }: { form: string }) => (
  <CardLink href={`/forms/${formSlug(form)}`} className={cn(CARD, 'shadow-raised-sm')}>
    <FormCard form={form} />
  </CardLink>
)
const ChainArrow = () => (
  <span aria-hidden className="text-muted-foreground text-lg font-bold">
    →
  </span>
)

/** The Form that this one builds on, this Form, and the Forms that build on it. The dictionary form has no page, so it is flat. */
function FormChain({ details: { form, parent, children } }: { details: FormDetails }) {
  return (
    <ReadingSection
      id="related"
      title={children.length ? 'What it builds on, and what comes next' : 'What it builds on'}
      action={
        <Link href="/forms/form-map" className={cn(LINK, 'text-blue-ink')}>
          See the Form map
        </Link>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        {parent === 'dictionary' ? (
          <div className={cn(CARD, 'bg-panel')}>
            <FormCard form={parent} />
          </div>
        ) : (
          <FormCardLink form={parent} />
        )}
        <ChainArrow />
        <div className={cn(CARD, 'bg-panel')}>
          <FormCard form={form} from={taberuForm(parent)} />
        </div>
        {children.length > 0 && (
          <>
            <ChainArrow />
            <ul aria-label="Forms that build on it" className="flex flex-wrap gap-3">
              {children.map((child) => (
                <li key={child}>
                  <FormCardLink form={child} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </ReadingSection>
  )
}

/** The name of a Grammar Pattern; an English note such as （conditional） is small. */
function PatternName({ pattern }: { pattern: string }) {
  const [, name, note] = /^(.*?)（([a-z][a-z -]*)）$/i.exec(pattern) ?? [null, pattern]
  return (
    <>
      <MixedText text={name} />
      {note && <small className="text-13"> {note}</small>}
    </>
  )
}

function PatternLevels({ patterns }: { patterns: GrammarPattern[] }) {
  return LEVELS.map((level) => ({ level, items: patterns.filter((pattern) => pattern.level === level) }))
    .filter(({ items }) => items.length)
    .map(({ level, items }) => (
      <div key={level} className="grid grid-cols-[56px_minmax(0,1fr)] gap-4 border-t py-2">
        <h3 className="text-17 pt-1.5 leading-normal font-extrabold">{level}</h3>
        <ul aria-label={`JLPT ${level}`} className="gap-x-7 md:columns-3">
          {items.map(({ slug, pattern }) => (
            <li key={slug} className="break-inside-avoid">
              <Link href={`/grammar/${slug}`} className="text-17 text-blue-ink block py-1.5 leading-normal font-medium underline-offset-4 hover:underline">
                <PatternName pattern={pattern} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    ))
}

/** One Form page. The order of the text and the rules is in its MDX file: the text, then <Rules />. */
export function FormPage({ details, patterns, Prose }: { details: FormDetails; patterns: GrammarPattern[]; Prose: MDXContent }) {
  const { form, label } = details
  const example = taberuForm(form)
  const [gloss, ...more] = formGloss(form).split('; ')
  const isLong = example.length > 8
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['Forms', '/forms'], [label, `/forms/${formSlug(form)}`]]}>
      <h1 className="flex flex-wrap items-baseline gap-x-4 gap-y-1 leading-[1.35] font-extrabold">
        <span lang="ja" className={cn('tracking-[-0.01em]', isLong ? 'text-26 md:text-34' : 'text-4xl md:text-44')}>
          {example}
        </span>{' '}
        <span className={isLong ? 'text-22 md:text-28' : 'text-28'}>{label}</span>
      </h1>
      <p className="mt-2 mb-3 text-xl leading-[1.4] font-bold text-pretty md:text-2xl">
        <MixedText text={gloss} />
        {more.length > 0 && (
          <span className="text-muted-foreground font-normal">
            <MixedText text={`; ${more.join('; ')}`} />
          </span>
        )}
      </p>
      <Prose
        components={{
          ...GUIDE_PARTS,
          // The design has no visible heading above this short text. A screen reader still finds "What it means" and "When to use it".
          h2: ({ children }) => <h2 className="sr-only">{children}</h2>,
          h3: ({ children }) => <h3 className="mt-7 text-base font-extrabold">{children}</h3>,
          ul: ({ children }) => <ul className="text-17 mt-2 list-disc space-y-1.5 pl-6 leading-[1.7]">{children}</ul>,
          Rules: ({ children }) => <Rules details={details}>{children}</Rules>,
        }}
      />
      <FormChain details={details} />
      {patterns.length > 0 && (
        <ReadingSection id="grammar" title="Grammar Patterns that use it">
          <PatternLevels patterns={patterns} />
        </ReadingSection>
      )}
    </ReadingPage>
  )
}
