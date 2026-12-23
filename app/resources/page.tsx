import { CardLink } from '@/components/ui/card'
import { RESOURCE_CARDS } from '@/features/guide/resourceCards'
import { pageMetadata } from '@/lib/site'
import { cn } from '@/lib/utils'

export const metadata = pageMetadata({
  title: 'Resources: Japanese Forms, Particles and Grammar',
  description: 'Read how Japanese works: the rule of every Form, the uses of every Particle, and the structure and Example Sentences of every Grammar Pattern.',
  path: '/resources',
})

export default function ResourcesPage() {
  return (
    <main className="mx-auto max-w-page space-y-10 p-4 md:p-6 md:pt-12">
      <header className="max-w-2xl space-y-3">
        <h1 className="text-4xl font-black">Resources</h1>
        <p className="text-muted-foreground leading-relaxed">Read how Japanese works. Start with the Forms, then the Particles, then the Grammar Patterns that build on both.</p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {RESOURCE_CARDS.map(({ href, title, count, unit, levels, chips, chipKind, text }) => (
          <CardLink
            key={href}
            href={href}
            className="flex flex-col gap-4 p-5"
          >
            <span className="text-primary text-sm font-bold uppercase">
              {count} {unit}
              {levels && ` · ${levels}`}
            </span>
            <h2 className="text-2xl font-black">{title}</h2>
            <span className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <span key={chip} lang={chipKind === 'slot' ? undefined : 'ja'} className={cn('rounded-sm px-3 py-1.5 font-bold', chipKind === 'particle' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                  {chip}
                </span>
              ))}
            </span>
            <span className="text-muted-foreground leading-relaxed">{text}</span>
          </CardLink>
        ))}
      </div>
    </main>
  )
}
