import Link from 'next/link'
import { Fragment } from 'react'
import { Button } from '@/components/ui/button'
import { ChangedPart } from '@/components/ui/changed-part'
import { LevelBadge } from '@/components/ui/level-badge'
import { MixedText } from '@/components/ui/mixed-text'
import { PatternName } from '@/features/grammar/PatternName'
import { BASIC } from './explain'
import type { Chosen, EnglishPattern, FoundSentence, FromEnglish } from './englishHelp'
import { PractiseLink } from './PractiseLink'
import type { Sentence } from './sentence'
import type { UseFromEnglish } from './useFromEnglish'

const PATTERNS = 3

/** Grammar of the English that the Japanese does not have. `japanese` is what the page shows now, with the choices of the learner. */
export function LostGrammar({ found, japanese }: { found: FromEnglish | null; japanese: string }) {
  const lost = found?.lostIn(japanese) ?? []
  return (
    <div aria-live="polite">
      {lost.map(({ text, patterns }) => (
        <div key={text} className="bg-panel mt-3.5 rounded-lg px-4.5 py-4">
          <p className="text-lg leading-[1.4] font-extrabold">The Japanese may have lost “{text}”</p>
          <p className="text-15 text-ink-soft mt-0.5 leading-[1.6]">It has none of the usual ways to say it. {patterns.length > 1 ? 'These Grammar Patterns say it:' : 'This Grammar Pattern says it:'}</p>
          <ul role="list" className="mt-1">
            {patterns.map((pattern) => (
              <li key={pattern.slug} className="text-17 flex flex-wrap items-baseline gap-x-2.5 leading-[1.6]">
                <SmallPattern pattern={pattern} /> <span>{pattern.meaning}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

const chosenIn = ({ choices, style }: Sentence): Chosen => ({
  words: choices.flatMap(({ value, options }) => options.find((option) => option.value === value)?.ja ?? []),
  style: style.now,
})

/** The Grammar Patterns of the English and the real sentences. They need no translator. `sentence` is the explained Japanese, once there is one. */
export function GrammarAndSentences({ english, from: { found, hasFailed, load }, sentence, hasJapanese }: { english: string; from: UseFromEnglish; sentence: Sentence | null; hasJapanese: boolean }) {
  if (hasFailed) {
    return (
      <p className="mt-11 flex flex-wrap items-center gap-x-4 gap-y-2">
        The grammar of your English and the real sentences did not load.
        <Button variant="outline" onClick={load}>
          Load the grammar again
        </Button>
      </p>
    )
  }
  if (!found) return null
  const sentences = found.sentencesLike(sentence ? chosenIn(sentence) : undefined)
  const isEmpty = !found.phrases.length && !sentences.length
  return (
    <>
      {found.phrases.length > 0 && <GrammarOfEnglish english={english} found={found} sentence={sentence} />}
      {sentences.length > 0 && <RealSentences sentences={sentences} />}
      {isEmpty && !hasJapanese && (
        <p className="text-17 mt-11 max-w-[68ch] leading-[1.65]">
          The site has no Grammar Pattern and no real sentence for this. Try a shorter part, such as “have to” or “even if”, or look through the{' '}
          <Link href="/grammar" prefetch={false} className="underline underline-offset-4">
            Grammar Patterns
          </Link>
          .
        </p>
      )}
    </>
  )
}

function GrammarOfEnglish({ english, found, sentence }: { english: string; found: FromEnglish; sentence: Sentence | null }) {
  // The explanation of the Japanese shows these already.
  const above = new Set(sentence?.explanation.patterns.filter(({ slug }) => !BASIC.has(slug)).map(({ slug }) => slug))
  const patterns = found.patterns.filter(({ slug }) => !above.has(slug))
  const said = found.saidWith(above)
  const more = patterns.slice(PATTERNS)
  return (
    <section aria-labelledby="found" className="mt-11">
      <h2 id="found" className="text-xl leading-[1.4] font-extrabold">
        Grammar in your sentence
      </h2>
      <p className="mt-1.5 text-2xl leading-[1.6] font-bold wrap-anywhere md:text-26">
        <Marked text={english} marks={found.phrases.flatMap(({ marks }) => marks)} />
      </p>
      {said.map(({ text, pattern }) => (
        <p key={text} className="text-17 mt-1.5 leading-[1.6]">
          “{text}” is <PatternName pattern={pattern.pattern} labelClassName="text-sm font-normal" /> in the Japanese.
        </p>
      ))}
      {said.length > 0 && patterns.length > 0 && <h3 className="mt-6 text-lg leading-[1.4] font-extrabold">Other patterns for your English</h3>}
      {patterns.slice(0, PATTERNS).map((pattern) => (
        <PatternRow key={pattern.slug} pattern={pattern} Heading={said.length > 0 ? 'h4' : 'h3'} />
      ))}
      {more.length > 0 && (
        <div className="pt-5">
          <p className="text-15 text-ink-soft leading-normal font-bold">More patterns with this meaning</p>
          <ul role="list" className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            {more.map((pattern) => (
              <li key={pattern.slug}>
                <SmallPattern pattern={pattern} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function SmallPattern({ pattern: { slug, pattern, level } }: { pattern: EnglishPattern }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Link href={`/grammar/${slug}`} prefetch={false} className="group inline-block py-1.5 font-semibold">
        {/* A line of its own, because an underline does not reach the inline-flex names. */}
        <span className="border-b border-current group-hover:border-b-2">
          <PatternName pattern={pattern} labelClassName="text-sm font-normal" />
        </span>
      </Link>
      <span className="text-ink-soft text-sm">{level}</span>
    </span>
  )
}

function PatternRow({ pattern: { slug, pattern, level, meaning }, Heading }: { pattern: EnglishPattern; Heading: 'h3' | 'h4' }) {
  return (
    <article className="grid items-start gap-x-7 gap-y-2.5 border-b py-5 md:grid-cols-[minmax(0,1fr)_auto]">
      <div>
        <Heading id={`english-${slug}`} className="text-2xl leading-[1.5] font-extrabold">
          <PatternName pattern={pattern} labelClassName="text-base font-semibold" />{' '}
          <span className="ml-1.5 align-middle">
            <LevelBadge level={level} />
          </span>
        </Heading>
        <p className="text-17 leading-[1.6]">
          <MixedText text={meaning} />
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <PractiseLink slug={slug} describedBy={`english-${slug}`} />
        <Button asChild variant="outline" className="h-12 px-5 text-lg">
          <Link href={`/grammar/${slug}`} prefetch={false} aria-describedby={`english-${slug}`}>
            See pattern
          </Link>
        </Button>
      </div>
    </article>
  )
}

function RealSentences({ sentences }: { sentences: FoundSentence[] }) {
  return (
    <section aria-labelledby="like" className="mt-11">
      <h2 id="like" className="text-xl leading-[1.4] font-extrabold">
        Real sentences like yours
      </h2>
      <ol role="list" className="mt-2.5 border-t">
        {sentences.map(({ english, japanese, id, isMarked }, i) => (
          <li key={id} className="grid grid-cols-[24px_minmax(0,1fr)] items-baseline gap-x-2 gap-y-0.5 border-b py-3.5 md:grid-cols-[28px_minmax(0,1.15fr)_minmax(0,1fr)] md:gap-x-3">
            <span className="text-muted-foreground text-sm tabular-nums">{i + 1}</span>{' '}
            <p lang="ja" className="text-19 leading-[1.7] text-pretty wrap-anywhere [word-break:auto-phrase]">
              {isMarked ? japanese.split(/[【】]/).map((part, k) => (k % 2 ? <ChangedPart key={k}>{part}</ChangedPart> : part)) : japanese}
            </p>{' '}
            <p className="text-ink-soft col-start-2 text-base leading-[1.6] md:col-start-3">
              {english}{' '}
              <a href={`https://tatoeba.org/sentences/show/${id}`} target="_blank" rel="noreferrer" aria-label={`Source: Tatoeba ${id}`} className="hover:text-foreground inline-block py-0.5 underline underline-offset-4">
                Source
              </a>
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Marked({ text, marks }: { text: string; marks: Array<[number, number]> }) {
  const sorted = [...marks].sort(([a], [b]) => a - b)
  return (
    <>
      {sorted.map(([start, end], i) => (
        <Fragment key={start}>
          {text.slice(sorted[i - 1]?.[1] ?? 0, start)}
          <ChangedPart>{text.slice(start, end)}</ChangedPart>
        </Fragment>
      ))}
      {text.slice(sorted.at(-1)?.[1] ?? 0)}
    </>
  )
}
