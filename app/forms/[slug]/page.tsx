import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { formGloss } from '@/engine'
import { patternsUsingForm } from '@/features/grammar/grammarData'
import { FormPage } from '@/features/guide/FormPage'
import { formFromSlug, formGuide, formSlug, GUIDE_FORMS, OVERVIEWS, taberuForm } from '@/features/guide/guideData'
import { OverviewPage } from '@/features/guide/OverviewPage'
import { pageMetadata } from '@/lib/site'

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
  const { slug } = await params
  const { overview, guide } = lookUp(slug)
  const path = `/forms/${slug}`
  if (overview) return pageMetadata({ title: `${overview.title}: Japanese conjugation Guide | Dekita`, description: overview.description, path })
  if (!guide) return { title: 'Form not found | Dekita' }
  const example = taberuForm(guide.form)
  return pageMetadata({
    title: `${guide.label} (${example}): Japanese conjugation rules | Dekita`,
    description: `${guide.label} (${example}) in Japanese means "${formGloss(guide.form)}". When to use it, and the rule for each Verb Group with an example.`,
    path,
  })
}

export default async function FormsSlugPage({ params }: { params: Params }) {
  const { slug } = await params
  const { overview, guide } = lookUp(slug)
  if (overview) {
    const { default: Prose } = await import(`../../../content/guide/${slug}.mdx`)
    return (
      <OverviewPage slug={slug} title={overview.title}>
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
