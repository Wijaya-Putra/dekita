import { Badge } from '@/components/ui/badge'
import { RubyText } from '@/components/ui/ruby-text'

/**
 * Renders the accepted answer(s) for a question. A single answer stays as
 * plain inline text; multiple alternatives are broken into separate chips
 * instead of one run-on "X or Y or Z" line, which is hard to scan.
 */
export function AnswerList({ answers }: { answers: string[] }) {
  // The Accepted Answers of a Meaning Quiz question are English.
  const lang = answers.some((answer) => /[\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Han}]/u.test(answer)) ? 'ja' : undefined
  if (answers.length <= 1) {
    return (
      <span lang={lang}>
        <RubyText text={answers[0] ?? ''} />
      </span>
    )
  }

  return (
    <span lang={lang} className="inline-flex flex-wrap items-center justify-center gap-1.5 align-middle">
      {answers.map((answer) => (
        <Badge key={answer} variant="secondary" className="text-[length:inherit] font-[inherit]">
          <RubyText text={answer} />
        </Badge>
      ))}
    </span>
  )
}
