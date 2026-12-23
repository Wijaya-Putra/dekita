import { describe, expect, it } from 'vitest'
import { ALL_FORMS } from '@/features/guide/guideData'
import { defaultMatch, grammarFile } from '../../../scripts/import-grammar.mjs'
import { exampleTarget, GRAMMAR_PATTERNS, grammarPattern, libraryProblems, parseGrammarFile, patternsUsingForm, readFormation, structureBlocks, structureRows, type GrammarPattern } from './grammarData'

const good = (): GrammarPattern =>
  parseGrammarFile(
    'te-mo-ii',
    `---
pattern: 〜てもいい
romaji: te mo ii
level: N5
meaning: may
formation: Verb-te + もいい
related: []
examples:
  - { ja: 使ってもいい。, en: You may use it., source: openjlpt }
  - { ja: 来てもいい。, en: You may come., source: site }
  - { ja: 見てもいい。, en: You may look., source: tatoeba, id: 1 }
---

A note.
`,
  )

describe('the Grammar Pattern library', () => {
  it('has no problems', () => {
    expect(GRAMMAR_PATTERNS.length).toBeGreaterThan(0)
    expect(libraryProblems(GRAMMAR_PATTERNS, ALL_FORMS)).toEqual([])
  })

  it('adds the Tatoeba sentences to the OpenJLPT ones, and finds the patterns that use a Form', () => {
    const teMoIi = grammarPattern('te-mo-ii')!
    expect(teMoIi.examples.some((s) => s.source === 'openjlpt')).toBe(true)
    expect(teMoIi.examples.some((s) => s.source === 'tatoeba' && s.id)).toBe(true)
    expect(patternsUsingForm('te-form').map((p) => p.slug)).toContain('te-mo-ii')
  })
})

describe('libraryProblems', () => {
  it('accepts a complete pattern', () => {
    expect(libraryProblems([good()], ALL_FORMS)).toEqual([])
  })

  it.each<[string, (p: GrammarPattern) => void, string]>([
    ['a missing field', (p) => (p.meaning = ''), 'no meaning'],
    ['an unknown Form', (p) => (p.forms = ['flying form']), 'unknown Form "flying form"'],
    ['an unknown formation token', (p) => (p.unknownTokens = ['Verb-zzz']), 'unknown formation token "Verb-zzz"'],
    ['a missing related pattern', (p) => (p.related = ['nope']), 'the related pattern "nope" does not exist'],
    ['an invalid slug', (p) => (p.slug = 'Te Mo Ii'), 'not romaji with hyphens'],
    ['an invalid JLPT Level', (p) => (p.level = 'N6' as never), 'invalid JLPT Level "N6"'],
    ['too few Example Sentences', (p) => (p.examples = p.examples.slice(0, 2)), '2 Example Sentences, fewer than 3'],
    ['a sentence with no source', (p) => (p.examples[0].source = undefined as never), 'with no source'],
    ['a Tatoeba sentence with no id', (p) => delete p.examples[2].id, 'with no source'],
    ['an invalid match', (p) => (p.match = '(('), 'not a valid regular expression'],
    ['a duplicate Example Sentence', (p) => (p.examples[1].ja = p.examples[0].ja), 'a duplicate Example Sentence: "使ってもいい。"'],
  ])('reports %s', (_, breakIt, problem) => {
    const p = good()
    breakIt(p)
    expect(libraryProblems([p], ALL_FORMS).join('\n')).toContain(problem)
  })

  it('reports a duplicate slug', () => {
    expect(libraryProblems([good(), good()], ALL_FORMS)).toContain('te-mo-ii: duplicate slug')
  })
})

describe('readFormation', () => {
  it('splits the alternatives by word type and finds the Forms', () => {
    expect(readFormation('Noun + です / na-Adj + です / i-Adj + です')).toEqual({
      connections: { noun: ['Noun + です'], 'na-adjective': ['na-Adj + です'], 'i-adjective': ['i-Adj + です'] },
      forms: [],
      unknownTokens: [],
    })
    expect(readFormation('Verb-nai stem + なければならない / Verb-ta + ら').forms).toEqual(['negative', 'past'])
    expect(readFormation('Verb-zzz + よ').unknownTokens).toEqual(['Verb-zzz'])
  })

  it('gives the shared ending to each word type, without the の or な that only a Noun or na-Adj needs', () => {
    expect(readFormation('Verb-plain / i-Adj / Noun + でしょう').connections).toEqual({ verb: ['Verb-plain + でしょう'], 'i-adjective': ['i-Adj + でしょう'], noun: ['Noun + でしょう'] })
    expect(readFormation('Verb-dict / Noun + の + 間（に）').connections.verb).toEqual(['Verb-dict + 間（に）'])
    expect(readFormation('まるで + Verb-plain / Noun + の + ようだ').connections.verb).toEqual(['まるで + Verb-plain + ようだ'])
    // Complete alternatives keep their own end: the Noun that the pattern modifies, and 〜さえ〜ば.
    expect(readFormation('Noun + に基づく + Noun / Noun + に基づいた + Noun').connections.noun).toEqual(['Noun + に基づく + Noun', 'Noun + に基づいた + Noun'])
    expect(readFormation('Noun + さえ + Verb-ba / Verb-stem + さえ + すれば').connections.noun).toEqual(['Noun + さえ + Verb-ba'])
  })

  it('takes the word type from the first token, and keeps a part with no token in the alternative before it', () => {
    expect(readFormation('あまり + Verb-nai / あまり + i-Adj-ku + ない').connections).toEqual({ verb: ['あまり + Verb-nai'], 'i-adjective': ['あまり + i-Adj-ku + ない'] })
    expect(readFormation('Noun + に + 行く / 来る / 帰る').connections).toEqual({ noun: ['Noun + に + 行く / 来る / 帰る'] })
    expect(readFormation('これ / それ / あれ').connections).toEqual({ other: ['これ / それ / あれ'] })
    expect(readFormation('この / その / あの / どの + Noun').connections).toEqual({ noun: ['この / その / あの / どの + Noun'] })
  })
})

describe('the forms field', () => {
  it('replaces the Forms from the formation when a pattern is itself a Form', () => {
    const p = parseGrammarFile('passive', '---\nformation: Verb-nai stem + れる\nforms: [passive]\n---\n')
    expect(p.forms).toEqual(['passive'])
    expect(parseGrammarFile('nai', '---\nformation: Verb-nai stem + ない\n---\n').forms).toEqual(['negative'])
  })
})

describe('the import script', () => {
  it('makes a file that reads back as the OpenJLPT entry', () => {
    const entry = { id: 'te-mo-ii', pattern: '〜てもいい', romaji: 'te mo ii', level: 'N5', meaning: 'may', formation: 'Verb-te + もいい', examples: [{ ja: 'a', en: 'b' }], notes: 'A note.' }
    const p = parseGrammarFile('te-mo-ii', grammarFile(entry))
    expect(p).toMatchObject({ pattern: '〜てもいい', level: 'N5', match: 'てもいい', forms: ['te-form'], body: 'A note.', examples: [{ ja: 'a', en: 'b', source: 'openjlpt' }] })
  })

  it('searches Tatoeba for the plain text of a pattern only', () => {
    expect(defaultMatch('〜そうだ（hearsay）')).toBe('そうだ')
    expect(defaultMatch('〜てしまう / 〜ちゃう')).toBe('てしまう')
    expect(defaultMatch('Noun + の')).toBe('')
  })
})

describe('exampleTarget (issue #78)', () => {
  const p = (pattern: string, formation: string) => ({ pattern, formation })

  it('finds the fixed part of the pattern in the sentence', () => {
    const ja = '今日は早く帰ってもいいです。'
    const [start, end] = exampleTarget(p('〜てもいい', 'Verb-te + もいい'), ja)!
    expect(ja.slice(start, end)).toBe('てもいい')
  })

  it('finds a conjugated ending by its longest prefix', () => {
    const ja = '明日は早く起きなければなりません。'
    const [start, end] = exampleTarget(p('〜なければならない', 'Verb-nai stem + なければならない'), ja)!
    expect(ja.slice(start, end)).toBe('なければな')
  })

  it('returns null when no fixed part is in the sentence', () => {
    expect(exampleTarget(p('〜がほしい', 'Noun + がほしい'), '私は本が欲しい。')).toBeNull()
  })

  it('marks most Example Sentences of the library', () => {
    const sentences = GRAMMAR_PATTERNS.flatMap((pattern) => pattern.examples.map((s) => exampleTarget(pattern, s.ja)))
    expect(sentences.filter(Boolean).length / sentences.length).toBeGreaterThan(0.95)
  })
})

describe('structureBlocks (issue #95)', () => {
  it('makes a slot for a token, with the Form of a Verb slot, and a fixed block for the pattern words', () => {
    expect(structureBlocks('Verb-te + もいい')).toEqual([
      { kind: 'slot', text: 'Verb te-form', form: 'te-form' },
      { kind: 'fixed', text: 'もいい' },
    ])
  })

  it('makes a particle block for a part that is exactly a Particle, also when it is optional', () => {
    expect(structureBlocks('Noun + の + ために')).toEqual([
      { kind: 'slot', text: 'Noun' },
      { kind: 'particle', text: 'の' },
      { kind: 'fixed', text: 'ために' },
    ])
    expect(structureBlocks('Noun + (の) + うちに')[1]).toEqual({ kind: 'particle', text: '(の)' })
    expect(structureBlocks('Verb-plain + と思う')[1]).toEqual({ kind: 'fixed', text: 'と思う' })
  })

  it('keeps a " + " inside brackets in one slot, and makes a gap a slot', () => {
    expect(structureBlocks('Noun (number + counter) + おきに')).toEqual([
      { kind: 'slot', text: 'Noun (number + counter)' },
      { kind: 'fixed', text: 'おきに' },
    ])
    expect(structureBlocks('Question word + … + か').map((b) => b.kind)).toEqual(['slot', 'slot', 'particle'])
    expect(structureBlocks('Noun + (particle) + も')[1]).toEqual({ kind: 'slot', text: '(particle)' })
    expect(structureBlocks('Verb-ta + ら ... Verb-ta').map((b) => b.text)).toEqual(['Verb ta-form', 'ら', '…', 'Verb ta-form'])
  })

  it('gives one row for each alternative, with the shared ending', () => {
    expect(structureRows('Verb-dict / Noun + の + 間').map((row) => row.map((b) => b.text))).toEqual([
      ['Verb dictionary form', '間'],
      ['Noun', 'の', '間'],
    ])
  })

  it('gives every Grammar Pattern at least one row, with no empty block and a known Form for each Verb slot', () => {
    for (const p of GRAMMAR_PATTERNS) {
      const rows = structureRows(p.formation)
      expect(rows.length, p.slug).toBeGreaterThan(0)
      for (const block of rows.flat()) {
        expect(block.text.trim(), p.slug).not.toBe('')
        if (block.kind === 'slot' && block.text.startsWith('Verb ')) expect(block.form, `${p.slug}: ${block.text}`).toBeDefined()
      }
    }
  })
})
