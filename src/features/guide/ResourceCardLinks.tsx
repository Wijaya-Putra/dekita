import { CardLink } from '@/components/ui/card'
import { BLOCK_STYLES } from '@/features/grammar/blockStyles'
import { cn } from '@/lib/utils'
import { RESOURCE_CARDS } from './resourceCards'

/** A card for the Forms, the Particles and the Grammar Patterns, on the landing page and on /resources. The heading level fits the page around it. */
export function ResourceCardLinks({ heading: Heading }: { heading: 'h2' | 'h3' }) {
  return RESOURCE_CARDS.map(({ href, title, count, levels, chips, chipKind, text }) => (
    <CardLink key={href} href={href} aria-labelledby={`look${href}`} aria-describedby={`look${href}-text`} className="flex flex-col gap-2.5 p-5">
      <Heading id={`look${href}`} className={cn('text-xl leading-[1.4] font-extrabold', Heading === 'h2' && 'text-22 leading-[1.3]')}>
        {title}{' '}
        <span className="text-muted-foreground text-15 font-medium">
          {count}
          {levels && `, ${levels}`}
        </span>
      </Heading>
      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <span key={chip} lang={chipKind === 'slot' ? undefined : 'ja'} className={cn('rounded-sm px-2.25 py-0.5 leading-normal font-bold', BLOCK_STYLES[chipKind].className)}>
            {chip}
          </span>
        ))}
      </div>
      <p id={`look${href}-text`} className="leading-[1.6]">
        {text}
      </p>
    </CardLink>
  ))
}
