import { Fragment } from 'react'
import { rubyParts, type RubyPart } from '@/engine/furigana'

/**
 * Japanese text with its furigana above the kanji. The text is the "kanji(reading)" notation of wordWithParenReading, such as 食(た)べる,
 * or a list of parts that have their reading already. Text without a reading stays as it is.
 */
export function RubyText({ text }: { text: string | RubyPart[] }) {
  return (typeof text === 'string' ? rubyParts(text) : text).map((part, i) =>
    part.ruby ? (
      <ruby key={i}>
        {part.text}
        {/* Hidden by the browser: a copy of the text keeps its brackets. */}
        <rp>(</rp>
        <rt>{part.ruby}</rt>
        <rp>)</rp>
      </ruby>
    ) : (
      <Fragment key={i}>{part.text}</Fragment>
    ),
  )
}
