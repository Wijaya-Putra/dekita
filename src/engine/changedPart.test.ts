import { describe, expect, it } from 'vitest'
import { changedPart, markedParts, markedReading } from './changedPart'

describe('changedPart (issue #197)', () => {
  it('splits a Form into the start that it keeps and the part that is new', () => {
    expect(changedPart('食べる', '食べない')).toEqual(['食べ', 'ない'])
    expect(changedPart('食べない', '食べなかった')).toEqual(['食べな', 'かった'])
    expect(changedPart('食べた', '食べたら')).toEqual(['食べた', 'ら'])
    expect(changedPart('高い', '高いです')).toEqual(['高い', 'です'])
  })

  it('marks everything after the kept start, also when both Forms have the same end', () => {
    expect(changedPart('食べなかった', '食べませんでした')).toEqual(['食べ', 'ませんでした'])
  })

  it('marks the whole Form when nothing stays', () => {
    expect(changedPart('食べます', '召し上がる')).toEqual(['', '召し上がる'])
  })
})

/** The parts as one text, with each changed part in 【】. */
const show = (parts: { text: string; changed: boolean }[]) => parts.map(({ text, changed }) => (changed ? `【${text}】` : text)).join('')

describe('markedParts (issue #198)', () => {
  it.each([
    ['取る', '取らない', '', '取【らない】'],
    ['ある', 'ない', '', '【ない】'],
    ['取る', 'お取りになる', 'お', '【お】取【りになる】'],
    ['〜る', 'お〜りになる', 'お', '【お】〜【りになる】'],
    ['静かだ', '静かだった', '', '静かだ【った】'],
  ])('marks what changes from %s to %s', (from, to, prefix, marked) => {
    expect(show(markedParts(from, to, prefix))).toBe(marked)
  })
})

describe('markedReading (issue #198)', () => {
  it('marks the reading of a kanji only when it changes', () => {
    const reading = (from: [string, string], to: [string, string]) => show(markedReading({ text: from[0], reading: from[1] }, { text: to[0], reading: to[1] }))
    expect(reading(['来る', 'くる'], ['来ない', 'こない'])).toBe('【こ】ない')
    expect(reading(['来る', 'くる'], ['来れば', 'くれば'])).toBe('くれば')
    expect(reading(['来る', 'くる'], ['いらっしゃる', 'いらっしゃる'])).toBe('いらっしゃる')
    expect(reading(['取る', 'とる'], ['取らない', 'とらない'])).toBe('とらない')
    expect(reading(['勉強する', 'べんきょうする'], ['勉強しない', 'べんきょうしない'])).toBe('べんきょうしない')
  })
})
