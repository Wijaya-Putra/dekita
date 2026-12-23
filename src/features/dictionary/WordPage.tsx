import Link from 'next/link'
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formSlug, GROUP_HIGHLIGHTS, GROUP_LABELS, kanjiForm, type ExampleSentence, type FormRow, type Word } from '@/engine'
import { formGloss, formPlace, groupByFamily, type FormFamily } from '@/engine'
import { wordPath } from '@/lib/site'

// shortcut: a Word can have 85 Example Sentences; the page shows the first ones. Add paging when a learner asks for more.
const MAX_SENTENCES = 10

export interface WordPageProps {
  wordKey: string
  word: Word
  /** Every JMdict meaning, one per sense; falls back to the short meaning. */
  meanings: string[]
  /** The curated sentence first, then the Tatoeba sentences, each once. */
  sentences: Array<Pick<ExampleSentence, 'jp' | 'en'>>
  forms: FormRow[]
}

/** One Dictionary page: everything about one Word, with a table of every Form. */
export function WordPage({ wordKey, word, meanings, sentences, forms }: WordPageProps) {
  const spelling = kanjiForm(word.dictionary)
  const allSentences = sentences.slice(0, MAX_SENTENCES)

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-4 md:p-6">
      <BreadcrumbJsonLd trail={[['Dictionary', '/dictionary'], [spelling, wordPath(wordKey)]]} />
      <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
        <Link href="/dictionary" className="hover:text-foreground underline underline-offset-4">
          Dictionary
        </Link>
      </nav>

      <header className="space-y-3">
        <h1 className="jp-text text-4xl font-semibold" lang="ja">
          {spelling}
        </h1>
        <p className="jp-text text-muted-foreground text-xl" lang="ja">
          {word.reading}
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{word.level ? `JLPT ${word.level} (est.)` : 'No level'}</Badge>
          {word.common !== false && <Badge variant="secondary">Common Word</Badge>}
        </div>
        <Button asChild size="lg">
          <Link href={`/practice?word=${encodeURIComponent(wordKey)}`}>Practise this Word</Link>
        </Button>
      </header>

      <Summary word={word} forms={forms} />

      <section aria-labelledby="meanings" className="space-y-2">
        <h2 id="meanings" className="text-xl font-semibold">
          Meanings
        </h2>
        <ol className="list-decimal space-y-1 pl-6">
          {meanings.map((meaning) => (
            <li key={meaning}>{meaning}</li>
          ))}
        </ol>
      </section>

      {allSentences.length > 0 && (
        <section aria-labelledby="sentences" className="space-y-2">
          <h2 id="sentences" className="text-xl font-semibold">
            Example Sentences
          </h2>
          <ul className="space-y-3">
            {allSentences.map((sentence) => (
              <li key={sentence.jp}>
                <p className="jp-text" lang="ja">
                  {sentence.jp}
                </p>
                <p className="text-muted-foreground text-sm">{sentence.en}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="forms" className="space-y-4">
        <h2 id="forms" className="text-xl font-semibold">
          Every Form
        </h2>
        <FormTable forms={forms} group={word.group} />
      </section>
    </main>
  )
}

/** The part of a Form before a fixed ending: the verb stem from 〜ながら, the adjective stem from the dictionary form. */
function stemOf(forms: FormRow[], group: string): FormRow | undefined {
  const [form, ending] = forms.some((r) => r.form === 'nagara') ? ['nagara', 'ながら'] : group === 'i-adjective' ? ['dictionary', 'い'] : group === 'na-adjective' ? ['dictionary', 'だ'] : []
  const row = forms.find((r) => r.form === form)
  if (!row || !ending || !row.kanji[0].endsWith(ending)) return undefined
  return { ...row, kanji: [row.kanji[0].slice(0, -ending.length)], kana: [row.kana[0].slice(0, -ending.length)] }
}

/** The key facts first: the Verb Group in its highlighter color, the stem and the te-form. */
function Summary({ word, forms }: { word: Word; forms: FormRow[] }) {
  const stem = stemOf(forms, word.group)
  const te = forms.find((r) => r.form === 'te-form')
  return (
    <section aria-label="Summary">
      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2 border-y py-3">
        <dt className="text-muted-foreground text-sm">Verb Group</dt>
        <dd>
          <span className="rounded-sm px-1.5 py-0.5" style={{ backgroundColor: GROUP_HIGHLIGHTS[word.group] }}>
            {GROUP_LABELS[word.group] ?? word.group}
          </span>
        </dd>
        {stem && (
          <>
            <dt className="text-muted-foreground text-sm">Stem</dt>
            <dd>
              <Spellings row={stem} />
            </dd>
          </>
        )}
        {te && (
          <>
            <dt className="text-muted-foreground text-sm">Te-form</dt>
            <dd>
              <Spellings row={te} />
            </dd>
          </>
        )}
      </dl>
    </section>
  )
}

const ROWS = [
  { label: 'Plain non-past', polite: false, past: false },
  { label: 'Plain past', polite: false, past: true },
  { label: 'Polite non-past', polite: true, past: false },
  { label: 'Polite past', polite: true, past: true },
]

/** Each spelling on its own line, with its kana under it when the kana differs. */
function Spellings({ row }: { row: FormRow }) {
  return (
    <ul className="space-y-1">
      {row.kanji.map((kanji, i) => (
        <li key={kanji} lang="ja" className="jp-text">
          <span className={i === 0 ? 'font-medium' : ''}>{kanji}</span>
          {row.kana[i] && row.kana[i] !== kanji && <span className="text-muted-foreground block text-xs">{row.kana[i]}</span>}
        </li>
      ))}
    </ul>
  )
}

/** The Guide page that a Form Family's "?" opens. The plain dictionary form has no page, and "other" has no one Form. */
function familyGuideHref(family: FormFamily): string {
  if (family.key === '') return '/forms/polite'
  if (family.key === 'keigo') return '/forms/' + formSlug('sonkeigo')
  if (family.key === 'other') return '/forms/form-map'
  return '/forms/' + formSlug(family.key)
}

/** Every Form in one table: a heading row per Form Family, Positive and Negative columns, one gloss per row. */
function FormTable({ forms, group }: { forms: FormRow[]; group: string }) {
  return (
    <table aria-label="Every Form" className="w-full table-fixed border-collapse text-sm">
      <colgroup>
        <col className="w-[34%]" />
        <col />
        <col />
      </colgroup>
      <thead className="text-muted-foreground text-left">
        <tr>
          <td />
          <th scope="col" className="p-2 font-medium">
            Positive
          </th>
          <th scope="col" className="p-2 font-medium">
            Negative
          </th>
        </tr>
      </thead>
      {groupByFamily(forms, (row) => row.form).map(({ family, items }) => (
        <FamilyRows key={family.key} family={family} rows={items} group={group} />
      ))}
    </table>
  )
}

function FamilyRows({ family, rows, group }: { family: FormFamily; rows: FormRow[]; group: string }) {
  const cellOf = (polite: boolean, past: boolean, negative: boolean) =>
    rows.find((row) => {
      const cell = formPlace(row.form).cell
      return cell && cell.polite === polite && cell.past === past && cell.negative === negative
    })
  const gridRows = ROWS.filter((r) => cellOf(r.polite, r.past, false) || cellOf(r.polite, r.past, true))
  const listRows = rows.filter((row) => !formPlace(row.form).cell)
  return (
    <tbody>
      <tr className="border-foreground border-b">
        <td colSpan={3} className="px-2 pt-6 pb-1">
          <h3 className="flex items-center gap-2 font-semibold">
            {family.label}
            <Link
              href={familyGuideHref(family)}
              aria-label={`${family.label} in Forms`}
              className="text-muted-foreground hover:text-foreground inline-flex size-5 items-center justify-center rounded-full border text-xs"
            >
              ?
            </Link>
          </h3>
        </td>
      </tr>
      {gridRows.map((r) => {
        const positive = cellOf(r.polite, r.past, false)
        const negative = cellOf(r.polite, r.past, true)
        return (
          <tr key={r.label} className="border-b align-top">
            <th scope="row" className="p-2 text-left font-normal">
              {r.label}
              <span className="text-muted-foreground block text-xs">{formGloss((positive ?? negative)!.form, group)}</span>
            </th>
            {[positive, negative].map((row, i) => (
              <td key={i} className="p-2">
                {row && <Spellings row={row} />}
              </td>
            ))}
          </tr>
        )
      })}
      {listRows.map((row) => (
        <tr key={row.form} className="border-b align-top">
          <th scope="row" className="p-2 text-left font-normal">
            {row.label}
            <span className="text-muted-foreground block text-xs">{formGloss(row.form, group)}</span>
          </th>
          <td colSpan={2} className="p-2">
            <Spellings row={row} />
          </td>
        </tr>
      ))}
    </tbody>
  )
}
