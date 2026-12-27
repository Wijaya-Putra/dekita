import { describe, expect, it } from 'vitest'
import { buildNounRows, buildReadingData } from './readingData'
import { readSentence } from './sentence'
import { browserSplitter } from './splitter'
import type { Style } from './style'
import { CHOICES } from './meanings'
import { ambiguousWords } from './choices'

const data = buildReadingData()
const rows = buildNounRows()
const read = (english: string, japanese: string, value?: string, style?: Style) => {
  const [word] = ambiguousWords(english)
  return readSentence(japanese, english, data, rows, browserSplitter, { meanings: value ? { [word.id]: value } : {}, style })
}
/** What the page offers, as “word: Japanese English”. */
const offers = (english: string, japanese: string) => read(english, japanese).choices.map(({ word, options }) => `${word}: ${options.map((one) => `${one.ja} (${one.en})`).join(', ')}`)
const changed = (english: string, japanese: string, value: string) => read(english, japanese, value).japanese

describe('Choose the meaning of an English word (issue #223)', () => {
  const ENGLISH = 'I like pretty older woman'
  const MACHINE = '私はかなり年上の女性が好きです'

  it('gives the example sentence with all three meanings and both styles', () => {
    expect(offers(ENGLISH, MACHINE)).toEqual(['pretty: 綺麗な (beautiful), 可愛い (cute), かなり (quite, so “much older”)'])
    expect(read(ENGLISH, MACHINE).choices[0].value).toBe('かなり')
    const all = ['綺麗だ', '可愛い', 'かなり'].flatMap((value) => (['polite', 'casual'] as const).map((style) => read(ENGLISH, MACHINE, value, style).japanese))
    expect(all).toEqual([
      '私は綺麗な年上の女性が好きです',
      '私は綺麗な年上の女性が好き',
      '私は可愛い年上の女性が好きです',
      '私は可愛い年上の女性が好き',
      '私はかなり年上の女性が好きです',
      '私はかなり年上の女性が好き',
    ])
  })

  it('explains the word that the learner chose', () => {
    const part = (value: string, text: string) => read(ENGLISH, MACHINE, value).explanation.parts.find((one) => one.text === text)!
    expect(part('綺麗だ', '綺麗な')).toMatchObject({ meaning: 'beautiful', why: ['綺麗な is the な form of 綺麗だ.', '綺麗 is a な-adjective, so it takes な before a noun.'] })
    expect(part('可愛い', '可愛い')).toMatchObject({ meaning: 'cute', why: ['可愛い is an い-adjective, so it goes straight before a noun.'] })
    expect(part('かなり', 'かなり').meaning).toBe('quite')
  })

  it('offers only words that fit the grammar: 返す and 戻す for “return this book”, not 帰る', () => {
    expect(offers('I have to return this book tomorrow.', '明日、この本を返さなければならない。')).toEqual(['return: 返す (to give back), 戻す (to put back)'])
    expect(changed('I have to return this book tomorrow.', '明日、この本を返さなければならない。', '戻す')).toBe('明日、この本を戻さなければならない。')
    expect(offers('I returned to Japan last year.', '去年、日本に戻りました。')).toEqual(['returned: 帰る (to go home), 戻る (to go back to a place)'])
  })

  it('changes the Particle with the verb', () => {
    expect(changed('I called my friend yesterday.', '昨日、友達に電話しました。', '呼ぶ')).toBe('昨日、友達を呼びました。')
    expect(changed('I called my friend yesterday.', '昨日、友達に電話をかけました。', '呼ぶ')).toBe('昨日、友達を呼びました。')
    expect(changed('I called my friend yesterday.', '昨日、友達を呼びました。', '電話する')).toBe('昨日、友達に電話しました。')
    // Here the Particle は hides what 電話する needs, so there is no proof.
    expect(offers('I called my friend yesterday.', '友達は昨日、電話しました。')).toEqual([])
  })

  it.each([
    ['He is a poor man.', '彼は貧しい男だ。', 'かわいそうだ', '彼はかわいそうな男だ。'],
    ['I am happy.', '私は幸せです。', '嬉しい', '私は嬉しいです。'],
    ['I was happy.', '私は嬉しかった。', '幸せだ', '私は幸せだった。'],
    ['That is funny.', 'それは面白い。', '変だ', 'それは変だ。'],
    ['That is funny.', 'それは変ではありません。', '面白い', 'それは面白くないです。'],
    ['Are you free tomorrow?', '明日、あなたは自由ですか?', '暇だ', '明日、あなたは暇ですか?'],
    ['My brother is a doctor.', '私の兄は医者です。', '弟', '私の弟は医者です。'],
    ['I like that bag.', 'そのバッグが好きです。', 'あの', 'あのバッグが好きです。'],
    ['The mouse is under the desk.', 'マウスは机の下にあります。', 'ネズミ', 'ネズミは机の下にいます。'],
    ['She stopped.', '彼女は立ち止まった。', 'やめる', '彼女はやめた。'],
    ['I left my bag at home.', 'バッグを家に忘れました。', '置いてくる', 'バッグを家に置いてきました。'],
    ['He is my old teacher.', '彼は私の元の先生です。', '年配の', '彼は私の年配の先生です。'],
    ['She is a nice person.', '彼女はいい人です。', '優しい', '彼女は優しい人です。'],
    ['She is pretty.', '彼女は綺麗なので人気がある。', '可愛い', '彼女は可愛いので人気がある。'],
    ['She is pretty.', '彼女は可愛いので人気がある。', '綺麗だ', '彼女は綺麗なので人気がある。'],
    ['She is pretty.', '彼女は可愛いと思う。', '綺麗だ', '彼女は綺麗だと思う。'],
    ['She is pretty.', '彼女は綺麗じゃない。', '可愛い', '彼女は可愛くない。'],
    ['She is pretty.', '彼女は可愛くなりました。', '綺麗だ', '彼女は綺麗になりました。'],
    ['She is pretty.', '彼女が綺麗なのは知っている。', '可愛い', '彼女が可愛いのは知っている。'],
    ['I like pretty older women.', '年上の綺麗な女性が好き。', 'かなり', 'かなり年上の女性が好き。'],
    ['I could not call my friend.', '友達に電話できなかった。', '呼ぶ', '友達を呼べなかった。'],
    ['She is a pretty girl.', '彼女はとても綺麗な女の子です。', '可愛い', '彼女はとても可愛い女の子です。'],
  ])('%s keeps the grammar right: %s ⇒ %s', (english, japanese, value, expected) => expect(changed(english, japanese, value)).toBe(expected))

  it.each([
    ['a word with one meaning here', 'The test was pretty hard.', 'テストはかなり難しかった。'],
    ['the English that tells the meaning', 'My older brother likes dogs.', '兄は犬が好きです。'],
    ['money that goes back to a person', 'He returned the money to me.', '彼は私にお金を返してくれた。'],
    ['the weather', 'It is hot today.', '今日は暑いです。'],
    ['a photo', 'I took a picture of the mountain.', '山の写真を撮りました。'],
    ['a word that the translator left out', 'I called my friend.', '友達と話しました。'],
    ['a word that stands twice', 'My brother knows your brother.', '兄はあなたの弟を知っています。'],
    ['a part of a longer word', 'I like the game.', '試合時間が好きです。'],
  ])('offers nothing for %s', (_, english, japanese) => expect(offers(english, japanese)).toEqual([]))

  it('comes back to the sentence of the translator', () => {
    expect(changed('This is a beautiful picture.', 'これは美しい写真です。', '写真')).toBe('これは美しい写真です。')
    expect(changed('She is pretty.', '彼女は美しい。', '綺麗だ')).toBe('彼女は美しい。')
  })
})

describe('The list of meanings (issue #223)', () => {
  const glosses = (ja: string): string => {
    const known = new Map(data.words)
    const words = [...known.values()].filter(({ dictionary, reading }) => dictionary === ja || reading === ja).map(({ meaning }) => meaning)
    const nouns = rows.filter(([spellings]) => spellings.includes(ja)).flatMap(([, , meanings]) => meanings)
    return [...words, ...nouns].join('; ')
  }
  it('has only words that the site knows', () => {
    const parts = (ja: string) => (/^(?:昔|年配)の$/.test(ja) ? ja.slice(0, -1) : /^(?:お酒|お皿)$/.test(ja) ? ja.slice(1) : ja === '置いてくる' ? '置く' : ja)
    const unknown = CHOICES.flatMap(({ as, meanings }) => (as === 'that' ? [] : meanings)).filter(({ ja }) => !glosses(parts(ja)))
    expect(unknown).toEqual([])
  })
  it('has two or more meanings for each word, with different texts', () => {
    for (const { word, meanings } of CHOICES) {
      expect(meanings.filter(({ mistake }) => !mistake).length + Number(meanings.some(({ mistake }) => mistake)), word).toBeGreaterThan(1)
      expect(new Set(meanings.map(({ en }) => en)).size, word).toBe(meanings.length)
      expect(new Set(meanings.map(({ ja }) => ja)).size, word).toBe(meanings.length)
    }
  })
})
