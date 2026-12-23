import Link from 'next/link'
import type { ReactNode } from 'react'
import { formLabel, formSlug } from './guideData'

/** A link to the page of a Form; the dictionary form has no page, so it stays text. */
export function FormLink({ form, children }: { form: string; children?: ReactNode }) {
  if (form === 'dictionary') return <span>{children ?? 'Dictionary form'}</span>
  return (
    <Link href={`/forms/${formSlug(form)}`} className="underline underline-offset-4">
      {children ?? formLabel(form)}
    </Link>
  )
}
