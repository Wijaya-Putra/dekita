import Link from 'next/link'
import type { ReactNode } from 'react'
import { formLabel, formSlug } from './guideData'

/** A link to the page of a Form; the dictionary form has no page, so it stays text. A long list of links turns `prefetch` off, so that a visit does not load dozens of pages. */
export function FormLink({ form, prefetch, children }: { form: string; prefetch?: false; children?: ReactNode }) {
  if (form === 'dictionary') return <span>{children ?? 'Dictionary form'}</span>
  return (
    <Link href={`/forms/${formSlug(form)}`} prefetch={prefetch} className="underline underline-offset-4">
      {children ?? formLabel(form)}
    </Link>
  )
}
