import { isJapanese } from './furigana'

export interface AnswerDiff {
  /** The part that is the same as the start of the Accepted Answer. */
  start: string
  /** The wrong part; empty when the answer only left something out. */
  wrong: string
  /** The part that is the same as the end of the Accepted Answer. */
  end: string
  /** What the Accepted Answer has in place of the wrong part. */
  missing: string
}

function diff(answer: string[], accepted: string[]): AnswerDiff {
  const shorter = Math.min(answer.length, accepted.length)
  let start = 0
  while (start < shorter && answer[start] === accepted[start]) start++
  let end = 0
  while (end < shorter - start && answer[answer.length - 1 - end] === accepted[accepted.length - 1 - end]) end++
  return {
    start: answer.slice(0, start).join(''),
    wrong: answer.slice(start, answer.length - end).join(''),
    end: answer.slice(answer.length - end).join(''),
    missing: accepted.slice(start, accepted.length - end).join(''),
  }
}

/** The units that are compared: the letters of a Japanese answer, the words of an English one. */
const unitsOf = (text: string) => (isJapanese(text) ? Array.from(text) : text.split(/( )/))

/**
 * The wrong part of an answer: what is left without the start and the end that it shares with the Accepted Answer.
 * An answer with kanji is compared with the kanji spellings, an answer in kana with the kana ones; of several, the closest one counts.
 */
export function answerDiff(answer: string, acceptedKanji: string[], acceptedKana: string[]): AnswerDiff {
  const units = unitsOf(answer)
  const size = (d: AnswerDiff) => d.wrong.length + d.missing.length
  return (/\p{sc=Han}/u.test(answer) ? acceptedKanji : acceptedKana)
    .map((accepted) => diff(units, unitsOf(accepted)))
    .reduce((best, next) => (size(next) < size(best) ? next : best))
}
