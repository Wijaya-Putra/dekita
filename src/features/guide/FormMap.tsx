import Link from 'next/link'
import { ChangedForm } from '@/components/ui/changed-part'
import { cn } from '@/lib/utils'
import { childForms, formLabel, formSlug, taberuForm } from './guideData'

function Branch({ form, top }: { form: string; top: boolean }) {
  const children = childForms(form)
  if (!children.length) return null
  return (
    <ul className={top ? 'mt-4 gap-x-10 md:columns-2' : 'ml-1.75 border-l-2 pl-3.75'}>
      {children.map((child) => (
        <li key={child} className={cn(top && 'border-foreground break-inside-avoid border-t-2 pt-2 pb-5.5')}>
          <Link href={`/forms/${formSlug(child)}`} className="hover:bg-row-hover -mx-1.5 flex min-h-8 flex-wrap items-baseline gap-x-3 rounded-xs px-1.5 py-1">
            <span className={top ? 'text-xl font-bold' : 'text-17 font-semibold'}>
              <ChangedForm from={taberuForm(form)} to={taberuForm(child)} />
            </span>{' '}
            <span className={top ? 'text-15 font-semibold' : 'text-muted-foreground text-sm'}>{formLabel(child)}</span>
          </Link>
          <Branch form={child} top={false} />
        </li>
      ))}
    </ul>
  )
}

/** Every Form in the list of the Form that it builds on, from the dictionary form down. The Forms and their order come from the rules. */
export const FormMap = () => <Branch form="dictionary" top />
