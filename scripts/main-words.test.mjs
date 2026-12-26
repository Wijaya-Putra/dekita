import { beforeAll, describe, expect, it } from 'vitest'
import { loadSite, tokensOf } from './build-say-it.mjs'
import { makeWordsOf } from './main-words.mjs'
import { makeTokenizer } from './reading.mjs'

/** A JMdict entry. senses: [part of speech, glosses, misc]. */
const entry = (kanji, kana, senses, common = true) => ({
  id: kanji || kana,
  kanji: kanji ? [{ text: kanji, common, tags: [] }] : [],
  kana: [{ text: kana, common, tags: [], appliesToKanji: ['*'] }],
  sense: senses.map(([pos, gloss, misc = []]) => ({ partOfSpeech: [pos], misc, dialect: [], appliesToKanji: ['*'], appliesToKana: ['*'], gloss: gloss.map((text) => ({ text, type: null })) })),
})
const ENTRIES = [
  entry('自転車', 'じてんしゃ', [['n', ['bicycle', 'bike']]]),
  entry('使う', 'つかう', [['v5u', ['to use (a tool, method, etc.)', 'to make use of']], ['v5u', ['to use (a person)', 'to employ']], ['v5u', ['to spend']]]),
  entry('時計', 'とけい', [['n', ['clock', 'watch', 'timepiece']]]),
  entry('高い', 'たかい', [['adj-i', ['high', 'tall']], ['adj-i', ['expensive', 'high-priced']]]),
  entry('話せる', 'はなせる', [['v1', ['to be able to speak']], ['v1', ['to be understanding']]]),
  entry('話す', 'はなす', [['v5s', ['to talk', 'to speak']]]),
  entry('フランス語', 'フランスご', [['n', ['French (language)']]]),
  entry('顔', 'かお', [['n', ['face']], ['n', ['look', 'expression']]]),
  entry('顔を出す', 'かおをだす', [['exp', ['to show up']]]),
  entry('勉強', 'べんきょう', [['vs', ['study']], ['n', ['diligence']]]),
  entry('マイク', 'マイク', [['n', ['mike', 'mic']]]),
  entry('好き', 'すき', [['adj-na', ['liked', 'favourite']]]),
  entry('猫', 'ねこ', [['n', ['cat']], ['n', ['shamisen']]]),
  entry('毎日', 'まいにち', [['n', ['every day']]]),
  entry('一緒に行く', 'いっしょにいく', [['v5k-s', ['to go together']]]),
  entry('行く', 'いく', [['v5k-s', ['to reach', 'to go (so far as ...)']], ['v5k-s', ['to go']]]),
  entry('分かる', 'わかる', [['v5r', ['to understand']], ['v5r', ['to be known']]]),
  entry('密度', 'みつど', [['n', ['density']]]),
  entry('誕生日', 'たんじょうび', [['n', ['birthday']]]),
  entry('ひずむ', 'ひずむ', [['v5m', ['to warp']]]),
  entry('ひずみ', 'ひずみ', [['n', ['strain', 'stress']]]),
  entry('上手', 'じょうず', [['adj-na', ['skilful']]]),
  entry('困る', 'こまる', [['v5r', ['to be troubled']], ['v5r', ['to be badly off']]]),
  entry('言う', 'いう', [['v5u', ['to say']], ['v5u', ['to go (e.g. "the alarm went ping")']]]),
  entry('出る', 'でる', [['v1', ['to leave', 'to get out']], ['v1', ['to appear']]]),
]

let words
beforeAll(async () => {
  const [tokenize, { align }] = await Promise.all([makeTokenizer(), loadSite()])
  const suruWords = { 勉強: { group: 'suru', dictionary: '勉強する', reading: 'べんきょうする', meaning: 'to study' } }
  const learnt = Array(20).fill({ tokens: tokensOf('猫が寝た。', tokenize), en: 'The cat slept.' })
  const wordsOf = makeWordsOf({ entries: ENTRIES, suruWords, pairs: learnt, align })
  /** closed: the text of the Target Pattern. */
  words = (ja, en, closed) => wordsOf(tokensOf(ja, tokenize), en, closed ? [[ja.indexOf(closed), ja.indexOf(closed) + closed.length]] : [])
}, 60_000)

describe('the main words of a sentence (issue #215)', () => {
  it('are in the dictionary form, with their reading and the meaning that the English gives them', () => {
    expect(words('この自転車を使ってもいいですか。', 'Can I use this bike?', 'もいい')).toEqual([['自転車(じてんしゃ)', 'bike'], ['使(つか)う', 'to use']])
  })

  it.each([
    ['この時計は高い。', 'This watch is expensive.', [['時計(とけい)', 'watch'], ['高(たか)い', 'expensive']]],
    ['あの山は高い。', 'That mountain is high.', [['高(たか)い', 'high']]],
    ['お金を使った。', 'I spent money.', [['使(つか)う', 'to spend']]],
  ])('%s has the sense of its own English', (ja, en, expected) => expect(words(ja, en)).toEqual(expected))

  it('JMdict decides where a word ends, and a suru verb has する', () => {
    expect(words('フランス語を勉強する。', "I'm studying French.")).toEqual([['フランス語(ご)', 'French'], ['勉強(べんきょう)する', 'to study']])
  })

  it('takes the plainest gloss, and the words of a phrase when the phrase itself is not in the English', () => {
    expect(words('トムと一緒に行く。', "I'm going with Tom.")).toEqual([['行(い)く', 'to go']])
    expect(words('それは分からない。', "I don't know that.")).toEqual([['分(わ)かる', 'to understand']])
  })

  it('leaves a word out when nothing proves its sense', () => {
    // Neither "high" nor "expensive".
    expect(words('値段が高い。', 'It costs a lot.')).toEqual([])
    // An idiom that has its plain meaning here.
    expect(words('月が顔を出した。', 'The moon came out.')).toEqual([])
    // "get" alone does not say "get out".
    expect(words('賞金が出る。', "You'll get a prize.")).toEqual([])
    expect(words('マイクが来た。', 'Mike came.')).toEqual([])
  })

  it('leaves out a part of a longer word, and takes a noun that looks like a verb as a noun (issue #219)', () => {
    expect(words('二人の親密度が増した。', 'They became closer.')).toEqual([])
    expect(words('お誕生日ですか。', 'Is it your birthday?')).toEqual([['誕生日(たんじょうび)', 'birthday']])
    expect(words('彼は一枚上手だ。', 'He is one step ahead.')).toEqual([])
    expect(words('大きなひずみがある。', 'There is great stress.')).toEqual([['ひずみ', 'stress']])
  })

  it('does not take "bad" as a proof of "badly off" (issue #219)', () => {
    expect(words('それは困ったね。', "That's too bad.")).toEqual([])
  })

  it('leaves out a meaning that only shares its English word with the sentence (issue #219)', () => {
    expect(words('行くと言った。', 'He said he would go.')).toContainEqual(['言(い)う', 'to say'])
    expect(words('言うね。', 'Here I go.')).toEqual([])
  })

  it('takes the only sense of a word, and the sense that a word has in nearly all other sentences', () => {
    expect(words('毎日寝る。', 'I sleep daily.')).toEqual([['毎日(まいにち)', 'every day']])
    expect(words('猫がいる。', 'There is a kitty.')).toEqual([['猫(ねこ)', 'cat']])
  })

  it('never shows the Target Pattern: neither its words nor its Form', () => {
    expect(words('猫が好きだ。', 'I like cats.', 'が好き')).toEqual([['猫(ねこ)', 'cat']])
    // 話せる is the potential, which the learner must find.
    expect(words('話せるようになる。', 'I will learn to speak.', 'ようになる')).toEqual([['話(はな)す', 'to speak']])
  })
})
