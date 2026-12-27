import { describe, expect, it } from 'vitest'
import { readNumber } from './number-reading.mjs'

const say = (text, next = '') => {
  const [, number, counter] = /^([\d０-９一二三四五六七八九十]+)(.+)$/.exec(text)
  return readNumber(number, counter, next)?.join('|') ?? null
}

describe('a number with its counter (issue #227)', () => {
  // From the counter tables of textbooks.
  it.each([
    ['10分', 'じゅっ|ぷん'], ['１５分', 'じゅうご|ふん'], ['3分', 'さん|ぷん'], ['四分', 'よん|ぷん'], ['7分', 'なな|ふん'], ['二十分', 'にじゅっ|ぷん'],
    ['1回', 'いっ|かい'], ['3回', 'さん|かい'], ['十回', 'じゅっ|かい'], ['3階', 'さん|がい'], ['6階', 'ろっ|かい'],
    ['1歳', 'いっ|さい'], ['13歳', 'じゅうさん|さい'], ['70歳', 'ななじゅっ|さい'], ['20歳', 'はた|ち'], ['一週間', 'いっ|しゅうかん'],
    ['1本', 'いっ|ぽん'], ['3本', 'さん|ぼん'], ['5本', 'ご|ほん'], ['8匹', 'はっ|ぴき'],
    ['4年', 'よ|ねん'], ['十年', 'じゅう|ねん'], ['2番目', 'に|ばんめ'], ['2人', 'ふた|り'], ['14人', 'じゅうよ|にん'],
    ['12時', 'じゅうに|じ'], ['9時', 'く|じ'], ['14時間', 'じゅうよ|じかん'],
    ['3日', 'みっ|か'], ['8日', 'よう|か'], ['20日', 'はつ|か'], ['24日', 'にじゅうよっ|か'], ['15日', 'じゅうご|にち'],
  ])('reads %s as %s', (text, kana) => expect(say(text)).toBe(kana))

  it('reads 一日 only where it is sure: いちにち before おき and 目, not on the first of a month', () => {
    expect([say('一日', 'おき'), say('1日', '目'), say('1日', 'に')]).toEqual(['いち|にち', 'いち|にち', null])
  })

  it('gives nothing for a counter or a number that it does not know', () => {
    expect([say('3％'), say('1895年'), readNumber('二三', '日', '')]).toEqual([null, null, null])
  })
})
