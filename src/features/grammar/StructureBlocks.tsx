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
    <Link href={`/particles/${page.slug}`} className="underline underline-offset-4 focus-visible:outline-white">
      {text}
    </Link>
  )
}

function Block({ block, current }: { block: StructureBlock; current?: string }) {
  const { label, className } = BLOCK_STYLES[block.kind]
  return (
    <span className={cn('flex flex-col gap-1 rounded-sm px-4 py-2.5', className)}>
      <span className="text-xs font-bold uppercase">{label}</span>{' '}
      <span lang={block.kind === 'slot' ? undefined : 'ja'} className="text-2xl font-black break-keep sm:text-3xl">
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

/** One row of structure blocks, joined by "+". A Verb slot links to its Form page, a particle block to its Particle page (except `current`, the slug of the page that shows it). */
export function StructureBlocks({ blocks, current }: { blocks: StructureBlock[]; current?: string }) {
  return blocks.map((block, i) => (
    <span key={i} className="contents">
      {i > 0 && (
        <span aria-hidden="true" className="text-input self-center text-2xl font-black">
          {' + '}
        </span>
      )}
      <Block block={block} current={current} />
    </span>
  ))
}
