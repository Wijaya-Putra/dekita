import { describe, expect, it } from 'vitest'
import { buildReadingData } from './readingData'
import { addReadings } from './readings'
import { browserSplitter } from './splitter'

const data = buildReadingData()
const read = (text: string) => {
  const { parts, unsure } = addReadings(text, data, browserSplitter)
  return [parts.map(({ text, ruby }) => (ruby ? `${text}(${ruby})` : text)).join(''), unsure.map((word) => [word.text, ...word.readings].join(' ')).join(', ')]
}

describe('The shipped readings on Machine Translations of the trial (issue #221)', () => {
  it.each([
    ['この自転車を使ってもいいですか。', 'この自転車(じてんしゃ)を使(つか)ってもいいですか。', ''],
    ['今すぐ家に帰らなければならない。', '今(いま)すぐ家に帰(かえ)らなければならない。', '家 いえ うち'],
    ['私の財布は電車内で盗まれました。', '私(わたし)の財布(さいふ)は電車内で盗(ぬす)まれました。', '電車内'],
    ['明日雨が降れば私は家にいます。', '明日(あした)雨(あめ)が降(ふ)れば私(わたし)は家にいます。', '家 いえ うち'],
    ['彼は私に誕生日プレゼントをくれました。', '彼(かれ)は私(わたし)に誕生日プレゼントをくれました。', '誕生日'],
    ['図書館に行って本を借りました。', '図書館(としょかん)に行って本(ほん)を借(か)りました。', '行って いって おこなって'],
    ['来月彼女が結婚すると聞きました。', '来月彼女(かのじょ)が結婚(けっこん)すると聞(き)きました。', '来月'],
    ['7時に駅の前で会いましょう。', '7時に駅(えき)の前(まえ)で会(あ)いましょう。', '7時'],
    ['誰も来なかったので紙に書きました。', '誰(だれ)も来(こ)なかったので紙(かみ)に書(か)きました。', ''],
    // 今日|本 for the splitter, but 今|日本 is right.
    ['母は今日本にいます。', '母(はは)は今日本にいます。', '今日本'],
    ['入り口は今日中に開く。', '入り口は今日中に開く。', '入り口, 今日中, 開く あく ひらく'],
  ])('%s', (text, furigana, unsure) => {
    expect(read(text)).toEqual([furigana, unsure])
  })
})
