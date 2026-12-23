import Link from 'next/link'
import type { ReactNode } from 'react'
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
export function OverviewPage({ title, children, showFormMap }: { title: string; children: ReactNode; showFormMap: boolean }) {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
        <Link href="/forms" className="hover:text-foreground underline underline-offset-4">
          Forms
        </Link>
      </nav>
      <h1 className="text-4xl font-semibold">{title}</h1>
      <div className="space-y-4">{children}</div>
      {showFormMap && (
        <nav aria-label="Form map">
          <p className="font-medium">Dictionary form</p>
          <FormTree />
        </nav>
      )}
    </main>
  )
}
