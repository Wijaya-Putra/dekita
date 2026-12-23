import Link from 'next/link'
import type { ReactNode } from 'react'
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { RESOURCES } from '@/lib/site'
import { FormLink } from './FormPage'
import { childForms } from './guideData'

/** The Forms that build on `form`, as nested lists. */
export function FormTree({ form = 'dictionary' }: { form?: string }) {
  const children = childForms(form)
  if (!children.length) return null
  return (
    <ul className="border-muted space-y-1 border-l pl-4">
      {children.map((child) => (
        <li key={child}>
          <FormLink form={child} />
          <FormTree form={child} />
        </li>
      ))}
    </ul>
  )
}

/** One overview page of the Guide: MDX prose, and for the Form map the generated tree. */
export function OverviewPage({ slug, title, children }: { slug: string; title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <BreadcrumbJsonLd trail={[RESOURCES, ['Forms', '/forms'], [title, `/forms/${slug}`]]} />
      <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
        <Link href="/forms" className="hover:text-foreground underline underline-offset-4">
          Forms
        </Link>
      </nav>
      <h1 className="text-4xl font-semibold">{title}</h1>
      <div className="space-y-4">{children}</div>
      {slug === 'form-map' && (
        <nav aria-label="Form map">
          <p className="font-medium">Dictionary form</p>
          <FormTree />
        </nav>
      )}
    </main>
  )
}
