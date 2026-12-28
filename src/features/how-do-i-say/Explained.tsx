import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LevelBadge } from '@/components/ui/level-badge'
import { MixedText } from '@/components/ui/mixed-text'
import { PatternName } from '@/features/grammar/PatternName'
import { BASIC, type Explanation, type Part, type PatternInfo } from './explain'
import { PractiseLink } from './PractiseLink'

/** How the Japanese sentence is built: its parts, each with the meaning and the reason, and its Grammar Patterns. */
export function Explained({ explanation: { parts, patterns } }: { explanation: Explanation }) {
  const main = patterns.filter(({ slug }) => !BASIC.has(slug)).reverse() // The most advanced JLPT Level first.
  const basic = patterns.filter(({ slug }) => BASIC.has(slug))
  return (
    <section aria-labelledby="built" className="mt-11">
      <h2 id="built" className="text-xl leading-[1.4] font-extrabold">
        How it is built
      </h2>
      {/* Safari reads a list without bullets as no list, unless it has the role. */}
      <ol role="list" className="mt-1.5">
        {parts.map((part) => (
          <PartRow key={part.start} part={part} />
        ))}
      </ol>
      {main.length > 0 && (
        <>
          <h3 className="mt-9 text-lg leading-[1.4] font-extrabold">Grammar Patterns in this sentence</h3>
          {main.map((pattern) => (
            <PatternArticle key={pattern.slug} pattern={pattern} />
          ))}
        </>
      )}
      {basic.length > 0 && (
        <div className="pt-5">
          <h3 className="text-15 text-ink-soft leading-normal font-bold">{main.length > 0 ? 'Basic patterns' : 'Basic Grammar Patterns in this sentence'}</h3>
          <ul role="list" className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            {basic.map(({ slug, pattern, level }) => (
              <li key={slug} className="flex items-center gap-1.5">
                <Link href={`/grammar/${slug}`} prefetch={false} className="group inline-block py-1.5 font-semibold">
                  {/* A line of its own, because an underline does not reach the inline-flex names. */}
                  <span className="border-b border-current group-hover:border-b-2">
                    <PatternName pattern={pattern} labelClassName="text-sm font-normal" />
                  </span>
                </Link>
                <span className="text-ink-soft text-sm">{level}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function PartRow({ part: { text, meaning, why, warning, note, link } }: { part: Part }) {
  return (
    <li className="text-17 grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-5 gap-y-1 border-b py-3 leading-[1.6] md:grid-cols-[190px_150px_minmax(0,1fr)]">
      <b lang="ja" className="text-22 max-w-[62vw] font-bold wrap-anywhere md:max-w-none">
        {text}
      </b>
      <span className="wrap-anywhere">{meaning || <span className="text-ink-soft">Meaning not known</span>}</span>
      {(why.length > 0 || warning || note || link) && (
        <div className="text-ink-soft col-span-full space-y-1 md:col-span-1 md:col-start-3">
          {warning && (
            <p>
              <b className="text-wrong">Check this part.</b> <MixedText text={warning} />
            </p>
          )}
          {note && (
            <p>
              <MixedText text={note} />
            </p>
          )}
          {why.length > 0 && (
            <p>
              <MixedText text={why.join(' ')} />
            </p>
          )}
          {link && (
            <p>
              <Link href={link.href} prefetch={false} className="inline-block py-1 underline underline-offset-4">
                <MixedText text={link.text} />
              </Link>
            </p>
          )}
        </div>
      )}
    </li>
  )
}

function PatternArticle({ pattern: { slug, pattern, level, meaning } }: { pattern: PatternInfo }) {
  return (
    <article className="grid items-start gap-x-7 gap-y-2.5 border-b py-5 md:grid-cols-[minmax(0,1fr)_auto]">
      <div>
        <h4 id={`pattern-${slug}`} className="text-2xl leading-[1.5] font-extrabold">
          <PatternName pattern={pattern} labelClassName="text-base font-semibold" />{' '}
          <span className="ml-1.5 align-middle">
            <LevelBadge level={level} />
          </span>
        </h4>
        <p className="text-17 leading-[1.6]">
          <MixedText text={meaning} />
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <PractiseLink slug={slug} describedBy={`pattern-${slug}`} />
        <Button asChild variant="outline" className="h-12 px-5 text-lg">
          <Link href={`/grammar/${slug}`} prefetch={false} aria-describedby={`pattern-${slug}`}>
            See pattern
          </Link>
        </Button>
      </div>
    </article>
  )
}
