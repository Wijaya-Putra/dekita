import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Where an Example Sentence comes from: Tatoeba (with its id), OpenJLPT, or written for this site. */
interface SentenceSource {
  source: 'tatoeba' | 'openjlpt' | 'site'
  id?: number
}

/** One Example Sentence of the list. `ja` is the sentence with its marks, and maybe its furigana; `below` stands under it, such as the romaji. */
export interface ExampleItem extends SentenceSource {
  ja: ReactNode
  below?: ReactNode
  en: string
}

/**
 * Example Sentences with a number each, the translation beside the sentence, or below it on a phone, and one line with all sources under them.
 * `furigana` keeps room for furigana on every line, so that the text does not move when the learner turns it off.
 */
export function ExampleList({ items, furigana = false }: { items: ExampleItem[]; furigana?: boolean }) {
  return (
    <>
      <ol className="border-t">
        {items.map(({ ja, below, en }, i) => (
          <li key={i} className="grid grid-cols-[24px_minmax(0,1fr)] items-baseline gap-x-2 gap-y-0.5 border-b py-3.5 md:grid-cols-[28px_minmax(0,1.15fr)_minmax(0,1fr)] md:gap-x-3">
            <span className="text-muted-foreground text-sm tabular-nums">{i + 1}</span>{' '}
            <div>
              <p lang="ja" className={cn('text-xl font-medium text-pretty wrap-anywhere [word-break:auto-phrase]', furigana ? 'leading-[2.3]' : 'leading-[1.7]')}>
                {ja}
              </p>
              {below}
            </div>{' '}
            <p className="text-ink-soft col-start-2 text-base leading-[1.6] md:col-start-3">{en}</p>
          </li>
        ))}
      </ol>
      <SentenceSources sources={items} />
    </>
  )
}

const SOURCE_NAMES = { openjlpt: 'OpenJLPT', site: 'written for this site' }

/** "1–3 OpenJLPT · 4 Tatoeba #7927766": the sources by the number of the sentence. Neighbours with the same source share one entry. */
function SentenceSources({ sources }: { sources: SentenceSource[] }) {
  const entries: Array<SentenceSource & { from: number; to: number }> = []
  for (const [i, { source, id }] of sources.entries()) {
    const last = entries.at(-1)
    if (last && source !== 'tatoeba' && last.source === source) last.to = i + 1
    else entries.push({ source, id, from: i + 1, to: i + 1 })
  }
  return (
    <p className="text-muted-foreground text-13 mt-3 leading-[1.8]">
      Sentence sources:{' '}
      {entries.map(({ source, id, from, to }, i) => (
        <span key={from}>
          {i > 0 && ' '}
          <span className="whitespace-nowrap">
            {from === to ? from : `${from}–${to}`}{' '}
            {source === 'tatoeba' ? (
              <a href={`https://tatoeba.org/sentences/show/${id}`} className="hover:text-foreground underline underline-offset-3" target="_blank" rel="noreferrer">
                Tatoeba #{id}
              </a>
            ) : (
              SOURCE_NAMES[source]
            )}
            {i < entries.length - 1 && ' ·'}
          </span>
        </span>
      ))}
    </p>
  )
}
