import { describe, expect, it } from 'vitest'
import { GRAMMAR_PATTERNS, grammarPattern } from './grammarData'
import { HAND_SET, highlightOf, readMarked } from './highlight'

const EXAMPLES = GRAMMAR_PATTERNS.flatMap((pattern) => pattern.examples.map((s) => ({ pattern, ja: s.ja })))

/** The sentence with 【 】 around each highlight, as a person writes it in content/grammar-highlights.yaml. */
const marked = (pattern: { slug: string; pattern: string }, ja: string) =>
  highlightOf(pattern, ja).reduceRight((text, [start, end]) => `${text.slice(0, start)}【${text.slice(start, end)}】${text.slice(end)}`, ja)

describe('the highlight of every Example Sentence (issue #201)', () => {
  it('is there', () => {
    expect(EXAMPLES.filter(({ pattern, ja }) => highlightOf(pattern, ja).length === 0).map(({ pattern, ja }) => `${pattern.slug}: ${ja}`)).toEqual([])
  })

  it('is one part or more in the order of the sentence, with words between the parts', () => {
    const wrong = EXAMPLES.filter(({ pattern, ja }) => {
      let last = -1
      return !highlightOf(pattern, ja).every(([start, end]) => {
        const ok = start > last && end > start && end <= ja.length && !/[、。！？「」]/.test(ja.slice(start, end))
        last = end
        return ok
      })
    })
    expect(wrong.map(({ pattern, ja }) => marked(pattern, ja))).toEqual([])
  })
})

describe('the automatic highlight (issue #201)', () => {
  // Marked by a person, from the library.
  it.each([
    ['conjugates the last word', 'nakereba-naranai-nakute-wa-ikenai', '明日は6時に起き【なければなりません】。'],
    ['conjugates the last word', 'ga-aru-ga-iru', '微熱【があります】。'],
    ['conjugates a word again', 'ni-iku', '泳ぎ【に行きたい】？'],
    ['conjugates a word in the middle of a sentence', 'ni-tomonatte', '工場の移転【に伴い】、約二百人の従業員が転勤することになった。'],
    ['conjugates a word before a Noun', 'ni-taishite', '新しい税金【に対する】反対の声が高まっている。'],
    ['stops at です', 'ga-hoshii', '黒の靴【がほしい】。'],
    ['stops at です', 'te-mo-ii', '今日は早く帰っ【てもいい】です。'],
    ['stops at です', 'te-mo-kamawanai', 'ラジオを消し【ても構わない】ですか？'],
    ['reads another spelling', 'ga-hoshii', 'あの鞄【が欲しい】。'],
    ['reads another spelling', 'goro', '彼は二時【頃】来た。'],
    ['reads another spelling', 'mono-de-wa-nai', '出された食べ物を残す【ものじゃない】よ。'],
    ['reads で for て after ん', 'te-shimau-chau', 'この本はおもしろくて、一晩で読ん【でしまった】。'],
    ['reads the short てる', 'ni-kimatte-iru', '一人で富士山に登るなんて、お母さんが心配する【に決まってる】でしょう。'],
    ['marks each piece of the pattern', 'ba-hodo', 'スマホの画面は大き【ければ】大きい【ほど】見やすいが、持ち歩くのは大変だ。'],
    ['marks each piece of the pattern', 'ba-hodo', '日本語は、勉強すれ【ば】する【ほど】面白くなる。'],
    ['marks each piece of the pattern', 'amari-nai', '今日は【あまり】忙しく【ありません】。'],
    ['marks each use', 'mo', '肉【も】魚【も】食べません。'],
    ['marks the pieces in the other order', 'no-hou-ga-yori', '夏【より】冬【の方が】好きです。'],
    ['marks the Particle and the verb with a word between them', 'ga-aru-ga-iru', '私は妹【が】一人【います】。'],
    ['takes the nearest of two places', 'o-to-shite', '教育は、潜在能力を伸ばすこと【を】目的【として】います。'],
    ['takes the last of two places', 'tara-ta', 'かばんの中を探してみ【たら】、なくしたと思っていた鍵が出てき【た】。'],
    ['skips a match in another word', 'ka-question', 'これはあなたのかばんです【か】。'],
    ['skips a match in another word', 'na-prohibition', '危ないから、この川では泳ぐ【な】。'],
    ['skips a match in another word', 'mono-da', '子どものころは、この川でよく泳いだ【ものだ】。'],
    ['skips the で of です', 'kute-de', '兄は大学生【で】、妹は高校生です。'],
    ['marks the potential verb', 'eru-rareru-potential', '私は漢字が二百ぐらい【読めます】。'],
    ['marks the potential verb', 'eru-rareru-potential', '兄は辛い料理が【食べられない】。'],
    ['marks the potential verb', 'eru-rareru-potential', '明日のパーティーに【来られます】か。'],
    ['marks the imperative verb', 'e-ro', '危ない！【止まれ】！'],
    ['reads the polite form of the words', 'mono-dakara-mono-de', 'いつもの列車に乗り遅れた【ものですから】。'],
  ])('%s (%s): %s', (_, slug, sentence) => {
    expect(marked(grammarPattern(slug)!, sentence.replace(/[【】]/g, ''))).toBe(sentence)
  })

  it('marks one potential verb in every sentence of 〜える / 〜られる', () => {
    const pattern = grammarPattern('eru-rareru-potential')!
    expect(pattern.examples.map((s) => marked(pattern, s.ja).match(/【.*】/)?.[0])).toEqual(['【読めます】', '【食べられない】', '【来られます】', '【泳げない】', '【走れる】', '【泳げる】'])
  })

  it('gives nothing when the pattern is not in the sentence', () => {
    expect(highlightOf(grammarPattern('te-mo-ii')!, '猫がいる。')).toEqual([])
  })
})

describe('the highlights that are set by hand (issue #201)', () => {
  const entries = Object.entries(HAND_SET).flatMap(([slug, sentences]) => sentences.map((text) => [slug, text]))

  it('wins over the automatic one', () => {
    expect(marked(grammarPattern('tai')!, '冷たい水が飲みたいです。')).toBe('冷たい水が飲み【たい】です。')
  })

  it.each(entries)('%s: %s is an Example Sentence of the pattern, with a mark, and needs it', (slug, text) => {
    const { ja, ranges } = readMarked(text)
    const pattern = grammarPattern(slug)
    expect(pattern?.examples.map((s) => s.ja)).toContain(ja)
    expect(ranges.length).toBeGreaterThan(0)
    // Without its slug, the pattern has only the automatic highlight.
    expect(highlightOf({ slug: '', pattern: pattern!.pattern }, ja)).not.toEqual(ranges)
  })
})
