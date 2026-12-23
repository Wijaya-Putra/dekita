import Link from 'next/link'
import { ReadingPage, ReadingSection, ReadingTitle } from '@/components/layout/ReadingPage'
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
