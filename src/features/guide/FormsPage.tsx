import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { CardLinkShort } from '@/components/ui/card'
import { ListGroup, ListGroupLink } from '@/components/ui/list-group'
import { MixedText } from '@/components/ui/mixed-text'
import { FORM_FAMILIES, formGloss, groupByFamily } from '@/engine'
import { RESOURCES_CRUMB } from '@/lib/site'
import { FamilyLinks, familyId, nameAndNote } from './FamilyLinks'
import { ALL_FORMS, formLabel, formSlug, GUIDES, taberuForm } from './guideData'

export function FormsPage() {
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['Forms', '/forms']]}>
      <ReadingTitle>Forms</ReadingTitle>
      <p className="text-17 mt-1 leading-[1.65]">
        <MixedText text={`${ALL_FORMS.length} Forms in ${FORM_FAMILIES.length} Form Families, all shown with 食べる (to eat).`} />
      </p>
      <nav aria-label="Guides" className="mt-5 flex flex-wrap gap-3">
        {GUIDES.map(({ slug, title }) => (
          <CardLinkShort key={slug} href={`/forms/${slug}`}>
            {title}
          </CardLinkShort>
        ))}
      </nav>
      <div className="mt-5">
        <FamilyLinks families={FORM_FAMILIES} />
      </div>
      {groupByFamily(ALL_FORMS, (form) => form).map(({ family, items }) => {
        const [name, note] = nameAndNote(family)
        return (
          <ListGroup key={family.key} id={familyId(family.key)} title={name} note={note && <MixedText text={note} />}>
            {items.map((form) => (
              <ListGroupLink key={form} href={`/forms/${formSlug(form)}`}>
                <span lang="ja" className="text-19 block leading-normal font-bold">
                  {taberuForm(form)}
                </span>{' '}
                <span className="text-muted-foreground text-15 block leading-normal">
                  <span className="text-foreground font-semibold">{formLabel(form)}</span> · <MixedText text={formGloss(form)} />
                </span>
              </ListGroupLink>
            ))}
          </ListGroup>
        )
      })}
    </ReadingPage>
  )
}
