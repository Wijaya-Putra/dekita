import { isJapanese } from '@/engine/furigana'
import { cn } from '@/lib/utils'

const LETTER = String.raw`[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー〜～々、。・…！？「」『』（）０-９★]`
/** Japanese words with the spaces between them, such as しゅくだいを してから. */
const JAPANESE = new RegExp(`(${LETTER}+(?: ${LETTER}+)*)`, 'u')

/** English text with Japanese words in it. Each Japanese part has its language, for a screen reader, and a short one stays on one line. */
export function MixedText({ text }: { text: string }) {
  return text.split(JAPANESE).map((part, i) =>
    isJapanese(part) ? (
      <span key={i} lang="ja" className={cn(part.length <= 12 && 'whitespace-nowrap')}>
        {part}
      </span>
    ) : (
      part
    ),
  )
}
