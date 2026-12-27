import { beforeAll, describe, expect, it } from 'vitest'
import { dropReason, fillUp, isUnsuited, loadSite, makeBuilder, pairUp, shareOut, styleOf, takeTurns, tokensOf } from './build-say-it.mjs'
import { makeTokenizer } from './reading.mjs'

let build, site, tokenize
beforeAll(async () => {
  tokenize = await makeTokenizer()
  site = await loadSite()
  build = (pattern, match, ja, others = []) => makeBuilder({ ...site, tokenize })({ slug: 'x', pattern, re: new RegExp(match) }, { id: 7, ja, en: 'English.', others })
}, 60_000)

const tokens = (ja) => tokensOf(ja, tokenize)

describe('a question of Say It (issue #213)', () => {
  it('holds the sentence with its readings, its Target Pattern, its style, the other translations and its source', () => {
    expect(build('〜てもいい', 'もいい', 'この自転車を使ってもいいですか。', ['この自転車、借りてもいい？'])).toEqual({
      tatoeba: 7,
      pattern: 'x',
      style: 'polite',
      en: 'English.',
      ja: 'この自転車(じてんしゃ)を【使(つか)ってもいい】ですか。',
      others: ['この自転車(じてんしゃ)、借(か)りてもいい？'],
      words: [],
    })
  })

  it.each([
    ['the whole ending of the pattern', '〜ことができる', 'ことができ', '本を読むことができました。', '本(ほん)を【読(よ)むことができました】。'],
    ['the past of ません', '〜ません', 'ません', '何も食べませんでした。', '何(なに)も【食(た)べませんでした】。'],
    ['the noun before する', '〜たい', 'たい', '日本で勉強したい。', '日本(にほん)で【勉強(べんきょう)したい】。'],
    ['each part of a pattern in two parts', 'もし〜たら', 'もし.*たら', 'もし明日雨が降ったら行かない。', '【もし】明日(あした)雨(あめ)が【降(ふ)ったら】行(い)かない。'],
  ])('marks %s, with the word that it stands on', (_, pattern, match, ja, marked) => {
    expect(build(pattern, match, ja).ja).toBe(marked)
  })

  it.each([
    ['行って', '駅(えき)に行(い)って'],
    ['会議を行って', '会議(かいぎ)を行(おこな)って'],
    ['今日家に', '今日(きょう)家(いえ)に'],
    ['七時に', '七(しち)時(じ)に'],
    ['一人で', '一人(ひとり)で'],
    ['私は', '私(わたし)は(わ)'],
    ['金を', '金(かね)を'],
    ['お米を', 'お米(こめ)を'],
    ['日本人と', '日本人(にほんじん)と'],
    ['そんな風に', 'そんな風(ふう)に'],
    ['風に', '風(かぜ)に'],
    ['金というものは', '金(かね)というものは(わ)'],
    ['その後で', 'その後(あと)で'],
    ['その後、', 'その後(ご)、'],
    ['他のを', '他(ほか)のを'],
    ['その他の人と', 'その他(た)の人(ひと)と'],
    ['どんな方と', 'どんな方(かた)と'],
    ['行の間で', '行(ぎょう)の間(あいだ)で'],
    ['目と目が合って', '目(め)と目(め)が合(あ)って'],
    ['実を言うと', '実(じつ)を言(い)うと'],
    ['ギターを弾いて', 'ギターを弾(ひ)いて'],
    ['この辺で', 'この辺(へん)で'],
    ['日ごとに', '日(ひ)ごとに'],
    ['来る前に', '来(く)る前(まえ)に'],
    ['何時まで', '何時(なんじ)まで'],
    ['何と言って', '何(なん)と言(い)って'],
    ['今夜遊びに', '今(こん)夜遊(やあそ)びに'],
    ['今あまり', '今(いま)あまり'],
    ['今家に', '今(いま)家(いえ)に'],
    ['一日中船に', '一日中(いちにちじゅう)船(ふね)に'],
    ['5つ上の', '5(いつ)つ上(うえ)の'],
    ['一番上で', '一番(いちばん)上(うえ)で'],
    ['次何を', '次(つぎ)何(なに)を'],
    ['何なのか', '何(なん)なのか'],
    ['どこから来られて', 'どこから来(こ)られて'],
    ['彼が来ようが', '彼(かれ)が来(こ)ようが'],
    ['夕食後に', '夕食(ゆうしょく)後(ご)に'],
    ['この間、', 'この間(あいだ)、'],
    ['人気者と', '人気(にんき)者(もの)と'],
    ['雨が降りそうで', '雨(あめ)が降(ふ)りそうで'],
    ['お腹が空いて', 'お腹(なか)が空(す)いて'],
    ['絵を描いて', '絵(え)を描(か)いて'],
    ['日本中で', '日本(にほん)中(じゅう)で'],
    ['手を放して', '手(て)を放(はな)して'],
    ['夜中に', '夜中(よなか)に'],
    ['幸せ者と', '幸(しあわ)せ者(もの)と'],
    ['鉛と金と', '鉛(なまり)と金(きん)と'],
    ['とても読み辛い言語と', 'とても読(よ)み辛(づら)い言語(げんご)と'],
    ['大勢で', '大勢(おおぜい)で'],
    ['聞くに堪えない話で', '聞(き)くに堪(た)えない話(はなし)で'],
    ['政治家に', '政治(せいじ)家(か)に'],
    ['今学期に', '今(こん)学期(がっき)に'],
    ['花に水を', '花(はな)に水(みず)を'],
    ['山道で', '山道(やまみち)で'],
    ['教師ともあろう者が', '教師(きょうし)ともあろう者(もの)が'],
    ['罰を受けて', '罰(ばつ)を受(う)けて'],
    ['雨が降ろうが', '雨(あめ)が降(ふ)ろうが'],
    ['後に戻って', '後(あと)に戻(もど)って'],
    ['教師たる者は', '教師(きょうし)たる者(もの)は'],
    ['親たる者', '親(おや)たる者(もの)'],
    ['父といい兄といい', '父(ちち)といい兄(あに)といい'],
    ['全部人のせいに', '全部(ぜんぶ)人(ひと)のせいに'],
  ])('reads %s right', (text, notation) => {
    const ja = text === '行って' ? '駅に行って' : text
    expect(build('x', '^.', `${ja}寝た。`).ja.replace(/[【】]/g, '')).toBe(`${notation}寝(ね)た。`)
  })

  it('reads 勝てっこない as one verb, which kuromoji takes for a noun and てる (issue #219)', () => {
    expect(build('〜っこない', 'っこない', '絶対勝てっこないよ。').ja).toBe('絶対(ぜったい)【勝(か)てっこない】よ。')
  })

  it.each([
    ['水をください。', 'polite'],
    ['行きませんでしたよね？', 'polite'],
    ['遅れてすみません。', 'polite'],
    ['先生が教えてくださる。', 'casual'],
    ['雨が降るだろう。', 'casual'],
    ['いい日ですね、今日は。', null],
  ])('%s is %s', (ja, style) => expect(styleOf(tokens(ja))).toBe(style))

  it.each([
    ['彼は「はい」と言った。', 'has quotes'],
    ['行くよ。待って。', 'is more than one sentence'],
    ['三日前に会った。', 'has a number that kuromoji misreads'],
    ['CDを聞いた。', 'has Latin letters'],
    ['三時に会おう。', null],
  ])('%s is left out: %s', (ja, reason) => expect(dropReason(ja, tokens(ja))).toBe(reason))

  it('leaves out a sentence that has the pattern only inside another word', () => {
    expect(build('〜だけ', 'だけ', '鍵をいただけますか。')).toBeNull()
    expect(build('〜だけ', 'だけ', '見るだけです。').ja).toContain('だけ】')
  })

  it('leaves out a sentence that is not suited for every learner (issue #219)', () => {
    expect([['生理がありません。', "I don't menstruate."], ['彼は亡くなった。', 'He committed suicide.'], ['生理学を勉強した。', 'I studied physiology.'], ['男女は平等だ。', 'The sexes are equal.']].map((s) => isUnsuited(...s))).toEqual([true, true, false, false])
  })

  it('leaves out a question that failed the AI check (issue #219)', async () => {
    const make = (isDropped) => makeBuilder({ tokenize, highlightOf: () => [], align: (text) => text, isDropped })({ slug: 'x', pattern: '〜た', re: /た/ }, { id: 7, ja: '本を読んだり見た。', en: 'E.', others: [] })
    expect([make((q) => q.tatoeba === 7), make((q) => q.tatoeba === 8)?.tatoeba]).toEqual([null, 7])
  })

  it('a pattern with too few sentences takes one with a number, when its reading is sure (issue #227)', () => {
    const reasons = (ja) => [false, true].map((lastResort) => dropReason(ja, tokens(ja), lastResort))
    expect(reasons('バスは15分おきに来る。')).toEqual(['has a number that kuromoji misreads', null])
    expect(reasons('二回目の結婚です。')).toEqual(['has a number that kuromoji misreads', null])
    expect(reasons('失業率は５％にまで上昇した。')[1]).toBe('has a number that kuromoji misreads')
    expect(reasons('１８９５年に建てられた。')[1]).toBe('has a number that kuromoji misreads')
    expect(reasons('彼は数日おきにここに来る。')[1]).toBe('has a number that kuromoji misreads')
    expect(reasons('２、３日おきに電話して。')[1]).toBe('has a number that kuromoji misreads')
  })

  it.each([
    ['〜おきに', 'おきに', 'バスは15分おきに来る。', 'バスは(わ)【15(じゅうご)分(ふん)おきに】来(く)る。'],
    ['〜おきに', 'おきに', '私は一日おきに走る。', '私(わたし)は(わ)【一(いち)日(にち)おきに】走(はし)る。'],
    ['〜た', 'た', '三日前に会った。', '三(みっ)日(か)前(まえ)に【会(あ)った】。'],
  ])('reads a number with its counter: %s in %s', (pattern, match, ja, notation) => {
    const make = makeBuilder({ ...site, tokenize })
    expect(make({ slug: 'x', pattern, re: new RegExp(match) }, { id: 7, ja, en: 'E.', others: [] }, true).ja).toBe(notation)
  })

  it('a pattern with no better sentence takes one with quotes', () => {
    const ja = '彼は「はい」と言った。'
    expect(dropReason(ja, tokens(ja), true)).toBeNull()
  })
})

describe('the choice of sentences (issue #213)', () => {
  const sentence = (ja) => ({ ja })
  const build = (slug, { ja }) => `${slug}:${ja}`

  it('gives a sentence to its rarest pattern, and each sentence once', () => {
    const [a, b, c] = ['a', 'b', 'c'].map(sentence)
    expect(shareOut({ common: [a, b, c], rare: [b] }, build, (s) => [s.ja])).toEqual({ common: ['common:a', 'common:c'], rare: ['rare:b'] })
  })

  it('lets a pattern share a sentence when it has no other, so that no pattern is lost', () => {
    const a = sentence('a')
    expect(shareOut({ one: [a], two: [a] }, build, (s) => [s.ja])).toEqual({ one: ['one:a'], two: ['two:a'] })
  })

  it('gives a pattern with too few sentences those that the rules refuse at first, but only up to 10 and each once (issue #227)', () => {
    const good = ['a', 'b'].map(sentence)
    const second = Array.from({ length: 12 }, (_, i) => sentence(`second ${i}`))
    const strict = (slug, s, lastResort) => (s.ja.startsWith('second') && !lastResort ? null : `${slug}:${s.ja}`)
    const { few, enough } = shareOut({ few: [...second, ...good], enough: [second[0], ...Array.from({ length: 13 }, (_, i) => sentence(`good ${i}`))] }, strict, (s) => [s.ja])
    expect(few).toEqual(['few:a', 'few:b', ...second.slice(0, 8).map((s) => `few:${s.ja}`)])
    expect(enough).toHaveLength(13)
  })

  it('fills a pattern up to 10 with AI-written sentences, after the real ones, and leaves out those that failed (issue #227)', () => {
    const questions = { few: Array.from({ length: 8 }, (_, i) => `real ${i}`), enough: Array(10).fill('real') }
    const written = ['failed', 'a', 'b', 'c'].flatMap((ja) => ['few', 'enough', 'none'].map((pattern) => ({ pattern, ja })))
    fillUp(questions, written, (_, { ja }) => (ja === 'failed' ? null : ja))
    expect(questions).toEqual({ few: [...Array.from({ length: 8 }, (_, i) => `real ${i}`), 'a', 'b'], enough: Array(10).fill('real'), none: ['a', 'b', 'c'] })
  })

  it('stops at the limit', () => {
    expect(shareOut({ x: ['a', 'b', 'c'].map(sentence) }, build, (s) => [s.ja], 2).x).toEqual(['x:a', 'x:b'])
  })

  it('takes polite and casual in turn', () => {
    expect(takeTurns(['来て。', '見た。', '寝た。', '来ました。', '見ますか？'].map(sentence)).map((s) => s.ja)).toEqual(['来ました。', '来て。', '見ますか？', '見た。', '寝た。'])
  })

  it('gives each sentence every other Japanese sentence of the same English, also under another English ID', () => {
    const japanese = new Map([[1, '今日は忙しいですか。'], [2, '今日、忙しい？'], [3, '全然違う文ですよね。']])
    const english = new Map([[10, 'Are you busy today?'], [11, 'Are you busy today?'], [12, 'Other.']])
    const pairs = pairUp({ japanese, english, links: [[1, 10], [2, 11], [3, 12], [9, 10]] })
    expect(pairs).toContainEqual({ id: 1, ja: '今日は忙しいですか。', en: 'Are you busy today?', others: ['今日、忙しい？'] })
    expect(pairs).toContainEqual({ id: 3, ja: '全然違う文ですよね。', en: 'Other.', others: [] })
    // Under 8 characters: known as a translation, but too short to ask.
    expect(pairs.map((p) => p.id)).toEqual([1, 3])
  })
})
