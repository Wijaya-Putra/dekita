import Link from 'next/link'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { CardLink } from '@/components/ui/card'
import { FORM_FAMILIES, formGloss, groupByFamily } from '@/engine'
import { formLabel, formSlug, ALL_FORMS, GUIDES, taberuForm } from '@/features/guide/guideData'
import { pageMetadata, RESOURCES_CRUMB } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Forms: every Japanese verb and adjective Form with its rule',
  description: 'Every Form of Japanese verbs and adjectives, from the negative to keigo: what it means, when to use it, and the rule for each Verb Group.',
  path: '/forms',
})

// The plain family has the empty key; its section needs a real id.
const familyId = (key: string) => (key ? key.replaceAll(' ', '-') : 'plain')

export default function FormsPage() {
  return (
    <main className="mx-auto max-w-page space-y-8 p-4 md:p-6">
      <Breadcrumb trail={[RESOURCES_CRUMB, ['Forms', '/forms']]} />
      <header className="space-y-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black">Forms</h1>
          <p className="text-muted-foreground">
            {ALL_FORMS.length} Forms in {FORM_FAMILIES.length} Form Families. Every card shows the Form of{' '}
            <span lang="ja" className="text-foreground font-bold">
              食べる
            </span>{' '}
            (to eat).
          </p>
          <p className="text-muted-foreground text-sm">
            Start here:{' '}
            {GUIDES.map(({ slug, title }, i) => (
              <span key={slug}>
                {i > 0 && ', '}
                <Link href={`/forms/${slug}`} className="text-primary underline underline-offset-4">
                  {title}
                </Link>
              </span>
            ))}
          </p>
        </div>
        <nav aria-label="Form Families" className="flex flex-wrap gap-2">
          {FORM_FAMILIES.map((family) => (
            <a key={family.key} href={`#${familyId(family.key)}`} className="bg-muted hover:bg-accent hover:text-primary rounded-sm px-3 py-2 text-sm font-bold">
              {family.label}
            </a>
          ))}
        </nav>
      </header>
      {groupByFamily(ALL_FORMS, (form) => form).map(({ family, items }) => (
        <section key={family.key} id={familyId(family.key)} aria-labelledby={`h-${familyId(family.key)}`} className="space-y-3">
          <h2 id={`h-${familyId(family.key)}`} className="text-xl font-black">
            {family.label}
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3">
            {items.map((form) => (
              <CardLink
                key={form}
                href={`/forms/${formSlug(form)}`}
                className="shadow-raised-sm flex flex-col gap-0.5 px-4 py-3"
              >
                <span lang="ja" className="text-2xl font-bold">
                  {taberuForm(form)}
                </span>{' '}
                <span className="text-primary text-sm font-bold">{formLabel(form)}</span>{' '}
                <span className="text-muted-foreground text-sm">{formGloss(form)}</span>
              </CardLink>
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}
