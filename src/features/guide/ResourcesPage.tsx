import Link from 'next/link'
import { ReadingPage, ReadingSection, ReadingTitle } from '@/components/layout/ReadingPage'
import { CardLink } from '@/components/ui/card'
import { MixedText } from '@/components/ui/mixed-text'
import { GUIDES } from './guideData'
import { ResourceCardLinks } from './ResourceCardLinks'

export function ResourcesPage() {
  return (
    <ReadingPage>
      <ReadingTitle>Resources</ReadingTitle>
      <p className="text-17 mt-1 max-w-[68ch] leading-[1.65] text-pretty">Read how Japanese works. Start with the Forms, then the Particles, then the Grammar Patterns that build on both.</p>
      <div className="mt-7 grid gap-5 md:grid-cols-3">
        <ResourceCardLinks heading="h2" />
      </div>
      <CardLink href="/how-do-i-say" aria-labelledby="how-do-i-say" aria-describedby="how-do-i-say-text" className="mt-5 flex flex-col gap-1.5 p-5">
        <h2 id="how-do-i-say" className="text-22 leading-[1.3] font-extrabold">
          How do I say…?
        </h2>
        <p id="how-do-i-say-text" className="leading-[1.6]">
          Type your own English sentence. You get it in Japanese, with the meaning and the grammar of each part.
        </p>
      </CardLink>
      <ReadingSection id="guides" title="Guides">
        <ul className="grid gap-x-10 border-t md:grid-cols-2">
          {GUIDES.map(({ slug, title, summary }) => (
            <li key={slug} className="border-b">
              <Link href={`/forms/${slug}`} className="hover:bg-row-hover -mx-2 grid items-baseline gap-x-4 rounded-sm px-2 py-3 md:grid-cols-[176px_minmax(0,1fr)]">
                <span className="text-blue-ink text-lg font-bold">{title}</span>{' '}
                <span className="text-ink-soft text-15 leading-normal">
                  <MixedText text={summary} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </ReadingSection>
    </ReadingPage>
  )
}
