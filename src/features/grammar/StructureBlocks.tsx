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

function Block({ block, current, small }: { block: RowBlock; current?: string; small?: boolean }) {
  const { label, className } = BLOCK_STYLES[block.kind]
  return (
    <span data-kind={block.kind} className={cn('max-w-full rounded-sm leading-normal **:leading-normal font-bold break-keep wrap-anywhere', small ? 'text-17 px-2.5 py-0.75' : 'text-19 px-3 py-1', className)}>
      <span className="sr-only">{label}</span>{' '}
      <span lang={block.kind === 'slot' ? undefined : 'ja'}>
        {block.form ? (
          <FormLink form={block.form}>{block.text}</FormLink>
        ) : block.kind === 'particle' ? (
          block.text.split(' / ').map((text, i) => (
            <span key={text}>
              {i > 0 && ' / '}
              <ParticleText text={text} current={current} />
            </span>
          ))
        ) : (
          block.text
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
 * (except `current`, the slug of the page that shows it). `small` is the size under the heading of a use.
 */
export function StructureBlocks({ blocks, current, small }: { blocks: StructureBlock[]; current?: string; small?: boolean }) {
  return blocks.map((block, i) => (
    <span key={i} className="contents">
      {i > 0 && <Plus />}
      <Block block={block} current={current} small={small} />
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

/** The rows that share an ending as one row: the choices stand under each other, and each condition stands beside its row. */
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
      <span className="inline-flex max-w-full flex-col items-start gap-1.5">
        {choices.map((choice, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="sr-only"> or </span>}
            <span className="inline-flex max-w-full flex-wrap items-center gap-2">
              <Block block={choice} />
              <Notes blocks={[choice]} />
            </span>
          </Fragment>
        ))}
      </span>
      <Plus />
      <StructureBlocks blocks={after} />
      <Notes blocks={[...before, ...after]} />
    </>
  )
}
