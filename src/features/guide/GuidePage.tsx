import type { ReactNode } from 'react'
import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { RESOURCES_CRUMB } from '@/lib/site'

/** One Guide: the title, then its text (GuideProse). */
export function GuidePage({ slug, title, children }: { slug: string; title: string; children: ReactNode }) {
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['Forms', '/forms'], [title, `/forms/${slug}`]]}>
      <ReadingTitle>{title}</ReadingTitle>
      <div className="mt-3">{children}</div>
    </ReadingPage>
  )
}
