import { describe, expect, it } from 'vitest'
import { changedPart } from './changedPart'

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
