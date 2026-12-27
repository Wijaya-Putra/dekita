import { describe, expect, it } from 'vitest'
import { buildNounRows, buildReadingData } from './readingData'
import { readSentence } from './sentence'
import { browserSplitter } from './splitter'
import type { Style } from './style'

const data = buildReadingData()
const rows = buildNounRows()
const read = (japanese: string, style?: Style) => readSentence(japanese, '', data, rows, browserSplitter, { style })
const inStyle = (japanese: string, style: Style) => read(japanese, style).japanese

describe('Polite or casual (issue #223)', () => {
  it.each([
    ['年上の女性が好きです。', '年上の女性が好き。'],
    ['明日、この本を返さなければなりません。', '明日、この本を返さなければならない。'],
    ['姉は車を買いました。', '姉は車を買った。'],
    ['昨日は行きませんでした。', '昨日は行かなかった。'],
    ['兄は医者です。', '兄は医者だ。'],
    ['兄は医者ではありませんでした。', '兄は医者ではなかった。'],
    ['町はとても静かです。', '町はとても静かだ。'],
    ['スープは熱いです。', 'スープは熱い。'],
    ['日本に行きたいです。', '日本に行きたい。'],
    ['夕食を食べましょう。', '夕食を食べよう。'],
    ['公園で遊んでいます。', '公園で遊んでいる。'],
    ['明日雨が降るかもしれません。', '明日雨が降るかもしれない。'],
    ['試験に合格するでしょう。', '試験に合格するだろう。'],
    ['雪が降るようです。', '雪が降るようだ。'],
    ['ここで待ってください。', 'ここで待って。'],
    ['ここでお待ちください。', 'ここで待って。'],
    ['写真を撮らないでください。', '写真を撮らないで。'],
    ['手伝ってくれてありがとうございます。', '手伝ってくれてありがとう。'],
    ['遅れてごめんなさい。', '遅れてごめん。'],
    ['高いですね。', '高いね。'],
    ['天気がいいですね。', '天気がいいね。'],
    ['大丈夫です、ありがとう。', '大丈夫だ、ありがとう。'],
    ['学生ですよ。', '学生だよ。'],
  ])('%s ⇒ casual: %s', (polite, casual) => {
    expect(read(polite).style).toMatchObject({ now: 'polite', can: true })
    expect(inStyle(polite, 'casual')).toBe(casual)
  })

  it.each([
    ['どこで買いましたか?', 'どこで買った?'],
    ['彼女は教師ですか。', '彼女は教師？'],
    ['どちらが好きですか？', 'どちらが好き？'],
    ['一緒に行きませんか。', '一緒に行かない？'],
    ['窓を開けましょうか。', '窓を開けようか。'],
    ['明日は雨でしょうか。', '明日は雨だろうか。'],
    ['何をしているんですか。', '何をしているの？'],
  ])('a question, %s ⇒ casual: %s', (polite, casual) => expect(inStyle(polite, 'casual')).toBe(casual))

  it.each([
    ['彼は貧しい男だ。', '彼は貧しい男です。'],
    ['彼女はかわいい。', '彼女はかわいいです。'],
    ['ドレスを買った。', 'ドレスを買いました。'],
    ['鍵が見つからなかった。', '鍵が見つかりませんでした。'],
    ['授業は退屈だった。', '授業は退屈でした。'],
    ['辛い食べ物はあまり好きではない。', '辛い食べ物はあまり好きではありません。'],
    ['この建物で喫煙してはならない。', 'この建物で喫煙してはなりません。'],
    ['見たことがない。', '見たことがありません。'],
    ['その男は誰?', 'その男は誰ですか?'],
    ['何を食べる？', '何を食べますか？'],
    ['何をしているの？', '何をしているんですか？'],
    ['もっと勉強するべきだ。', 'もっと勉強するべきです。'],
    ['ここで待って。', 'ここで待ってください。'],
    ['彼は不注意である。', '彼は不注意です。'],
    ['仕事が手に入るようになった。', '仕事が手に入るようになりました。'],
    ['飲みすぎた。', '飲みすぎました。'],
  ])('%s ⇒ polite: %s', (casual, polite) => {
    expect(read(casual).style).toMatchObject({ now: 'casual', can: true })
    expect(inStyle(casual, 'polite')).toBe(polite)
  })

  it('changes both sides of が, “but”, and every sentence of the text', () => {
    expect(inStyle('祖父は八十歳ですが、まだ働いています。', 'casual')).toBe('祖父は八十歳だが、まだ働いている。')
    expect(inStyle('彼は裕福だが、幸せではない。', 'polite')).toBe('彼は裕福ですが、幸せではありません。')
    expect(inStyle('疲れました。寝たいです。', 'casual')).toBe('疲れた。寝たい。')
    // The plain Form inside the sentence stays: only the end carries the style.
    expect(inStyle('若い頃に買った車だ。', 'polite')).toBe('若い頃に買った車です。')
  })

  it.each([
    ['水をください。', 'casual', 'を'],
    ['水をいただけますか。', 'casual', 'honorific or humble'],
    ['道をお見せします。', 'casual', 'honorific or humble'],
    ['紅茶をご希望ですか？', 'casual', 'honorific or humble'],
    ['遅れてすみません。', 'casual', 'すみません'],
    ['飛べたらいいので。', 'polite', 'ので'],
    ['もっと食べろ。', 'polite', '食べろ'],
    ['綺麗な年上の女性。', 'polite', '女性'],
  ] as const)('leaves %s alone and says why', (japanese, to, reason) => {
    const { style } = read(japanese)
    expect(style.can).toBe(false)
    expect(style.why).toContain(reason)
    expect(inStyle(japanese, to)).toBe(japanese)
  })

  it('explains the changed sentence', () => {
    const parts = (style: Style) => read('この本を返さなければならない。', style).explanation.parts.map(({ text }) => text)
    expect(parts('polite').at(-1)).toBe('返さなければなりません')
    expect(parts('casual').at(-1)).toBe('返さなければならない')
  })
})
