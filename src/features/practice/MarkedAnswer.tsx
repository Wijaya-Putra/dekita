import { isJapanese } from '@/engine/furigana'
import { cn } from '@/lib/utils'

/** An answer with the part that differs marked: the learner's answer in red ("wrong"), the Accepted Answer in green ("correct"). answerDiff gives the parts. */
export function MarkedAnswer({ start, marked, end, tone }: { start: string; marked: string; end: string; tone: 'wrong' | 'correct' }) {
  return (
    <span lang={isJapanese(start + marked + end) ? 'ja' : undefined}>
      {start}
      {/* With nothing to mark, the empty mark shows the place where the other answer has more. */}
      <mark
        className={cn(
          'rounded-2xs box-decoration-clone px-1 py-0.5 font-extrabold',
          tone === 'wrong' ? 'bg-wrong-mark text-wrong-mark-foreground' : 'bg-correct-mark text-correct-mark-foreground',
          !marked && 'mx-0.5',
        )}
      >
        {marked}
      </mark>
      {end}
    </span>
  )
}
