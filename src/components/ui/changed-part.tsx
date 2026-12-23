import { Fragment, type ReactNode } from 'react'
import { changedPart, type MarkedPart } from '@/engine/changedPart'

/** The amber mark: the part of a Word that changes, or a Grammar Pattern in its Example Sentence. */
export function ChangedPart({ children }: { children: ReactNode }) {
  return <mark className="bg-pattern-words text-pattern-words-foreground rounded-2xs box-decoration-clone px-0.5 py-px font-bold">{children}</mark>
}

/** A Form of a Word, with the part that changed from another Form marked. It stays on one line where there is room. */
export function ChangedForm({ from, to }: { from: string; to: string }) {
  const [kept, changed] = changedPart(from, to)
  return (
    <span lang="ja" className="inline-block">
      {kept}
      {changed && <ChangedPart>{changed}</ChangedPart>}
    </span>
  )
}

/** Japanese text in parts, some of them marked. */
export function MarkedText({ parts }: { parts: MarkedPart[] }) {
  return (
    <span lang="ja">
      {parts.map(({ text, marked }, i) => (marked ? <ChangedPart key={i}>{text}</ChangedPart> : <Fragment key={i}>{text}</Fragment>))}
    </span>
  )
}
