import { describe, expect, it } from 'vitest'
import type { Sentence } from './sentence'
import { AFTER_TE, FIXED, HELPERS, NI_VERBS } from './grammarWords'
import { buildNounRows, buildReadingData } from './readingData'
import { readSentence } from './sentence'
import type { Splitter } from './splitter'
import { browserSplitter } from './splitter'

const data = buildReadingData()
const rows = buildNounRows()
const read = (japanese: string, english = '', split: Splitter = browserSplitter): Sentence => readSentence(japanese, english, data, rows, split)
const parts = (japanese: string, english?: string) => read(japanese, english).explanation.parts
const texts = (japanese: string) => parts(japanese).map((part) => part.text)
const part = (japanese: string, text: string, english?: string) => parts(japanese, english).find((one) => one.text === text)!
const why = (japanese: string, text: string) => part(japanese, text).why.join(' ')

describe('How a Machine Translation is built (issue #222)', () => {
  it('explains the sentence of the ticket: な after 綺麗, の after 年上, が before 好き', () => {
    const { parts, patterns } = read('綺麗な年上の女性が好きです。', 'I like pretty older women.').explanation
    expect(parts.map(({ text, meaning }) => [text, meaning])).toEqual([
      ['綺麗な', 'beautiful'],
      ['年上の', 'older; senior'],
      ['女性', 'woman; female'],
      ['が好きです', 'to like'],
    ])
    expect(parts[0].why.join(' ')).toContain('綺麗 is a な-adjective, so it takes な before a noun.')
    expect(parts[1].why).toEqual(['年上 is a noun, so it takes の before another noun.'])
    expect(parts[2].why).toEqual([])
    expect(parts[3].why.join(' ')).toContain('The person or thing that you like takes が, not を.')
    expect(patterns).toContainEqual(expect.objectContaining({ slug: 'ga-suki-ga-kirai', level: 'N5' }))
  })

  it('covers the whole sentence, whatever the browser cuts', () => {
    const japanese = '母が私に部屋を掃除させてくれました。'
    for (const split of [browserSplitter, (text: string) => [...text], (text: string) => [text]]) {
      const all = read(japanese, '', split).explanation.parts
      expect(all.map(({ text }) => text)).toEqual(['母が', '私に', '部屋を', '掃除させて', 'くれました'])
      for (const { text, start, end } of all) expect(japanese.slice(start, end)).toBe(text)
    }
  })

  it.each([
    ['部屋を掃除させてください。', '掃除させて', '掃除させて is the causative te-form of 掃除する.'],
    ['昨日は眠れなかった。', '眠れなかった', '眠れなかった is the potential past negative Form of 眠る: “could not ~”. It is made in steps: 眠る → 眠れる (potential) → 眠れなかった.'],
    ['空を飛べたらいいな。', '飛べたら', '飛べたら is the potential conditional Form of 飛ぶ.'],
    ['この本を返さなければならない。', '返さなければならない', '返さなければならない is the obligation Form of 返す: “must ~”.'],
    ['本を読んでいました。', '読んでいました', '読んでいました is the polite progressive past Form of 読む'],
  ])('explains a Form that Practice does not ask: %s', (japanese, text, reason) => {
    expect(why(japanese, text)).toContain(reason)
  })

  it('gives both Forms when one spelling is two of them', () => {
    expect(why('写真が見られる。', '見られる')).toBe('見られる can be the potential (“can ~”) or the passive (“is ~ed”) of 見る.')
  })

  it.each([
    ['お金はないが、本を買う。', 'が', 'が after a whole sentence means “but”, or leads to the next one.'],
    ['犬が庭にいる。', '庭に', 'に marks where something or somebody is, with いる.'],
    ['電車で東京に行く。', '電車で', 'で marks how you travel, before 行く.'],
    ['公園で遊ぶ。', '公園で', 'で marks the place where it happens.'],
    ['先生に叱られた。', '先生に', 'With the passive 叱られた, に marks who or what does it.'],
    ['家を出る。', '家を', 'With 出る, を marks what you leave.'],
    ['明日来ると思う。', 'と', 'と marks what somebody says or thinks, before 思う.'],
  ])('tells the use of a Particle at its place: %s', (japanese, text, reason) => {
    expect(why(japanese, text)).toBe(reason)
  })

  it('gives no reason for a Particle when the sentence does not tell its use, but links to its page', () => {
    const one = part('息子に傘を選ぶ。', '息子に')
    expect(one).toMatchObject({ meaning: 'son', why: [], link: { href: '/particles/ni', text: 'に has more than one use' } })
  })

  it('chooses the meaning of a noun that the English of the learner has', () => {
    expect(part('主人が来た。', '主人が', 'My husband came.').meaning).toContain('husband')
  })

  it('names only Grammar Patterns that are there, with their pages', () => {
    const slugs = (japanese: string) => read(japanese).explanation.patterns.map(({ slug }) => slug)
    expect(slugs('雨が降るかもしれない。')).toContain('kamo-shirenai')
    expect(slugs('日本語を話すことができる。')).toContain('koto-ga-dekiru')
    // らしい in 素晴らしい, だけ in だけど and は in ではない are no patterns.
    expect(slugs('素晴らしい本だ。')).not.toContain('rashii')
    expect(slugs('雪だけど行く。')).not.toContain('dake')
    expect(slugs('本ではない。')).not.toContain('wa')
  })

  it('has a page for every Grammar Pattern that a small word names', () => {
    const known = new Set(data.patterns.map(({ slug }) => slug))
    const named = [...Object.values(FIXED), ...Object.values(AFTER_TE), ...Object.values(HELPERS)].map(({ slug }) => slug).concat(NI_VERBS.map(([, , slug]) => slug))
    expect(named.filter((slug) => slug && !known.has(slug))).toEqual([])
  })
})

describe('Japanese that is wrong or that the site does not know (issue #222)', () => {
  it('warns of a Form that does not exist and gives the right one', () => {
    const one = part('明日、この本を返しなければならない。', '返しなければならない')
    expect(one.warning).toContain('返しなければならない is not a Form of 返す.')
    expect(one.warning).toContain('The right Form is 返さなければならない.')
    expect(one.why).toEqual([])
  })

  it('warns of a word that no list has, with no meaning and no reason', () => {
    for (const [japanese, text] of [['部屋が沈くなる。', '沈く'], ['仕事を変えよいと思う。', '変えよいと'], ['この駅で迷気になる。', '迷気に']]) {
      const one = part(japanese, text)
      expect(one.meaning).toBe('')
      expect(one.warning).toMatch(/^The site does not know /)
      expect(one.why.join(' ')).not.toMatch(/ Form of | is a noun/)
    }
  })

  it('says that an unknown word in katakana can be a name', () => {
    const one = part('トムは学生です。', 'トムは')
    expect(one).toMatchObject({ meaning: '', note: 'The site does not have トム. It can be a name.' })
    expect(one.warning).toBeUndefined()
  })

  it('has no warning in right sentences', () => {
    for (const japanese of ['飲めない。', '返さない。', '食べられます。', '読まなければなりません。', '見てもいいですか。', '話せますか。', '行きたくない。', '起きられなかった。']) {
      expect(parts(japanese).filter((one) => one.warning)).toEqual([])
    }
  })
})

describe('What a trial with 40 new sentences showed (issue #226)', () => {
  const slugs = (japanese: string) => read(japanese).explanation.patterns.map(({ slug }) => slug)

  it('explains とする after the volitional as an attempt, not として as a role', () => {
    expect(texts('私はベッドに行こうとしていた。')).toEqual(['私は', 'ベッドに', '行こう', 'としていた'])
    expect(why('私はベッドに行こうとしていた。', 'としていた')).toContain('とする after the volitional Form means that somebody tries to do it, or is about to do it.')
    expect(slugs('私はベッドに行こうとしていた。')).toContain('you-to-suru')
    expect(slugs('私はベッドに行こうとしていた。')).not.toEqual(expect.arrayContaining(['to-shite']))
    expect(slugs('私はベッドに行こうとしていた。')).not.toContain('you-to-omou')
    expect(slugs('明日行こうと思う。')).toContain('you-to-omou')
    expect(why('教師として働く。', 'として')).toContain('names a role')
  })

  it('reads で after 出身 as “is ~, and”, not as a place', () => {
    expect(why('私はインドネシア出身で、デザイナーです。', '出身で')).toBe('で after 出身 is the te-form of だ: “is ~, and…”.')
    expect(slugs('私はインドネシア出身で、デザイナーです。')).not.toContain('de-place')
  })

  it('finds no だけ in いただけますか', () => {
    expect(slugs('メニューをいただけますか。')).not.toContain('dake')
    expect(slugs('水だけください。')).toContain('dake')
  })

  it.each([
    ['上司が私に仕事をさせてくれました。', 'くれました', 'to let me ~', 'somebody lets me do it, not that somebody makes me'],
    ['先生に早く帰らせてもらった。', 'もらった', 'to be allowed to ~', 'somebody lets you do it, not that somebody makes you'],
    ['私に行かせてください。', 'ください', 'please let me ~', 'asks somebody to let you do it'],
  ])('says that a causative with a verb of giving is “let”, not “make”: %s', (japanese, text, meaning, reason) => {
    expect(part(japanese, text).meaning).toBe(meaning)
    expect(why(japanese, text)).toContain(reason)
  })

  it('says that 誰も with a negative is “nobody”, also before 〜ずに, and names the way to say “to nobody”', () => {
    for (const japanese of ['誰も言わずに帰った。', '誰も来ない。']) expect(why(japanese, '誰も')).toBe('With a negative, 誰も means “nobody”. “To nobody” is 誰にも.')
    expect(why('何も言わずに帰った。', '何も')).toContain('with a negative, means “nothing”')
  })

  it.each([
    ['また会えるのが待ちきれない。', 'また 会える のが 待ち きれない'],
    ['全部食べ切れなかった。', '全部 食べ 切れなかった'],
    ['夏休みを書き留めておくべきだった。', '夏休みを 書き留めて おく べき だった'],
    ['名前を書き留めました。', '名前を 書き留めました'],
    ['これは切符です。', 'これは 切符です'],
    ['花がきれいです。', '花が きれいです'],
  ])('knows a verb that is made of two verbs, and gives no false warning: %s', (japanese, expected) => {
    expect(texts(japanese).join(' ')).toBe(expected)
    expect(parts(japanese).filter((one) => one.warning)).toEqual([])
  })

  it('explains the two verbs', () => {
    expect(why('また会えるのが待ちきれない。', 'きれない')).toContain('After the ます stem of a verb, きる means “to do it completely”.')
    expect(slugs('また会えるのが待ちきれない。')).toContain('kiru-kirenai')
    expect(why('書き留めておくべきだった。', '書き留めて')).toContain('書き留めて is the te-form of 書き留める.')
    // The noun 書き留め is registered mail, so its meaning says nothing about the verb.
    expect(part('書き留めておくべきだった。', '書き留めて').meaning).toMatch(/^to write \+ to /)
    expect(part('書き留めておくべきだった。', 'おく').meaning).toBe('to do in advance')
  })

  it('reads 僕 as “I”, not as a servant', () => {
    expect(part('僕は学生です。', '僕は').meaning).toBe('I; me (used by men)')
  })

  it('gives やめる in kana its common meaning', () => {
    expect(part('犬は吠えるのをやめない。', 'やめない').meaning).toBe('to stop; to quit')
    expect(part('会社を辞めた。', '辞めた').meaning).toBe('to resign')
  })
})

describe('A small word whose meaning depends on its place (issue #222)', () => {
  const slugs = (japanese: string) => read(japanese).explanation.patterns.map(({ slug }) => slug)

  it.each(['彼は来るそうです。', '彼は来ないそうだ。', '彼女は綺麗だそうです。', '雨が降ったそうで、道が濡れている。', '彼は来るそう。'])('そう after a plain Form is hearsay: %s', (japanese) => {
    const one = parts(japanese).find(({ text }) => /^そう/.test(text))!
    expect(one.meaning).toBe('I hear that; they say that')
    expect(one.why).toEqual(['そうだ after a plain Form says what you heard.'])
    expect(slugs(japanese)).toContain('sou-da-hearsay')
  })

  it.each([
    ['明日は雨だそうだ。', '明日は 雨だ そうだ'],
    ['彼は学生だそうです。', '彼は 学生だ そうです'],
    ['明日は休みだそうだ。', '明日は 休み だ そうだ'],
    ['結婚するのだそうです。', '結婚する のだ そうです'],
    ['彼女は急に泣きだした。', '彼女は 急に 泣き だした'],
    ['さあ、歩きだそう。', 'さあ 歩き だそう'],
    ['鼻がムズムズしだした。', '鼻が ムズムズ し だした'],
  ])('だ and そう are no Form of だす: %s', (japanese, expected) => {
    expect(texts(japanese).join(' ')).toBe(expected)
    expect(slugs(japanese).includes('sou-da-hearsay')).toBe(expected.includes('だ そう'))
  })

  it.each([
    ['今から行くところです。', '', 'ところです', 'to be about to ~', 'ところだ after the dictionary form means that it is about to start.'],
    ['出かけるところだ。', 'I was just about to go out.', 'ところだ', 'to be about to ~', 'ところだ after the dictionary form means that it is about to start.'],
    ['今、食べているところです。', '', 'ところです', 'to be in the middle of ~ing', 'ところだ after 〜ている means that it goes on right now.'],
    ['もう少しで死ぬところだった。', '', 'ところだった', 'almost did ~; was about to ~', 'ところだった after the dictionary form means that it nearly happened, or was about to.'],
    ['ちょうど食べていたところだ。', '', 'ところだ', 'to have been in the middle of ~ing', 'ところだ after 〜ていた means that it went on at that moment.'],
    ['そのとき、お茶を入れているところだった。', '', 'ところだった', 'to be in the middle of ~ing', 'ところだった after 〜ている means that it went on at that moment.'],
    ['今それをやっているところだ。', '', 'ところだ', 'to be in the middle of ~ing', 'ところだ after 〜ている means that it goes on right now.'],
    ['たった今着いたところだ。', '', 'ところだ', 'to have just done', 'ところだ after the past means that it ended a moment ago.'],
  ])('ところだ after a verb tells the moment when the sentence proves it: %s', (japanese, english, text, meaning, reason) => {
    expect(part(japanese, text, english)).toMatchObject({ meaning, why: [reason] })
    expect(slugs(japanese)).toContain('tokoro-da')
  })

  it.each(['ここは私が働くところです。', '彼が住んでいるところです。', '今住んでいるところです。', 'ここは彼と会ったところです。'])('ところ can also be a place, and the page does not decide without a proof: %s', (japanese) => {
    const one = part(japanese, 'ところです')
    expect(one.meaning).toMatch(/; or: the place where$/)
    expect(one.why.join(' ')).toContain('It can also be a place.')
  })

  it.each([
    ['三日で終わります。', '', '三日', 'three days'],
    ['二日間休みました。', '', '二日間', 'days'],
    ['十日かかる。', 'It takes ten days.', '十日', 'ten days'],
    ['五月三日に会います。', '', '三日に', '3rd day of the month'],
    ['十日に会いましょう。', "Let's meet on the 10th.", '十日に', '10th day of the month'],
    ['三日に会います。', '', '三日に', 'three days; or: 3rd day of the month'],
    ['二十日は休みです。', '', '二十日は', '20 days; or: 20th day of the month'],
    ['一日勉強した。', '', '一日', 'one day; or: first day of the month'],
    ['りんごを三つ買った。', '', '三つ', 'three (things)'],
    ['りんごを六つください。', '', '六つ', 'six (things)'],
    ['一分待って。', '', '一分', 'one minute'],
    ['五分で着く。', '', '五分', 'five minutes'],
    ['五月に行く。', '', '五月に', 'May'],
    ['何分かかりますか。', '', '何分', 'how many minutes'],
    ['二度会った。', '', '二度', 'twice; two degrees'],
  ])('a number has the meaning that the sentence proves, or both: %s', (japanese, english, text, meaning) => {
    expect(parts(japanese, english).find((one) => one.text.startsWith(text))!.meaning).toBe(meaning)
  })

  it('そう by itself is still “so”, and 〜そう after a stem says how it looks', () => {
    expect(part('そうです。', 'そうです').meaning).toBe('so; that way')
    expect(part('そう思う。', 'そう').meaning).toBe('so; that way')
    expect(slugs('彼は来るそうです。')).not.toContain('sou-da-appearance')
    expect(slugs('雨が降りそうです。')).not.toContain('sou-da-hearsay')
  })
})

describe('The parts of a sentence (issue #222)', () => {
  it.each([
    ['明日雨が降れば行かない。', '明日 雨が 降れば 行かない'],
    ['もっと勉強するべきだ。', 'もっと 勉強する べき だ'],
    ['彼はまるで知っているかのように話す。', '彼は まるで 知っている か の ように 話す'],
    ['彼女は綺麗だし、親切だ。', '彼女は 綺麗だ し 親切だ'],
    ['彼女はやめた。', '彼女は やめた'],
    ['使い方を教えてください。', '使い方を 教えて ください'],
    ['医者に診てもらったほうがいい。', '医者に 診て もらった ほうがいい'],
  ])('%s', (japanese, expected) => {
    expect(texts(japanese).join(' ')).toBe(expected)
  })
})

describe('Furigana from the parts and the JMdict nouns (issue #222)', () => {
  const furigana = (japanese: string) => read(japanese).read.parts.filter(({ ruby }) => ruby).map(({ text, ruby }) => `${text}=${ruby}`)
  it('reads nouns that the JLPT Drill does not have, and two words side by side', () => {
    expect(furigana('年上の看護師が好きです。')).toEqual(['年上=としうえ', '看護師=かんごし', '好=す'])
    expect(furigana('来月彼女が結婚する。')).toEqual(['来月=らいげつ', '彼女=かのじょ', '結婚=けっこん'])
    expect(furigana('誕生日プレゼントを買う。')[0]).toBe('誕生日=たんじょうび')
  })
  it('reads a な-adjective with its な or に', () => {
    expect(furigana('綺麗な人が静かに話す。')).toEqual(['綺麗=きれい', '人=ひと', '静=しず', '話=はな'])
  })
  it('gives no furigana to a kanji that can change its reading beside another', () => {
    expect(furigana('財布は電車内で盗まれた。')).toEqual(['財布=さいふ', '盗=ぬす'])
  })
})
