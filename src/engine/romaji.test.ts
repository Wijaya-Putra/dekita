import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { formTable } from './formTable'
import { convertFinalN, convertRomajiAtCursor, romajiToKana } from './romaji'
import type { Rules, WordsMap } from './types'

describe('convertRomajiAtCursor', () => {
  it('converts a single vowel', () => {
    expect(convertRomajiAtCursor('a', 1)).toEqual({ value: 'あ', cursorPos: 1 })
  })

  it('converts a two-letter kana at the cursor', () => {
    expect(convertRomajiAtCursor('ka', 2)).toEqual({ value: 'か', cursorPos: 1 })
  })

  it('prefers the longest match (three letters over two or one)', () => {
    // "kya" should become きゃ, not accidentally split into か + や territory
    expect(convertRomajiAtCursor('kya', 3)).toEqual({ value: 'きゃ', cursorPos: 2 })
  })

  it('builds up a whole word progressively as if typed one character at a time', () => {
    let value = ''
    const romaji = 'wakaranakatta'
    for (const ch of romaji) {
      value += ch
      const result = convertRomajiAtCursor(value, value.length)
      if (result) value = result.value
    }
    expect(value).toBe('わからなかった')
  })

  it('converts "-" to the long-vowel mark ー, in hiragana and katakana mode', () => {
    expect(convertRomajiAtCursor('コ-', 2, ['コートする'])).toEqual({ value: 'コー', cursorPos: 2 })
    expect(convertRomajiAtCursor('こ-', 2)).toEqual({ value: 'こー', cursorPos: 2 })
  })

  it('converts っ for a doubled consonant (checked 2 chars back from the cursor)', () => {
    expect(convertRomajiAtCursor('tta', 2)).toEqual({ value: 'っta', cursorPos: 2 })
  })

  it('converts ん for a trailing n before a consonant', () => {
    expect(convertRomajiAtCursor('nk', 2)).toEqual({ value: 'んk', cursorPos: 2 })
  })

  it('returns null when nothing before the cursor matches', () => {
    expect(convertRomajiAtCursor('わ', 1)).toBeNull()
  })

  it('only touches the text before the cursor, leaving the tail untouched', () => {
    // cursor is after "ka" in "kaXYZ" -> converts to "かXYZ"
    expect(convertRomajiAtCursor('kaXYZ', 2)).toEqual({ value: 'かXYZ', cursorPos: 1 })
  })

  it('replaces mid-string when the cursor is not at the end (not just append-only)', () => {
    // "kaXka" with cursor right after the second "ka" (position 5)
    expect(convertRomajiAtCursor('kaXka', 5)).toEqual({ value: 'kaXか', cursorPos: 4 })
  })

  describe('with the Accepted Answers of a loanword verb (issue #192)', () => {
    it('types katakana where the answer has katakana, and hiragana where it has hiragana', () => {
      expect(convertRomajiAtCursor('ka', 2, ['カバーする'])).toEqual({ value: 'カ', cursorPos: 1 })
      expect(romajiToKana('kontoro-rushitakunakatta', ['コントロールしたくなかった'])).toBe('コントロールしたくなかった')
      expect(romajiToKana('sabotta', ['サボった'])).toBe('サボった')
    })

    it('follows the answer that starts like the typed text', () => {
      const answers = ['おサボりになる', 'サボられる']
      expect(romajiToKana('osaborininaru', answers)).toBe('おサボりになる')
      expect(romajiToKana('saborareru', answers)).toBe('サボられる')
    })

    it('keeps ヴ, which has no hiragana, and converts the small letter after it', () => {
      expect(convertRomajiAtCursor('va', 2, ['ヴァ'])).toEqual({ value: 'ヴァ', cursorPos: 2 })
    })

    it('turns a final "n" into the script of the answer', () => {
      expect(convertFinalN('サボりませn', ['サボりません'])).toBe('サボりません')
      expect(convertFinalN('デザイn', ['デザイン'])).toBe('デザイン')
    })
  })
})

describe('romajiToKana', () => {
  it('turns a whole romaji word into hiragana, as if typed one letter at a time', () => {
    expect(romajiToKana('taberu')).toBe('たべる')
    expect(romajiToKana('benkyou')).toBe('べんきょう')
  })

  it('turns a final "n" into ん, and keeps text that is not romaji', () => {
    expect(romajiToKana('hon')).toBe('ほん')
    expect(romajiToKana('食べる')).toBe('食べる')
  })
})

describe('typing a loanword Word in romaji (issue #192)', () => {
  const ROWS = { '': 'あいうえお', k: 'かきくけこ', s: 'さしすせそ', t: 'たちつてと', n: 'なにぬねの', h: 'はひふへほ', m: 'まみむめも', r: 'らりるれろ', g: 'がぎぐげご', z: 'ざじずぜぞ', d: 'だぢづでど', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', x: 'ぁぃぅぇぉ' }
  const LETTERS: Record<string, string> = { や: 'ya', ゆ: 'yu', よ: 'yo', わ: 'wa', を: 'wo', ん: 'nn', ー: '-', ヴ: 'vu' }
  for (const [consonant, row] of Object.entries(ROWS)) Array.from(row).forEach((kana, i) => (LETTERS[kana] = consonant + 'aiueo'[i]))

  /** What a learner types for a kana text. */
  function letters(kana: string): string {
    return kana
      .replace(/[ァ-ヶ]/g, (c) => (c === 'ヴ' ? c : String.fromCodePoint(c.codePointAt(0)! - 0x60)))
      .replace(/([しち])([ゃゅょ])/g, (_, c, y) => (c === 'し' ? 'sh' : 'ch') + { ゃ: 'a', ゅ: 'u', ょ: 'o' }[y as 'ゃ'])
      .replace(/(.)([ゃゅょ])/g, (_, c, y) => LETTERS[c][0] + { ゃ: 'ya', ゅ: 'yu', ょ: 'yo' }[y as 'ゃ'])
      .replace(/[ぁ-んーヴ]/g, (c) => (c === 'っ' ? c : LETTERS[c]))
      .replace(/っ(.)/g, '$1$1')
  }

  it('gives an Accepted Answer for every Form of every Word with katakana in its reading', () => {
    const failed: string[] = []
    let tried = 0
    for (const [key, word] of Object.entries(wordsData as unknown as WordsMap)) {
      if (!/[ァ-ヶ]/.test(word.reading)) continue
      for (const { form, kana, kanji } of formTable(word, rulesData as unknown as Rules, key)) {
        for (const answer of kana) {
          tried++
          const typed = romajiToKana(letters(answer), [...kana, ...kanji])
          if (typed !== answer) failed.push(`${key}, ${form}: ${answer} became ${typed}`)
        }
      }
    }
    expect(tried).toBeGreaterThan(5000)
    expect(failed).toEqual([])
  })
})
