import Link from 'next/link'
import { ReadingPage, ReadingSection } from '@/components/layout/ReadingPage'
import { Button } from '@/components/ui/button'
import { ExampleList } from '@/components/ui/example-list'
import { GroupLabel } from '@/components/ui/group-label'
import { LevelBadge, TitleBadge } from '@/components/ui/level-badge'
import { MixedText } from '@/components/ui/mixed-text'
import { kanjiForm, type ExampleSentence, type FormRow, type JlptLevel, type Word } from '@/engine'
import { wordPath } from '@/lib/site'
import { cn } from '@/lib/utils'
import { FormTables, Spellings } from './FormTables'
import { keyForms } from './keyForms'

// shortcut: a Word can have 85 Example Sentences; the page shows the first ones. Add paging when a learner asks for more.
const MAX_SENTENCES = 10
/** More meanings than this go below "Practise this Word", so that it stays near the top. */
const MAX_TOP_MEANINGS = 5

export interface WordPageProps {
  wordKey: string
  word: Word
  /** Every JMdict meaning, one per sense, with the usual one first; falls back to the short meaning. */
  meanings: string[]
  /** The curated sentence first, then the Tatoeba sentences, each once. */
  sentences: Array<Pick<ExampleSentence, 'jp' | 'en' | 'id'>>
  /** What a learner must know about the Word beside its Verb Group. */
  note?: string
  /** False for a Word with only one Form: no question can ask it. */
  canPractise: boolean
  forms: FormRow[]
}

function MoreMeanings({ meanings, className }: { meanings: string[]; className: string }) {
  return (
    <ol start={2} aria-label="More meanings" className={cn('text-ink-soft text-17 list-decimal space-y-0.5 pl-5.5 leading-[1.6] text-pretty', className)}>
      {meanings.map((meaning) => (
        <li key={meaning}>{meaning}</li>
      ))}
    </ol>
  )
}

/** The Verb Group and the few Forms that the others build on. */
function KeyForms({ group, forms, note }: Pick<WordPageProps, 'forms' | 'note'> & { group: string }) {
  return (
    <section aria-label="Key Forms" className="bg-panel mt-6 rounded-lg px-5.5 py-4">
      <dl className="flex flex-wrap gap-x-10 gap-y-3">
        <div>
          <dt className="text-muted-foreground text-sm">Verb Group</dt>
          <dd className="mt-1.5">
            <GroupLabel group={group} />
          </dd>
        </div>
        {keyForms(group, forms).map((row) => (
          <div key={row.form}>
            <dt className="text-muted-foreground text-sm">{row.label}</dt>
            <dd lang="ja" className="text-19 leading-[2.3] font-bold text-balance [&>p]:leading-[2.3]">
              <Spellings row={row} />
            </dd>
          </div>
        ))}
      </dl>
      {note && (
        <p className="text-15 mt-2 leading-[1.7] text-pretty">
          <MixedText text={note} />
        </p>
      )}
    </section>
  )
}

/** One Dictionary page: everything about one Word, with a table of every Form. */
export function WordPage({ wordKey, word, meanings: [meaning, ...others], sentences, note, canPractise, forms }: WordPageProps) {
  const spelling = kanjiForm(word.dictionary)
  const othersOnTop = others.length <= MAX_TOP_MEANINGS
  return (
    <ReadingPage trail={[['Dictionary', '/dictionary'], [spelling, wordPath(wordKey)]]}>
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 md:flex-1">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 lang="ja" className={cn('leading-[1.35] font-extrabold tracking-[-0.01em] wrap-anywhere [word-break:auto-phrase]', spelling.length > 8 ? 'text-26 md:text-34' : 'text-4xl md:text-44')}>
              {spelling}
            </h1>{' '}
            {word.reading !== spelling && (
              <span lang="ja" className="text-muted-foreground text-xl wrap-anywhere">
                {word.reading}
              </span>
            )}{' '}
            {word.level ? <LevelBadge level={word.level as JlptLevel} /> : <span className="text-muted-foreground text-sm">No JLPT Level</span>}{' '}
            {word.common !== false && <TitleBadge>Common Word</TitleBadge>}
          </div>
          <h2 className="sr-only">Meanings</h2>
          <p className={cn('mt-2 leading-[1.4] font-bold text-pretty', meaning.length > 80 ? 'text-lg md:text-xl' : 'text-xl md:text-2xl')}>{meaning}</p>
          {others.length > 0 && othersOnTop && <MoreMeanings meanings={others} className="mt-1" />}
        </div>
        {canPractise && (
          <Button asChild size="lg" className="md:mt-9">
            <Link href={`/practice?word=${encodeURIComponent(wordKey)}`}>Practise this Word</Link>
          </Button>
        )}
      </header>
      {!othersOnTop && <MoreMeanings meanings={others} className="mt-6 gap-x-10 pl-8 md:mt-3 md:columns-2 [&>li]:break-inside-avoid" />}
      <KeyForms group={word.group} forms={forms} note={note} />
      {sentences.length > 0 && (
        <ReadingSection id="sentences" title="Example Sentences">
          <ExampleList items={sentences.slice(0, MAX_SENTENCES).map(({ jp, en, id }) => ({ ja: jp, en, id, source: id ? 'tatoeba' : 'site' }))} />
        </ReadingSection>
      )}
      <ReadingSection id="forms" title="Every Form">
        <FormTables forms={forms} group={word.group} />
      </ReadingSection>
    </ReadingPage>
  )
}
