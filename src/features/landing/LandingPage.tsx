import Form from 'next/form'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CardLink } from '@/components/ui/card'
import { ChangedForm } from '@/components/ui/changed-part'
import { Input } from '@/components/ui/input'
import { MixedText } from '@/components/ui/mixed-text'
import kanjiWriting from '@/data/jlpt/n5/kanji-writing.json'
import particleQuestions from '@/data/particle-questions.json'
import sayIt from '@/data/say-it/n5.json'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { glossedMeaning, type JlptQuestion, type ParticleQuestionsMap, type Rules, type SayItFile, type WordsMap } from '@/engine'
import { ALL_WORDS } from '@/features/dictionary/data'
import { taberuForm } from '@/features/guide/guideData'
import { ResourceCardLinks } from '@/features/guide/ResourceCardLinks'
import { JlptText } from '@/features/practice/JlptText'
import { MODES, type Mode } from '@/features/practice/modes'
import { Gap } from '@/features/practice/QuestionParts'
import { SayItSentence } from '@/features/practice/SayItSentence'
import { cn } from '@/lib/utils'
import { AnswerPicture } from './AnswerPicture'
import { SampleQuestion } from './SampleQuestion'
import { buildSampleQuestions, practiceQuestion } from './sampleQuestions'

// A server component: the data stays at build time, and only the samples and the counts reach the browser.
const words = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules

const samples = buildSampleQuestions(words, rules)
const answered = practiceQuestion(words, rules, '飲む', 'negative')
const WORD_COUNT = Object.keys(ALL_WORDS).length.toLocaleString('en')

// 「晴れると思うよ。」, 「わかくない」 and 「休んでもいいですか。」: real questions, found by their id.
const particle = (particleQuestions as unknown as ParticleQuestionsMap).to.sentences.find((s) => s.id === 9682682)!
const kanji = (kanjiWriting as unknown as JlptQuestion[]).find((q) => q.id === 'n5-kanji-writing-196614-若い')!
const rest = (sayIt as unknown as SayItFile).questions.find((q) => q.tatoeba === 182696)!

const Arrow = () => (
  <span aria-hidden="true" className="text-muted-foreground text-lg font-normal">
    →
  </span>
)

/** What each mode asks, and its answer. */
const MODE_EXAMPLES: Record<Mode, ReactNode> = {
  conjugation: (
    <>
      <span lang="ja">食べる</span>
      <Arrow />
      <ChangedForm from="食べる" to={taberuForm('past')} />
    </>
  ),
  meaning: (
    <>
      <span lang="ja">{taberuForm('past negative')}</span>
      <Arrow />
      <span className="text-lg font-semibold">{glossedMeaning(words['食べる'], 'past negative')}</span>
    </>
  ),
  particles: (
    <span lang="ja">
      {particle.ja.slice(0, particle.blank[0])}
      <Gap>{particle.ja.slice(...particle.blank)}</Gap>
      {particle.ja.slice(particle.blank[1])}
    </span>
  ),
  jlpt: (
    <>
      <span lang="ja">
        <JlptText parts={kanji.stem.filter((part) => part.target)} />
      </span>
      <Arrow />
      <span lang="ja">{kanji.choices[kanji.answer]}</span>
    </>
  ),
  'say-it': (
    <>
      <span className="text-lg font-semibold">{rest.en}</span>
      <Arrow />
      <span lang="ja">
        <SayItSentence ja={rest.ja} />
      </span>
    </>
  ),
}

const PAGE = 'mx-auto max-w-page px-4 md:px-6'
const HEADING = 'text-25 leading-[1.3] font-black tracking-[-0.01em] text-balance md:text-3xl md:leading-[1.3]'
const LARGE = 'h-13 text-lg'

export function LandingPage() {
  return (
    <main>
      <section aria-labelledby="hero" className={cn(PAGE, 'grid items-center gap-8 pt-8 pb-11 md:grid-cols-[1.05fr_1fr] md:gap-14 md:pt-22 md:pb-18')}>
        <div>
          <h1 id="hero" className="md:text-50 text-4xl leading-[1.14] font-black tracking-[-0.02em] text-balance md:leading-[1.14]">
            Conjugate every Form until it feels natural.
          </h1>
          <p className="text-ink-soft text-17 md:text-19 mt-4.5 max-w-[34ch] leading-[1.6] md:leading-[1.6]">Type real answers for real Words. Each mistake comes back until you get it right.</p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <Button size="lg" className={LARGE} asChild>
              <Link href="/practice">Start practising</Link>
            </Button>
            <Button size="lg" variant="outline" className={LARGE} asChild>
              <Link href="/resources">Browse resources</Link>
            </Button>
          </div>
        </div>
        <div role="group" aria-labelledby="try" className="flex min-w-0 flex-col justify-center rounded-xl border-2 p-4 md:min-h-106 md:p-6">
          <h2 id="try" className="text-muted-foreground text-15 text-center font-semibold">
            Try one
          </h2>
          <SampleQuestion samples={samples} />
        </div>
      </section>

      <section aria-labelledby="ways" className="bg-panel py-10 md:pt-14 md:pb-15">
        <div className={PAGE}>
          <h2 id="ways" className={HEADING}>
            Five ways to practise
          </h2>
          <div className="mt-6.5 grid gap-3.5 md:grid-cols-2 md:gap-4.5">
            {MODES.map(({ id, label, description }) => (
              <CardLink key={id} href={`/practice?mode=${id}`} aria-labelledby={`way-${id}`} aria-describedby={`way-${id}-text`} className="px-5.5 pt-4.5 pb-5 md:last:odd:col-span-2">
                <h3 id={`way-${id}`} className="text-xl leading-[1.4] font-extrabold">
                  {label}
                </h3>
                <p id={`way-${id}-text`} className="text-ink-soft">
                  <MixedText text={description} />
                </p>
                <div className="text-22 mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 leading-[1.6] font-bold md:text-25 md:leading-[1.6]">{MODE_EXAMPLES[id]}</div>
              </CardLink>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="mistakes" className="bg-primary text-primary-foreground py-10 md:py-15">
        <div className={cn(PAGE, 'grid items-center gap-7 md:grid-cols-[1fr_1.1fr] md:gap-14')}>
          <div>
            <h2 id="mistakes" className={HEADING}>
              See what went wrong, and why.
            </h2>
            <p className="text-on-ink-soft text-17 mt-1.5 max-w-[60ch] leading-[1.6] md:text-lg md:leading-[1.6]">
              Practice marks the wrong part of your answer, shows the Accepted Answer, and explains the rule under it. The question comes back later in the session.
            </p>
            <Button size="lg" variant="outline" className={cn(LARGE, 'text-foreground shadow-on-ink-edge mt-6 border-0 focus-visible:outline-white')} asChild>
              <Link href="/practice">Start practising</Link>
            </Button>
          </div>
          <AnswerPicture question={answered} response="飲みない" />
        </div>
      </section>

      <section aria-labelledby="look" className="pt-10 pb-2 md:pt-15">
        <div className={PAGE}>
          <h2 id="look" className={HEADING}>
            Stuck on a rule? Look it up.
          </h2>
          {/* A plain GET form until the scripts load, and then a navigation inside the site. An empty search opens the Dictionary. */}
          <Form action="/dictionary" role="search" className="mt-6 flex flex-col gap-3 md:flex-row">
            <Input
              type="search"
              name="q"
              maxLength={100}
              aria-label="Search the Dictionary"
              placeholder="Search 行く, taberu, to read…"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="search"
              className="h-15 rounded-md border-2 px-5 text-xl md:flex-1 md:text-xl"
            />
            <Button type="submit" size="lg" variant="outline" className="h-13 text-lg md:h-15">
              Search
            </Button>
          </Form>
          <p className="text-muted-foreground text-15 mt-2.5">{WORD_COUNT} Words in the Dictionary, each with every Form.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <ResourceCardLinks heading="h3" />
          </div>
        </div>
      </section>
    </main>
  )
}
