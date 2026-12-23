import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import type { Rules, WordsMap } from '@/engine'
import { buildSampleQuestions } from './sampleQuestions'

describe('buildSampleQuestions', () => {
  const samples = buildSampleQuestions(wordsData as unknown as WordsMap, rulesData as unknown as Rules)

  it('asks as Practice does, with furigana, and takes the Accepted Answers from the engine, in kanji and in kana (issue #196)', () => {
    expect(samples.map((s) => [s.questionPhrase, s.givenWordHtml, s.answerKanji, s.answerKana])).toEqual([
      ['Change to the past.', '食(た)べる', ['食べた'], ['たべた']],
      ['Change to the negative.', '飲(の)む', ['飲まない'], ['のまない']],
      ['Change to the te-form.', '行(い)く', ['行って'], ['いって']],
      ['Change to the polite form.', '書(か)く', ['書きます'], ['かきます']],
      ['Change to the past.', '来(く)る', ['来た'], ['きた']],
    ])
  })

  it('has the rule of each answer, and says when it is an exception (issue #196)', () => {
    expect(samples.map((s) => [s.rule.text, s.rule.exception, s.rule.formHref])).toEqual([
      ['ichidan verb: 〜る → 〜た', false, '/forms/past'],
      ['godan verb: 〜む → 〜まない', false, '/forms/negative'],
      ['godan verb: 行(い)く → 行(い)って', true, '/forms/te-form'],
      ['godan verb: 〜く → 〜きます', false, '/forms/polite'],
      ['special verb: 来(く)る → 来(き)た', true, '/forms/past'],
    ])
  })
})
