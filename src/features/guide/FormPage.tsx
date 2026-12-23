import Link from 'next/link'
import type { ReactNode } from 'react'
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { GROUP_HIGHLIGHTS } from '@/engine'
import type { GrammarPattern } from '@/features/grammar/grammarData'
import { RESOURCES } from '@/lib/site'
import { formLabel, formSlug, type FormGuide, type GuideGroup } from './guideData'
import { MarginNote, TextWithNote } from './MarginNote'

/** A link to the page of a Form; the dictionary form has no page, so it stays text. */
export function FormLink({ form, children }: { form: string; children?: ReactNode }) {
  if (form === 'dictionary') return <span>{children ?? 'Dictionary form'}</span>
  return (
    <Link href={`/forms/${formSlug(form)}`} className="underline underline-offset-4">
      {children ?? formLabel(form)}
    </Link>
  )
}

/** The example Word and its conjugation; the conjugated Word carries the Verb Group highlighter. */
function Example({ row, group }: { row: GuideGroup['rows'][number]; group: string }) {
  if (!row.example) return null
  return (
    <>
      <Link href={`/dictionary/${encodeURIComponent(row.example.key)}`} className="underline underline-offset-4">
        {row.example.dictionary}
      </Link>{' '}
      → <mark className="text-foreground rounded-sm px-0.5" style={{ backgroundColor: GROUP_HIGHLIGHTS[group] }}>{row.example.result}</mark>{' '}
      <span className="text-muted-foreground">({row.example.reading})</span>
    </>
  )
}

/** The rule of each Verb Group, in its highlighter color; the Verb Group name stays as text, so color is never the only signal. */
function RuleTable({ groups }: { groups: GuideGroup[] }) {
  if (!groups.length) return null
  return (
    <section className="space-y-2">
      <h2 id="rules" className="text-xl font-semibold">
        Rules
      </h2>
      <div className="overflow-x-auto">
        <table aria-labelledby="rules" className="w-full text-sm">
          <thead className="text-muted-foreground border-b text-left">
            <tr>
              <th scope="col" className="p-2 font-medium">
                Verb Group
              </th>
              <th scope="col" className="p-2 font-medium">
                Rule
              </th>
              <th scope="col" className="p-2 font-medium">
                Example
              </th>
            </tr>
          </thead>
          <tbody>
            {groups.flatMap(({ group, label, rows }) =>
              rows.map((row, i) => (
                <tr key={`${group}-${i}`} className={i === 0 ? 'border-t' : ''}>
                  <th scope="row" className="p-2 text-left align-top font-normal">
                    {i === 0 && (
                      <span className="rounded-sm px-1.5 py-0.5" style={{ backgroundColor: GROUP_HIGHLIGHTS[group] }}>
                        {label}
                      </span>
                    )}
                  </th>
                  <td className="jp-text p-2" lang="ja">
                    <span className="rounded-sm px-1" style={{ backgroundColor: GROUP_HIGHLIGHTS[group] }}>
                      {row.rule}
                    </span>
                  </td>
                  <td className="jp-text p-2" lang="ja">
                    <Example row={row} group={group} />
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** The exceptions as a margin note: each exception group, then its rules and examples. */
function ExceptionsNote({ groups }: { groups: GuideGroup[] }) {
  return (
    <MarginNote title="Exceptions">
      <table aria-label="Exceptions" className="w-full">
        {groups.map(({ group, label, rows }) => (
          <tbody key={group}>
            <tr>
              <th scope="colgroup" colSpan={2} className="pt-2 text-left font-normal">
                <span className="rounded-sm px-1.5 py-0.5" style={{ backgroundColor: GROUP_HIGHLIGHTS[group] }}>
                  {label}
                </span>
              </th>
            </tr>
            {rows.map((row, i) => (
              <tr key={i}>
                <td className="jp-text py-1 pr-2 align-top" lang="ja">
                  {row.rule}
                </td>
                <td className="jp-text py-1" lang="ja">
                  <Example row={row} group={group} />
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </MarginNote>
  )
}

/** One Guide page: the prose from MDX, then the rule tables and the Form map links that the engine generates. */
export function FormPage({ guide, patterns = [], children }: { guide: FormGuide; patterns?: GrammarPattern[]; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl space-y-8 p-4 md:p-6 lg:max-w-page">
      <BreadcrumbJsonLd trail={[RESOURCES, ['Forms', '/forms'], [guide.label, `/forms/${formSlug(guide.form)}`]]} />
      <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
        <Link href="/forms" className="hover:text-foreground underline underline-offset-4">
          Forms
        </Link>
      </nav>
      <h1 className="text-4xl font-semibold">{guide.label}</h1>
      <TextWithNote note={guide.exceptions.length > 0 && <ExceptionsNote groups={guide.exceptions} />}>
        <div className="space-y-4">{children}</div>
        <RuleTable groups={guide.rules} />
      </TextWithNote>
      <section aria-labelledby="related" className="space-y-2">
        <h2 id="related" className="text-xl font-semibold">
          Related Forms
        </h2>
        <p>
          Builds on: <FormLink form={guide.parent} />
        </p>
        {guide.children.length > 0 && (
          <p>
            Forms that build on it:{' '}
            {guide.children.map((child, i) => (
              <span key={child}>
                {i > 0 && ', '}
                <FormLink form={child} />
              </span>
            ))}
          </p>
        )}
      </section>
      {patterns.length > 0 && (
        <section aria-labelledby="grammar" className="space-y-2">
          <h2 id="grammar" className="text-xl font-semibold">
            Grammar Patterns that use it
          </h2>
          <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {patterns.map((p) => (
              <li key={p.slug}>
                <Link href={`/grammar/${p.slug}`} className="jp-text underline underline-offset-4" lang="ja">
                  {p.pattern}
                </Link>{' '}
                <span className="text-muted-foreground text-sm">JLPT {p.level}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
