import { Volume2 } from 'lucide-react'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RubyText } from '@/components/ui/ruby-text'
import type { QuestionData } from '@/engine'
import { speak, useJapaneseVoice } from '@/features/practice/useJapaneseVoice'

/** The explanation under the result bar of every question kind. */
export function Why({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="why" className="mt-7 space-y-3.5 border-t pt-4.5">
      <h2 id="why" className="mb-2.5 text-lg font-extrabold">
        Why
      </h2>
      {children}
    </section>
  )
}

/** "Why" for a question about Forms: the step from the given Form to the asked Form, the rule with its link, the pronunciation, and what the Word has to say. */
export function FormWhy({ explanation, isTrick }: { explanation: QuestionData['explanation']; isTrick: boolean }) {
  const { steps, rule, notes, sentenceJp, sentenceEn, reading } = explanation
  const voice = useJapaneseVoice()
  return (
    <Why>
      <div className="flex flex-wrap items-center gap-3">
        <ol className="flex flex-wrap items-stretch gap-2 md:gap-3">
          {steps.map(({ words, caption }, i) => (
            <li key={caption} className="flex items-stretch gap-2 md:gap-3">
              {i > 0 && (
                <span aria-hidden="true" className="text-muted-foreground self-center text-xl">
                  →
                </span>
              )}
              <div className="bg-panel rounded-md px-3 py-2.5 md:px-4">
                <p className="text-2xl leading-[1.7] font-semibold">
                  {words.map((word, w) => (
                    <Fragment key={word}>
                      {w > 0 && <span className="text-muted-foreground text-15 mx-2 font-normal">or</span>}
                      <span lang="ja" className="inline-block">
                        <RubyText text={word} />
                      </span>
                    </Fragment>
                  ))}
                </p>
                <p className="text-ink-soft text-sm font-medium">{caption}</p>
              </div>
            </li>
          ))}
        </ol>
        {voice && (
          <Button type="button" variant="outline" size="icon-lg" className="size-11" onClick={() => speak(reading, voice)} aria-label="Play pronunciation" title="Play pronunciation">
            <Volume2 />
          </Button>
        )}
      </div>
      {isTrick && <p className="text-17 leading-[1.7]">This was a trick question: the Word was already in the Form that the question asks for.</p>}
      {rule && (
        <p className="text-17 max-w-[64ch] leading-[1.7] text-pretty">
          {rule.exception && (
            <Badge variant="secondary" className="mr-1.5 align-middle">
              Exception
            </Badge>
          )}
          <RubyText text={rule.text} />{' '}
          <Link href={rule.formHref} className="underline underline-offset-4">
            {rule.linkText}
          </Link>
        </p>
      )}
      {notes && <p className="text-17 max-w-[64ch] leading-[1.7]">{notes}</p>}
      {sentenceJp && (
        <div>
          <p lang="ja" className="text-lg">
            {sentenceJp}
          </p>
          <p className="text-ink-soft">{sentenceEn}</p>
        </div>
      )}
    </Why>
  )
}
