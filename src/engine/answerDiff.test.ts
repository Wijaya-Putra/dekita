import { describe, expect, it } from 'vitest'
import { answerDiff } from './answerDiff'

describe('answerDiff (issue #192)', () => {
  it.each([
    ['the ending differs', 'たべます', ['食べた'], ['たべた'], ['たべ', 'ます', '']],
    ['the start differs', 'たべる', ['上る'], ['のぼる'], ['', 'たべ', 'る']],
    ['one kana in the middle differs', 'のみない', ['飲まない'], ['のまない'], ['の', 'み', 'ない']],
    ['nothing is the same', 'みず', ['食べた'], ['たべた'], ['', 'みず', '']],
  ])('removes the shared start and the shared end: %s', (_case, response, kanji, kana, [start, wrong, end]) => {
    expect(answerDiff(response, kanji, kana)).toMatchObject({ start, wrong, end })
  })

  it('compares an answer with kanji with the kanji Accepted Answer', () => {
    expect(answerDiff('飲みない', ['飲まない'], ['のまない'])).toMatchObject({ start: '飲', wrong: 'み', end: 'ない' })
    // A wrong kanji is the wrong part, not the whole answer.
    expect(answerDiff('呑まない', ['飲まない'], ['のまない'])).toMatchObject({ start: '', wrong: '呑', end: 'まない' })
  })

  it('compares a katakana answer with the reading, too', () => {
    expect(answerDiff('サボリない', ['サボらない'], ['サボらない'])).toMatchObject({ start: 'サボ', wrong: 'リ', end: 'ない' })
  })

  it('uses the closest Accepted Answer when there are several', () => {
    // As close to なくて as to ないで: the first one is used.
    expect(answerDiff('たべないて', ['食べなくて', '食べないで'], ['たべなくて', 'たべないで'])).toMatchObject({ start: 'たべな', wrong: 'い', end: 'て' })
    expect(answerDiff('たべないてで', ['食べなくて', '食べないで'], ['たべなくて', 'たべないで'])).toMatchObject({ start: 'たべない', wrong: 'て', end: 'で' })
  })

  it('names the missing part when the answer only left something out, so that the mark has a place', () => {
    expect(answerDiff('はかなかた', ['吐かなかった'], ['はかなかった'])).toEqual({ start: 'はかなか', wrong: '', end: 'た', missing: 'っ' })
  })

  it('does not count a shared letter twice', () => {
    expect(answerDiff('いい', ['いいい'], ['いいい'])).toEqual({ start: 'いい', wrong: '', end: '', missing: 'い' })
    expect(answerDiff('ししない', ['しない'], ['しない'])).toEqual({ start: 'し', wrong: 'し', end: 'ない', missing: '' })
  })

  it('keeps a kanji outside the basic plane whole', () => {
    expect(answerDiff('𠮟ります', ['𠮟った'], ['しかった'])).toMatchObject({ start: '𠮟', wrong: 'ります', end: '' })
  })

  it('compares the English answers of the Meaning Quiz word by word (issue #195)', () => {
    expect(answerDiff('does not eat', ['did not eat'], ['did not eat'])).toEqual({ start: '', wrong: 'does', end: ' not eat', missing: 'did' })
    expect(answerDiff('to drink', ['to eat'], ['to eat'])).toEqual({ start: 'to ', wrong: 'drink', end: '', missing: 'eat' })
  })
})
