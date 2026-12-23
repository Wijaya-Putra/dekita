import { describe, expect, it } from 'vitest'
import n5 from '@/data/jlpt/n5/kanji-writing.json'
import n4 from '@/data/jlpt/n4/kanji-writing.json'
import n3 from '@/data/jlpt/n3/kanji-writing.json'
import n2 from '@/data/jlpt/n2/kanji-writing.json'
import wordsData from '@/data/words.json'
import { kanjiNotes, kanjiWritingWord } from './jlpt'
import type { WordsMap } from './types'

const words = wordsData as unknown as WordsMap
const questions = [...n5, ...n4, ...n3, ...n2]

describe('the notes of the 表記 questions (issue #194)', () => {
  it('reads the meaning of each wrong kanji, also a meaning with brackets, and the okurigana', () => {
    const explanation = 'ながして is written 流して. 済して: 済 (settle (debt, etc.)) has the same radical as 流. 皇開して: 皇 (emperor) looks like 理; 開 (open) also reads かい, like 解. 流がして: the okurigana is wrong: 流して, not 流がして.'
    expect(kanjiNotes({ choices: ['流して', '済して', '皇開して', '流がして'], explanation })).toEqual([
      null,
      { kanji: [{ kanji: '済', meaning: 'settle (debt, etc.)' }], wrongOkurigana: false },
      { kanji: [{ kanji: '皇', meaning: 'emperor' }, { kanji: '開', meaning: 'open' }], wrongOkurigana: false },
      { kanji: [], wrongOkurigana: true },
    ])
  })

  it('every question: each Distractor has a note about kanji that it holds and the answer does not, and only the answer has none', () => {
    const wrong = questions.filter((q) => {
      const answer = q.choices[q.answer]
      return kanjiNotes(q).some((note, i) => {
        if (i === q.answer || !note) return (i === q.answer) !== !note
        const strange = [...q.choices[i]].filter((c, at) => /\p{sc=Han}/u.test(c) && c !== [...answer][at])
        return note.kanji.map((k) => k.kanji).join('') !== strange.join('') || note.kanji.some((k) => !k.meaning) || (strange.length === 0 && !note.wrongOkurigana)
      })
    })
    expect(wrong.map((q) => q.id)).toEqual([])
  })

  it('every question finds its Word with its meaning, and the reading fits the sentence', () => {
    const wrong = questions.filter((q) => {
      const word = kanjiWritingWord(q, words)
      // Without the ending that changes: ながす → なが, りかいする → りかい.
      return !word?.meaning || !q.explanation.startsWith(word.reading.slice(0, word.group === 'suru' ? -2 : -1))
    })
    expect(wrong.map((q) => q.id)).toEqual([])
  })
})
