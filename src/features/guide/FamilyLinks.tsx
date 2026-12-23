import { JumpLink } from '@/components/ui/jump-link'
import { familyId, familyName, type FormFamily } from '@/engine'

/** Links to the Form Families of the same page. */
export function FamilyLinks({ families }: { families: FormFamily[] }) {
  return (
    <nav aria-label="Form Families" className="flex flex-wrap gap-x-2 gap-y-1">
      {families.map((family) => (
        <JumpLink key={family.key} to={familyId(family.key)} className="bg-slot hover:bg-slot-hover text-blue-ink text-15 inline-flex min-h-11 items-center rounded-sm px-3 py-1 font-semibold">
          {familyName(family)[0]}
        </JumpLink>
      ))}
    </nav>
  )
}
