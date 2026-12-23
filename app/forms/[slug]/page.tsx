import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { patternsUsingForm } from '@/features/grammar/grammarData'
import { FormPage } from '@/features/guide/FormPage'
import { GuidePage } from '@/features/guide/GuidePage'
import { GuideProse } from '@/features/guide/GuideProse'
import { ALL_FORMS, formDetails, formFromSlug, formsMetadata, formSlug, guideFromSlug, GUIDES } from '@/features/guide/guideData'

// Every Guide and every Form page is known at build time.
export const dynamicParams = false

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return [...GUIDES.map(({ slug }) => ({ slug })), ...ALL_FORMS.map((form) => ({ slug: formSlug(form) }))]
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return formsMetadata((await params).slug)
}

export default async function FormsSlugPage({ params }: { params: Params }) {
  const { slug } = await params
  const guide = guideFromSlug(slug)
  if (guide) {
    const { default: Prose } = await import(`../../../content/guide/${slug}.mdx`)
    return (
      <GuidePage slug={slug} title={guide.title}>
        <GuideProse Prose={Prose} />
      </GuidePage>
    )
  }
  const form = formFromSlug(slug)
  if (!form) notFound()
  const { default: Prose } = await import(`../../../content/guide/forms/${slug}.mdx`)
  return (
    <FormPage details={formDetails(form)!} patterns={patternsUsingForm(form)}>
      <Prose />
    </FormPage>
  )
}
