import type { MDXComponents, MDXContent } from 'mdx/types'
import Link from 'next/link'
import { Children, type ReactNode } from 'react'
import { ReadingSection } from '@/components/layout/ReadingPage'
import { CardLinkShort } from '@/components/ui/card'
import { ChangedForm, ChangedPart } from '@/components/ui/changed-part'
import { GroupLabel } from '@/components/ui/group-label'
import { MixedText } from '@/components/ui/mixed-text'
import { StackedCell, StackedRow, StackedTable } from '@/components/ui/stacked-table'
import { changedPart } from '@/engine'
import { cn } from '@/lib/utils'
import { FormMap } from './FormMap'
import { wordForm } from './guideData'

/** The text of a Guide, with the language of each Japanese part. Elements, such as a link, do this for their own text. */
const mixed = (children: ReactNode) => Children.map(children, (child) => (typeof child === 'string' ? <MixedText text={child} /> : child))

const JP = 'text-19 font-medium'

/** Japanese in a table, larger than the text. A list such as 書く、話す breaks only after a 、. */
function Jp({ children, small = false }: { children: ReactNode; small?: boolean }) {
  return (
    <span lang="ja" className={small ? undefined : JP}>
      {typeof children === 'string' ? (
        children.split(/(?<=、)/).map((word, i) => (
          <span key={i} className="inline-block">
            {word}
          </span>
        ))
      ) : (
        <span className="inline-block">{children}</span>
      )}
    </span>
  )
}

/** Forms of a Word from the engine: しない、します. */
const Forms = ({ word, forms, kana, small }: { word: string; forms: string[]; kana?: boolean; small?: boolean }) => <Jp small={small}>{forms.map((form) => wordForm(word, form, kana)).join('、')}</Jp>

/** A Form of a Word with its ending marked. */
const Conjugated = ({ word, form }: { word: string; form: string }) => (
  <span className={JP}>
    <ChangedForm from={wordForm(word, 'dictionary')} to={wordForm(word, form)} />
  </span>
)

const Arrow = () => <span className="text-muted-foreground font-normal">→</span>

/** One step from a Form to another one. Each side stays on one line where there is room. */
export const Step = ({ from, to }: { from: ReactNode; to: ReactNode }) => (
  <>
    <span className="inline-block">{from}</span> <Arrow /> <span className="inline-block">{to}</span>
  </>
)

/** One step of 食べる from a Form to the next one. With `drop`, the part that goes away is struck out. */
function TaberuStep({ from = 'dictionary', to, drop = false }: { from?: string; to: string; drop?: boolean }) {
  const [before, after] = [wordForm('食べる', from), wordForm('食べる', to)]
  const [kept] = changedPart(before, after)
  return (
    <span className={JP}>
      <Step
        from={
          <span lang="ja">
            {drop ? kept : before}
            {drop && <s className="text-muted-foreground">{before.slice(kept.length)}</s>}
          </span>
        }
        to={<ChangedForm from={before} to={after} />}
      />
    </span>
  )
}

/** The quieter part of a cell. `below` puts it on its own line; "md" does so only in the table, not in the stacked rows of a phone. */
const Note = ({ below = false, children }: { below?: boolean | 'md'; children: ReactNode }) => (
  <span className={cn('text-muted-foreground text-15', below === 'md' ? 'md:block' : below && 'block')}>{mixed(children)}</span>
)

function Split({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-10 gap-y-3 border-t py-6.5 first:mt-7 md:grid-cols-[220px_minmax(0,1fr)]">
      <h2 id={id} className="text-xl leading-[1.4] font-extrabold">
        {title}
      </h2>
      <div className="min-w-0 [&>p+table]:mt-3.5 [&>table+p]:mt-4">{children}</div>
    </section>
  )
}

function Panel({ id, group, title, children }: { id: string; group: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="bg-panel rounded-lg px-5.5 py-5 [&_p]:mt-2 [&_p]:text-base [&_p]:leading-[1.7]">
      <h2 id={id}>
        <GroupLabel group={group}>
          <MixedText text={title} />
        </GroupLabel>
      </h2>
      {children}
    </section>
  )
}

/** What the MDX of a Guide or a Form page can use: the look of its Markdown, and the parts below. */
const GUIDE_PARTS: MDXComponents = {
  p: ({ children }) => <p className="text-17 mt-3 max-w-[68ch] leading-[1.7] text-pretty first:mt-0">{mixed(children)}</p>,
  strong: ({ children }) => <strong className="font-bold">{mixed(children)}</strong>,
  code: ({ children }) => <code className="text-blue-ink text-17 font-mono font-semibold">{children}</code>,
  a: ({ href = '', children }) => (
    <Link href={href} className="underline underline-offset-4">
      {mixed(children)}
    </Link>
  ),
  ol: ({ children }) => <ol className="text-17 marker:text-blue-ink marker:text-15 mt-3 list-decimal space-y-1.5 pl-8 leading-[1.7] marker:font-bold">{children}</ol>,
  li: ({ children }) => <li>{mixed(children)}</li>,
  Section: ReadingSection,
  Split,
  Pair: ({ children }) => <div className="mt-7 grid gap-6 md:grid-cols-2">{children}</div>,
  Panel,
  Line: ({ children }) => <div className="mt-2 text-xl leading-[1.9] font-medium">{mixed(children)}</div>,
  More: ({ children }) => <p className="text-muted-foreground text-15 mt-3 leading-[1.6]">{mixed(children)}</p>,
  Buttons: ({ children }) => <div className="mt-4 flex flex-wrap gap-3">{children}</div>,
  LinkButton: ({ href, children }: { href: string; children: ReactNode }) => (
    <CardLinkShort href={href}>
      <span>{mixed(children)}</span>
    </CardLinkShort>
  ),
  Table: StackedTable,
  Row: StackedRow,
  Cell: ({ header, label, children }) => (
    <StackedCell header={header} label={label}>
      {mixed(children)}
    </StackedCell>
  ),
  Note,
  Jp,
  Forms,
  Conjugated,
  Step: TaberuStep,
  Arrow,
  ChangedPart,
  GroupLabel,
  FormMap,
}

/** The text of one Guide or Form page, from its MDX file. `parts` adds or replaces what the MDX can use. */
export function GuideProse({ Prose, parts }: { Prose: MDXContent; parts?: MDXComponents }) {
  return <Prose components={{ ...GUIDE_PARTS, ...parts }} />
}
