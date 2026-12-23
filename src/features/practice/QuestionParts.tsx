import type { ReactNode } from 'react'
import type { QuestionData } from '@/engine'
import { answerDiff } from '@/engine/answerDiff'
import { MarkedAnswer } from '@/features/practice/MarkedAnswer'

// The parts of a question and its answer. No hooks and no data: the landing page renders them on the server.

/** The blank in a sentence; after the answer it holds the missing part. */
export function Gap({ children }: { children: ReactNode }) {
  return (
    <span className="text-blue-ink border-blue-ink mx-1 inline-block min-w-[1.7em] border-b-3 text-center leading-[1.3] font-extrabold" {...(!children && { role: 'img', 'aria-label': 'blank', lang: 'en' })}>
      {children || '\u00a0'}
    </span>
  )
}

/** Bolds the `highlight` substring within `phrase`, e.g. "Change to the **past**.". */
export function HighlightedPhrase({ phrase, highlight }: { phrase: string; highlight: string }) {
  const idx = highlight ? phrase.indexOf(highlight) : -1
  if (idx === -1) return <>{phrase}</>
  return (
    <>
      {phrase.slice(0, idx)}
      <strong className="text-blue-ink font-extrabold">{highlight}</strong>
      {phrase.slice(idx + highlight.length)}
    </>
  )
}

/** The learner's wrong answer, with the wrong part marked. */
export function YourAnswer({ response, questionData }: { response: string; questionData: Pick<QuestionData, 'answerKanji' | 'answerKana'> }) {
  const { start, wrong, end } = answerDiff(response, questionData.answerKanji, questionData.answerKana)
  return (
    <p className="text-ink-soft text-17 mb-3 wrap-anywhere [&>[lang=ja]]:text-foreground [&>[lang=ja]]:text-2xl [&>[lang=ja]]:font-semibold">
      Your answer: <MarkedAnswer start={start} marked={wrong} end={end} tone="wrong" />
    </p>
  )
}
