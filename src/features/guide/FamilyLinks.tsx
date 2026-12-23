import { JumpLink } from '@/components/ui/jump-link'
import type { FormFamily } from '@/engine'

/** The id of a Form Family on a page. The plain family has the empty key. */
export const familyId = (key: string) => (key ? key.replaceAll(' ', '-') : 'plain')
/** The name of a Form Family, and the note that its label has in brackets: "Desire (〜たい)". */
export const nameAndNote = ({ label }: FormFamily) => label.replace(/\)$/, '').split(' (')

/** Links to the Form Families of the same page. */
export function FamilyLinks({ families }: { families: FormFamily[] }) {
  return (
    <nav aria-label="Form Families" className="flex flex-wrap gap-x-2 gap-y-1">
      {families.map((family) => (
        <JumpLink key={family.key} to={familyId(family.key)} className="bg-slot hover:bg-slot-hover text-blue-ink text-15 inline-flex min-h-11 items-center rounded-sm px-3 py-1 font-semibold">
          {nameAndNote(family)[0]}
        </JumpLink>
      ))}
    </nav>
  )
}
