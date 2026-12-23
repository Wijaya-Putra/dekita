import Link from 'next/link'
import { FormLink } from '@/features/guide/FormPage'
import { particleByText } from '@/features/particles/particleData'
import { cn } from '@/lib/utils'
import { BLOCK_STYLES } from './blockStyles'
import type { StructureBlock } from './grammarData'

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

function Block({ block, current, small }: { block: StructureBlock; current?: string; small?: boolean }) {
  const { label, className } = BLOCK_STYLES[block.kind]
  return (
    <span className={cn('max-w-full rounded-sm leading-normal **:leading-normal font-bold break-keep wrap-anywhere', small ? 'text-17 px-2.5 py-0.75' : 'text-19 px-3 py-1', className)}>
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
    </span>
  )
}

/**
 * One row of structure blocks, joined by "+", for a flex row that wraps. A Verb slot links to its Form page, a particle block to its Particle page
 * (except `current`, the slug of the page that shows it). `small` is the size under the heading of a use.
 */
export function StructureBlocks({ blocks, current, small }: { blocks: StructureBlock[]; current?: string; small?: boolean }) {
  return blocks.map((block, i) => (
    <span key={i} className="contents">
      {i > 0 && (
        <span aria-hidden="true" className="text-muted-foreground self-center text-lg font-bold">
          {' + '}
        </span>
      )}
      <Block block={block} current={current} small={small} />
    </span>
  ))
}
