import { describe, expect, it } from 'vitest'
import { formationAlternatives } from './formation'
import { grammarPattern, structureRows } from './grammarData'

const rowsOf = (slug: string) => structureRows(grammarPattern(slug)!.formation).map((row) => row.map((b) => b.text).join(' + '))

describe('the alternatives of a formation (issue #200)', () => {
  it('gives every alternative the shared ending, and keeps the な, の or いる of one word type in its own row', () => {
    expect(rowsOf('uchi-ni')).toEqual([
      'Verb dictionary form + うちに',
      'Verb te-form + いる + うちに',
      'Verb nai-form + うちに',
      'i-adjective + うちに',
      'na-adjective + な + うちに',
      'Noun + の + うちに',
    ])
  })

  it.each<[string, string, string[]]>([
    ['だ and だった', 'Verb-ta / Noun + だ / Noun + だった + っけ', ['Verb-ta + っけ', 'Noun + だ + っけ', 'Noun + だった + っけ']],
    ['という', 'Verb-plain / na-Adj + な / Noun + という + わけだ', ['Verb-plain + わけだ', 'na-Adj + な + わけだ', 'Noun + という + わけだ']],
    ['the て and で of an adjective', 'Verb-te / i-Adj-ku + て / na-Adj + で + たまらない', ['Verb-te + たまらない', 'i-Adj-ku + て + たまらない', 'na-Adj + で + たまらない']],
    ['ない and でない', 'Verb-nai / i-Adj-ku + ない / na-Adj + でない + ことはない', ['Verb-nai + ことはない', 'i-Adj-ku + ない + ことはない', 'na-Adj + でない + ことはない']],
  ])('keeps %s in the row of its word type', (_, formation, rows) => {
    expect(formationAlternatives(formation)).toEqual(rows)
  })

  it('gives every alternative the shared words before the slot', () => {
    expect(formationAlternatives('まるで + Verb-plain / Noun + の + ようだ')).toEqual(['まるで + Verb-plain + ようだ', 'まるで + Noun + の + ようだ'])
    expect(formationAlternatives('Question word + … + Verb-plain / i-Adj / na-Adj + な + ことか')).toEqual([
      'Question word + … + Verb-plain + ことか',
      'Question word + … + i-Adj + ことか',
      'Question word + … + na-Adj + な + ことか',
    ])
    expect(formationAlternatives('Noun + ほど + i-Adj / na-Adj + な + Noun + はない')).toEqual(['Noun + ほど + i-Adj + Noun + はない', 'Noun + ほど + na-Adj + な + Noun + はない'])
  })

  it('adds nothing to an alternative that is complete', () => {
    const complete = [
      ['Verb-te', 'i-Adj stem + くて', 'na-Adj + で', 'Noun + で'],
      ['Verb-ba', 'i-Adj stem + ければ', 'na-Adj + なら', 'Noun + なら'],
      ['Verb-dict (Group 1: final u → e)', 'Verb-stem + ろ (Group 2)'],
      ['あまり + Verb-nai', 'あまり + i-Adj-ku + ない'],
      ['Verb-dict + 始末だ', 'この + 始末だ'],
    ]
    for (const alternatives of complete) expect(formationAlternatives(alternatives.join(' / '))).toEqual(alternatives)
  })

  it('starts a new shared ending after each alternative that writes one', () => {
    expect(formationAlternatives('Noun / Verb-dict + に至る / Noun / Verb-dict + に至って')).toEqual(['Noun + に至る', 'Verb-dict + に至る', 'Noun + に至って', 'Verb-dict + に至って'])
  })
})
