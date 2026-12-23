import Link from 'next/link'
import { Fragment } from 'react'
import { MixedText } from '@/components/ui/mixed-text'
import { FormLink } from '@/features/guide/FormPage'
import { particleByText } from '@/features/particles/particleData'
import { cn } from '@/lib/utils'
import { BLOCK_STYLES } from './blockStyles'
import type { StructureBlock } from './grammarData'
import type { JoinedRow, RowBlock } from './joinedRows'

/** One Particle of a particle block, linked to its Particle page; a Particle page does not link to itself. */
function ParticleText({ text, current }: { text: string; current?: string }) {
  const page = particleByText(text)
  if (!page || page.slug === current) return text
  return (
    <Link href={`/particles/${page.slug}`} className="rounded-2xs underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-white">
      {text}
    </Link>
  )
}

/** A slot of a joined row on a phone: its words stay whole, and from 376px only the last one goes to a new line. */
function WholeWords({ text }: { text: string }) {
  const words = text.split(' ').map((word) => (
    <span key={word} className="whitespace-nowrap">
      {word}
    </span>
  ))
  return (
    <>
      <span className="min-[376px]:whitespace-nowrap">{words.slice(0, -1).flatMap((word, i) => (i ? [' ', word] : word))}</span>
      {words.length > 1 && ' '}
      {words.at(-1)}
    </>
  )
}

function Block({ block, current, small, joined }: { block: RowBlock; current?: string; small?: boolean; joined?: boolean }) {
  const { label, className } = BLOCK_STYLES[block.kind]
  const text = joined && block.kind === 'slot' ? <WholeWords text={block.text} /> : block.text
  return (
    <span data-kind={block.kind} className={cn('max-w-full rounded-sm leading-normal **:leading-normal font-bold wrap-anywhere', joined ? '[word-break:auto-phrase]' : 'break-keep', small ? 'text-17 px-2.5 py-0.75' : 'text-19 px-3 py-1', className)}>
      <span className="sr-only">{label}</span>{' '}
      <span lang={block.kind === 'slot' ? undefined : 'ja'}>
        {block.form ? (
          <FormLink form={block.form}>{text}</FormLink>
        ) : block.kind === 'particle' ? (
          block.text.split(' / ').map((text, i) => (
            <span key={text}>
              {i > 0 && ' / '}
              <ParticleText text={text} current={current} />
            </span>
          ))
        ) : (
          text
        )}
      </span>
      {block.detail && (
        <small className="text-15 font-medium">
          {' '}
          <MixedText text={block.detail} />
        </small>
      )}
    </span>
  )
}

const Plus = () => (
  <span aria-hidden="true" className="text-muted-foreground self-center text-lg font-bold">
    {' + '}
  </span>
)

/**
 * One row of structure blocks, joined by "+", for a flex row that wraps. A Verb slot links to its Form page, a particle block to its Particle page
 * (except `current`, the slug of the page that shows it). `small` is the size under the heading of a use, and `joined` is for a row that breaks inside its blocks.
 */
export function StructureBlocks({ blocks, ...look }: { blocks: StructureBlock[]; current?: string; small?: boolean; joined?: boolean }) {
  return blocks.map((block, i) => (
    <span key={i} className="contents">
      {i > 0 && <Plus />}
      <Block block={block} {...look} />
    </span>
  ))
}

/** The condition of a row, or of one choice: "Group 2", "する → せずとも". */
const Notes = ({ blocks }: { blocks: RowBlock[] }) =>
  blocks.map(
    ({ note }, i) =>
      note && (
        <span key={i} className="text-muted-foreground text-15 ml-1.5">
          {' '}
          <MixedText text={note} />
        </span>
      ),
  )

/** The rows that share an ending as one row: the choices stand under each other, with the ending beside all of them at every width, and each condition stands beside its row. */
export function JoinedBlocks({ row: { before, choices, after } }: { row: JoinedRow }) {
  if (choices.length === 1) {
    const blocks = [...before, ...choices, ...after]
    return (
      <>
        <StructureBlocks blocks={blocks} />
        <Notes blocks={blocks} />
      </>
    )
  }
  return (
    <>
      {before.length > 0 && (
        <>
          <StructureBlocks blocks={before} />
          <Plus />
        </>
      )}
      <span className="inline-flex max-w-full items-center gap-2">
        {/* The choices give way first; then the ending wraps. */}
        <span className="inline-flex shrink-99999 flex-col items-start gap-1.5 lg:shrink-0">
          {choices.map((choice, i) => (
            <Fragment key={i}>
              {i > 0 && <span className="sr-only"> or </span>}
              <span className="inline-flex max-w-full flex-wrap items-center gap-2">
                <Block block={choice} joined />
                <Notes blocks={[choice]} />
              </span>
            </Fragment>
          ))}
        </span>
        <Plus />
        <span className="inline-flex min-w-0 flex-wrap items-center gap-2">
          <StructureBlocks blocks={after} joined />
          <Notes blocks={[...before, ...after]} />
        </span>
      </span>
    </>
  )
}
