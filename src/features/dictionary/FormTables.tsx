import Link from 'next/link'
import type { ReactNode } from 'react'
import { MixedText } from '@/components/ui/mixed-text'
import { RubyText } from '@/components/ui/ruby-text'
import { familyId, formGloss, formPlace, groupByFamily, toHiragana, wordWithParenReading, type FormFamily, type FormRow } from '@/engine'
import { FamilyLinks } from '@/features/guide/FamilyLinks'
import { FormLink } from '@/features/guide/FormLink'
import { cn } from '@/lib/utils'
import { howItWorks } from './keyForms'

/** One spelling with its furigana. A reading that does not fit the kanji (ネ申だ is かみだ) stands above all that comes before the shared ending. */
function Spelling({ kanji, kana }: { kanji: string; kana: string }) {
  const text = wordWithParenReading(kanji, kana)
  if (text !== kanji || toHiragana(kanji) === toHiragana(kana)) return <RubyText text={text} />
  let end = 0
  while (kanji.at(-end - 1) === kana.at(-end - 1)) end++
  // A Stem can have no shared ending, and slice(0, -0) is empty.
  return <RubyText text={[{ text: kanji.slice(0, kanji.length - end), ruby: kana.slice(0, kana.length - end) }, { text: kanji.slice(kanji.length - end) }]} />
}

/** Every spelling of a Form, each on its own line. */
export function Spellings({ row: { kanji, kana } }: { row: FormRow }) {
  if (kanji.length === 1) return <Spelling kanji={kanji[0]} kana={kana[0]} />
  return kanji.map((spelling, i) => (
    <p key={spelling}>
      {i > 0 && (
        <span className="sr-only" lang="en">
          or{' '}
        </span>
      )}
      <Spelling kanji={spelling} kana={kana[i]} />
    </p>
  ))
}

// A page has up to 100 cells and the build makes 7,900 pages, so the looks of all cells are one text on the frame. The tables are grids at every width, so their roles are written out.
const TABLES = cn(
  '[&_table]:block [&_table]:text-left [&_tbody]:block [&_thead]:block',
  '[&_tr]:grid [&_tr]:items-baseline [&_tr]:gap-x-4 [&_tr]:border-b [&_tr]:py-2',
  '[&_thead_th]:text-muted-foreground [&_thead_th]:text-sm [&_thead_th]:font-semibold',
  '[&_tbody_th]:text-base [&_tbody_th]:leading-normal [&_tbody_th]:font-bold [&_tbody_th]:text-pretty',
  '[&_small]:text-muted-foreground [&_small]:text-sm [&_small]:font-normal',
  '[&_td]:text-17 [&_td]:font-medium [&_td]:leading-[1.9] [&_td]:text-balance [&_td]:wrap-anywhere md:[&_td]:text-19 [&_td_p]:leading-[1.9] [&_td_p+p]:mt-2 md:[&_td_p+p]:mt-0.5',
)
const GRID = '[&_tr]:grid-cols-2 md:[&_tr]:grid-cols-[6fr_7fr_7fr] [&_thead_th:first-child]:sr-only md:[&_thead_th:first-child]:not-sr-only [&_tbody_th]:col-span-2 md:[&_tbody_th]:col-span-1 md:[&_small]:block'
const LIST = '[&_tbody]:gap-x-10 md:[&_tbody]:grid md:[&_tbody]:grid-cols-2 [&_tr]:grid-cols-[minmax(0,150px)_minmax(0,1fr)] [&_small]:block'

/** The name and the Form Gloss of a Form. The name opens its page. */
function NameCell({ row, group, label }: { row: FormRow; group: string; label: string }) {
  return (
    <th role="rowheader" scope="row">
      <FormLink form={row.form} prefetch={false}>
        {label}
      </FormLink>{' '}
      <small>
        <MixedText text={formGloss(row.form, group)} />
      </small>
    </th>
  )
}

const FormCell = ({ row }: { row?: FormRow }) => (
  <td role="cell" lang="ja">
    {row && <Spellings row={row} />}
  </td>
)

function Table({ label, columns, className, children }: { label: string; columns: string[]; className: string; children: ReactNode }) {
  return (
    <table role="table" aria-label={label} className={className}>
      <thead role="rowgroup" className={columns.length === 2 ? 'sr-only' : undefined}>
        <tr role="row">
          {columns.map((name) => (
            <th key={name} role="columnheader" scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">{children}</tbody>
    </table>
  )
}

const ROWS = [
  { label: 'Plain non-past', polite: false, past: false },
  { label: 'Plain past', polite: false, past: true },
  { label: 'Polite non-past', polite: true, past: false },
  { label: 'Polite past', polite: true, past: true },
]

/** One Form Family: the Forms that have a negative beside them, then the others as a list. */
function Family({ family, rows, group }: { family: FormFamily; rows: FormRow[]; group: string }) {
  const id = familyId(family.key)
  const grid = ROWS.map(({ label, polite, past }) => {
    const [positive, negative] = [false, true].map((isNegative) =>
      rows.find(({ form }) => {
        const { cell } = formPlace(form)
        return cell && cell.polite === polite && cell.past === past && cell.negative === isNegative
      }),
    )
    return { label, positive, negative }
  }).filter(({ positive, negative }) => positive || negative)
  const list = rows.filter((row) => !formPlace(row.form).cell)
  return (
    <section aria-labelledby={id} className="mt-8">
      <div className="border-foreground flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 pb-1.5">
        <h3 id={id} className="text-lg leading-normal font-extrabold">
          <MixedText text={family.label} />
        </h3>
        <Link href={howItWorks(group, family.key)} prefetch={false} className="text-blue-ink text-15 -my-1.25 py-1.25 underline underline-offset-4">
          How it works<span className="sr-only">: <MixedText text={family.label} /></span>
        </Link>
      </div>
      {grid.length > 0 && (
        <Table label={family.label} columns={['Form', 'Positive', 'Negative']} className={GRID}>
          {grid.map(({ label, positive, negative }) => (
            <tr key={label} role="row">
              <NameCell row={(positive ?? negative)!} group={group} label={label} />
              <FormCell row={positive} />
              <FormCell row={negative} />
            </tr>
          ))}
        </Table>
      )}
      {list.length > 0 && (
        <Table label={`${family.label}: list`} columns={['Form', 'Spelling']} className={LIST}>
          {list.map((row) => (
            <tr key={row.form} role="row">
              <NameCell row={row} group={group} label={row.label} />
              <FormCell row={row} />
            </tr>
          ))}
        </Table>
      )}
    </section>
  )
}

/** Every Form of a Word by Form Family. */
export function FormTables({ forms, group }: { forms: FormRow[]; group: string }) {
  const families = groupByFamily(forms, (row) => row.form)
  return (
    <div className={TABLES}>
      {families.length > 1 && <FamilyLinks families={families.map(({ family }) => family)} />}
      {families.map(({ family, items }) => (
        <Family key={family.key} family={family} rows={items} group={group} />
      ))}
    </div>
  )
}
