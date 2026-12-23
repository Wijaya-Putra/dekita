import { describe, expect, it } from 'vitest'
import { GRAMMAR_PATTERNS, grammarPattern, structureRows, type StructureBlock } from './grammarData'
import { joinedRows, wordSet, type JoinedRow, type RowBlock } from './joinedRows'

const rowsOf = (slug: string) => joinedRows(structureRows(grammarPattern(slug)!.formation))
/** "Verb dictionary form | Verb nai-form + うちに": the choices of one place with " | ", a detail in [ ], a note in { }. */
const show = ({ before, choices, after }: JoinedRow) => {
  const text = (b: RowBlock) => b.text + (b.detail ? `[${b.detail}]` : '') + (b.note ? `{${b.note}}` : '')
  return [...before.map(text), choices.map(text).join(' | '), ...after.map(text)].join(' + ')
}

describe('the joined rows of a Grammar Pattern (issue #202)', () => {
  it('joins the rows that differ only in what the learner fills in first', () => {
    expect(rowsOf('uchi-ni').map(show)).toEqual([
      'Verb dictionary form | Verb nai-form | i-adjective + うちに',
      'Verb te-form + いる + うちに',
      'na-adjective + な + うちに',
      'Noun + の + うちに',
    ])
  })

  it('does not join rows with another ending', () => {
    expect(rowsOf('to-mieru-to-miete').map(show)).toEqual([
      'Verb plain form | i-adjective | na-adjective | Noun + とみえる',
      'Verb plain form | i-adjective | na-adjective | Noun + とみえて',
    ])
    expect(rowsOf('you-ga-you-to').map(show)).toEqual(['Verb volitional + が', 'Verb volitional + と', 'i-adjective stem + かろうが', 'na-adjective | Noun + だろうが'])
  })

  it('joins rows that begin with the same words', () => {
    expect(rowsOf('tatoe-te-mo').map(show)).toEqual(['たとえ + Verb te-form + も', 'たとえ + i-adjective ku-form + ても', 'たとえ + na-adjective | Noun + でも'])
    expect(rowsOf('ka-embedded-question').map(show)).toEqual(['Question word + … + Verb plain form | i-adjective | na-adjective | Noun + か'])
  })

  it('takes a condition out of its block, and keeps what tells which Noun goes in', () => {
    expect(rowsOf('eru-rareru-potential').map(show)).toEqual(['Verb dictionary form{Group 1: final u → e} + る', 'Verb nai stem + られる{Group 2}'])
    expect(rowsOf('bekarazu-bekarazaru').map(show)).toEqual(['Verb dictionary form + べからず', 'Verb dictionary form + べからざる + Noun{する → すべからず}'])
    expect(rowsOf('ageru-kureru-morau').map(show)[0]).toBe('Noun[receiver] + に + Noun + を + あげる')
    expect(rowsOf('mai').map(show)).toEqual(['Verb dictionary form | Verb masu stem{ichidan verbs} + まい'])
    // Kana in brackets is a part that the learner can leave out, not a note.
    expect(rowsOf('yue-ni').map(show)).toEqual(['Noun + (の) + ゆえ(に)', 'Verb plain form | i-adjective + (が) + ゆえ(に)', 'na-adjective + である + がゆえに'])
    expect(rowsOf('ni-atte').map(show)).toEqual(['Noun + にあって(は / も)'])
  })

  it('keeps the brackets of what the learner can leave out (issue #202)', () => {
    expect(rowsOf('ikan-de-ikan-ni-yorazu').map(show)).toEqual(['Noun[(+ の)] + いかんで', 'Noun[(+ の)] + いかんによらず'])
    expect(rowsOf('sura').map(show)).toEqual(['Noun[(+ particle)] + すら'])
    // Every text that loses its brackets in the 526 Grammar Patterns. None of them is optional.
    const taken = GRAMMAR_PATTERNS.flatMap(({ formation }) => joinedRows(structureRows(formation)))
      .flatMap(({ before, choices, after }) => [...before, ...choices, ...after])
      .flatMap(({ detail, note }) => detail ?? note ?? [])
      .filter((text) => !text.startsWith('(') && !text.includes('→'))
    expect([...new Set(taken)].sort()).toEqual([
      'Group 1', 'Group 1; short form される', 'Group 2', 'giver', 'ichidan verbs', 'number + counter', 'plain',
      'potential form', 'potential of the same verb', 'quantity', 'receiver', 'same verb', '一 + counter',
    ])
  })

  it('gives back exactly the rows of the structure for every Grammar Pattern, with every note', () => {
    const whole = ({ detail, note, text, ...rest }: RowBlock): StructureBlock => ({ ...rest, text: [text, detail?.startsWith('(') ? detail : (detail ?? note) && `(${detail ?? note})`].filter(Boolean).join(' ') })
    const sorted = (rows: StructureBlock[][]) => rows.map((row) => JSON.stringify(row, ['kind', 'text', 'form'])).sort()
    for (const { slug, formation } of GRAMMAR_PATTERNS) {
      const rows = structureRows(formation)
      const expanded = joinedRows(rows).flatMap(({ before, choices, after }) => choices.map((choice) => [...before, choice, ...after].map(whole)))
      expect(sorted(expanded), slug).toEqual(sorted(rows))
    }
  })

  it('leaves no two rows that could be joined, and no note inside a block', () => {
    for (const { slug, formation } of GRAMMAR_PATTERNS) {
      const joined = joinedRows(structureRows(formation))
      const endings = joined.filter(({ before, after }) => !before.length && after.length).map(({ after }) => JSON.stringify(after))
      expect(new Set(endings).size, slug).toBe(endings.length)
      for (const { before, choices, after } of joined) for (const { text } of [...before, ...choices, ...after]) expect(text, slug).not.toMatch(/ \(/)
    }
  })
})

describe('a Grammar Pattern that is a set of words (issue #202)', () => {
  it('reads each word and the plain verbs that it stands for', () => {
    expect(wordSet(grammarPattern('sonkeigo')!)).toEqual({
      columns: ['Honorific verbs', 'Use it in place of'],
      words: [
        { word: 'いらっしゃる', use: '行く・来る・いる' },
        { word: '召し上がる', use: '食べる・飲む' },
        { word: 'おっしゃる', use: '言う' },
        { word: 'なさる', use: 'する' },
        { word: 'ご覧になる', use: '見る' },
        { word: 'くださる', use: 'くれる' },
      ],
    })
    expect(wordSet(grammarPattern('kenjougo')!)?.columns[0]).toBe('Humble verbs')
  })

  it('gives each word its own meaning when the Grammar Pattern has one for each', () => {
    expect(wordSet(grammarPattern('kore-sore-are-dore')!)).toEqual({
      columns: ['Japanese', 'Meaning'],
      words: [
        { word: 'これ', use: 'this one' },
        { word: 'それ', use: 'that one (near you)' },
        { word: 'あれ', use: 'that one (over there)' },
        { word: 'どれ', use: 'which one' },
      ],
    })
  })

  it('is only for a structure that has nothing to build', () => {
    expect(GRAMMAR_PATTERNS.filter(wordSet).map((p) => p.slug).sort()).toEqual(['kenjougo', 'koko-soko-asoko-doko', 'kore-sore-are-dore', 'sonkeigo'])
  })
})
