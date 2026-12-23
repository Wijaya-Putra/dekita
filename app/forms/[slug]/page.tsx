import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { patternsUsingForm } from '@/features/grammar/grammarData'
import { FormPage } from '@/features/guide/FormPage'
import { formFromSlug, formGuide, formSlug, GUIDE_FORMS, OVERVIEWS } from '@/features/guide/guideData'
import { OverviewPage } from '@/features/guide/OverviewPage'

// Every Form page is known at build time.
export const dynamicParams = false

type Params = Promise<{ slug: string }>

/** The overview page or the Form that a slug names. */
function lookUp(slug: string) {
  const overview = OVERVIEWS.find((o) => o.slug === slug)
  const form = formFromSlug(slug)
  return { overview, guide: form ? formGuide(form) : null }
}

export function generateStaticParams() {
  return [...OVERVIEWS.map(({ slug }) => ({ slug })), ...GUIDE_FORMS.map((form) => ({ slug: formSlug(form) }))]
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { overview, guide } = lookUp((await params).slug)
  return { title: `${overview?.title ?? guide?.label ?? 'Not found'} · Forms · Dekita` }
}

export default async function FormsSlugPage({ params }: { params: Params }) {
  const { slug } = await params
  const { overview, guide } = lookUp(slug)
  if (overview) {
    const { default: Prose } = await import(`../../../content/guide/${slug}.mdx`)
    return (
      <OverviewPage title={overview.title} showFormMap={slug === 'form-map'}>
        <Prose />
      </OverviewPage>
    )
  }
  if (!guide) notFound()
  const { default: Prose } = await import(`../../../content/guide/forms/${slug}.mdx`)
  return (
    <FormPage guide={guide} patterns={patternsUsingForm(guide.form)}>
      <Prose />
    </FormPage>
  )
}
