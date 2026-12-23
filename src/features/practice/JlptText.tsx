import { RubyText } from '@/components/ui/ruby-text'
import type { JlptStemPart } from '@/engine'

/** The marks of the JLPT in a text: （　）, ＿★＿ and ＿＿＿. */
const MARKS = /(（[\s　]*）|＿+★?＿*)/
/** What a screen reader says for a mark. */
const markName = (mark: string) => (mark.includes('★') ? '★ blank' : mark.startsWith('（') ? 'blank' : 'the underlined part')

/** Text that only a screen reader gets. It stays out of a copied sentence. */
const Spoken = ({ children }: { children: string }) => (
  <span lang="en" className="sr-only select-none">
    {children}
  </span>
)

/** Japanese text of the JLPT Drill, in parts: text, a word with furigana, the underlined target, or a slot of 文の組み立て. */
export function JlptText({ parts }: { parts: JlptStemPart[] }) {
  return parts.map((part, i) =>
    part.slot ? (
      // A blank slot of 文の組み立て, as in the real test: ＿＿ ＿＿ ＿★＿ ＿＿.
      <span
        key={i}
        role="img"
        aria-label={part.slot === 'star' ? '★ blank' : 'blank'}
        lang="en"
        data-slot={part.slot}
        className="text-blue-ink border-blue-ink mx-[0.15em] inline-block w-[2.2em] border-b-[0.09em] text-center leading-[1.3]"
      >
        {part.slot === 'star' ? '★' : '\u00a0'}
      </span>
    ) : part.target ? (
      <span key={i}>
        <Spoken> underlined: </Spoken>
        <u className="decoration-blue-ink decoration-[max(1px,0.0625em)] underline-offset-[0.25em]">
          <RubyText text={[part]} />
        </u>
        <Spoken> end of underline </Spoken>
      </span>
    ) : part.ruby ? (
      <RubyText key={i} text={[part]} />
    ) : (
      part.text.split(MARKS).map((text, j) =>
        j % 2 === 0 ? (
          text
        ) : (
          <span key={`${i}-${j}`} role="img" aria-label={markName(text)} lang="en" className="whitespace-nowrap">
            {text}
          </span>
        ),
      )
    ),
  )
}
