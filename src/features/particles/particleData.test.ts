import { describe, expect, it } from 'vitest'
import stored from '@/data/particle-sentences.json'
import { rubyParts, sentenceFurigana } from '@/engine'
import { particleMarks, PARTICLES, particleProblems, parseParticleFile, patternsUsingParticle, type Particle } from './particleData'

const FILE = `---
particle: に
romaji: ni
level: N5
gloss: marks a point
uses:
  - title: Where you go
    structure: Place + に + 行く
    match: に行
    examples:
      - { ja: 駅に行く。, en: I go to the station., source: site }
      - { ja: 店に行った。, en: I went to the shop., source: tatoeba, id: 1 }
      - { ja: 京都に行きます。, en: I will go to Kyoto., source: tatoeba, id: 2 }
---

A note.
`

const good = (): Particle => parseParticleFile('ni', FILE)

describe('the Particle library (issue #97)', () => {
  it('has no problems, and sorts the Particles by JLPT Level', () => {
    expect(PARTICLES.map((p) => p.particle)).toEqual(['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'より', 'や', 'か', 'ね', 'よ', 'だけ', 'しか', 'くらい', 'など', 'ばかり', 'ほど', 'でも', 'さえ', 'こそ'])
    expect(particleProblems(PARTICLES)).toEqual([])
  })

  it('adds the Tatoeba sentences to each use', () => {
    const ni = PARTICLES.find((p) => p.slug === 'ni')!
    expect(ni.uses.every((use) => use.examples.some((s) => s.source === 'tatoeba' && s.id))).toBe(true)
  })

  it('accepts a complete Particle', () => {
    expect(particleProblems([good()])).toEqual([])
  })

  it('reports broken content', () => {
    const p = good()
    p.gloss = ''
    p.level = 'N9' as Particle['level']
    p.uses.push({ title: '', structure: 'Noun + に', match: '(', examples: [{ ja: '', en: 'x', source: 'site' }] })
    p.uses[0].examples[0].ja = '駅へ行く。'
    expect(particleProblems([p, good()])).toEqual([
      'ni: no gloss',
      'ni: invalid JLPT Level "N9"',
      'ni: use 1: the match does not find the Example Sentence "駅へ行く。"',
      'ni: use 2: no title',
      'ni: use 2: the match "(" is not a valid regular expression',
      'ni: use 2: 1 Example Sentences, fewer than 3',
      'ni: use 2: an Example Sentence with no Japanese or no English: ""',
      'ni: duplicate slug',
    ])
    expect(particleProblems([{ ...good(), particle: 'ぞ' }])).toContain('ni: "ぞ" is not a core Particle, so no structure block links to it')
  })
})

describe('particleMarks (issues #97 and #199)', () => {
  const use = (match: string, structure = 'Place + に + Verb') => ({ match, structure })

  it('marks the Particle inside the match of the use', () => {
    // The に of にわとり is not the Particle; the match finds the right one.
    expect(particleMarks('に', use('に行'), 'にわとりが庭に行く')).toEqual([[6, 7]])
    expect(particleMarks('に', use('に行'), '庭で遊ぶ')).toEqual([])
  })

  it('marks both Particles of a structure that has the Particle twice', () => {
    expect(particleMarks('も', use('猫も犬も', 'Noun + も + Noun + も + Sentence'), '猫も犬も好き。')).toEqual([[1, 2], [3, 4]])
  })
})

describe('the Example Sentences of the Particle pages (issue #199)', () => {
  const sentences = PARTICLES.flatMap((p) => p.uses.flatMap((use, i) => use.examples.map((s) => ({ ...s, place: `${p.slug} ${i + 1}`, marks: particleMarks(p.particle, use, s.ja), particle: p.particle }))))
  const marked = ({ ja, marks }: (typeof sentences)[number]) => [0, ...marks.flat()].map((from, i, all) => ja.slice(from, all[i + 1]) + (all[i + 1] === undefined ? '' : i % 2 ? ']' : '[')).join('')
  const furigana = (s: (typeof sentences)[number]) => sentenceFurigana(s.ja, s.kana!, s.marks).map(rubyParts)
  /** Hiragana letters only: a reading can leave out a mark, and has hiragana for katakana. */
  const letters = (text: string) => text.replace(/[ァ-ヴ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[^\p{L}\p{N}ー]/gu, '')

  it('all have a reading in kana and in romaji', () => {
    expect(sentences.length).toBeGreaterThan(250)
    expect(sentences.filter((s) => !s.kana || !s.romaji)).toEqual([])
    // A comma in the YAML of a sentence must not cut its romaji.
    expect(sentences.filter((s) => !/[.?!]$/.test(s.romaji!)).map((s) => s.romaji)).toEqual([])
  })

  it('mark the Particle, and not the same kana inside a word', () => {
    expect(sentences.filter((s) => !s.marks.length || s.marks.some((mark) => s.ja.slice(...mark) !== s.particle)).map((s) => s.ja)).toEqual([])
    const text = sentences.map(marked)
    // Sentences where the same kana stands before or after the Particle too.
    for (const sentence of ['息抜きしよう[よ]。', '夏[は]好きだけど、冬[は]嫌い。', '猫[も]犬[も]大好きだよ。', '何の日[か]分かる？', 'どこにいます[か]？', '彼女は彼[に]大金を借りている。']) expect(text).toContain(sentence)
  })

  it('have furigana on every kanji, and on kanji only', () => {
    const parts = sentences.flatMap(furigana).flat()
    expect(parts.filter((p) => (p.ruby ? /[ぁ-ゖァ-ヴ]/.test(p.text) : /\p{sc=Han}/u.test(p.text)))).toEqual([])
    expect(sentences.filter((s) => furigana(s).map((part) => part.map((p) => p.text).join('')).join('') !== s.ja)).toEqual([])
  })

  it('give back the kana reading of the data, except for the readings that are wrong there', () => {
    const inData = new Map(Object.values(stored).flat(2).map((s) => [s.ja, s.kana]))
    const corrected = sentences.flatMap((s) => {
      const reading = letters(furigana(s).flat().map((p) => p.ruby ?? p.text).join(''))
      return reading === letters(inData.get(s.ja) ?? s.kana!) ? [] : [`${s.ja} ${reading}`]
    })
    expect([...new Set(corrected)].sort()).toEqual([
      'ラムより牛の方が好き。 らむよりぎゅうのほうがすき',
      '一人でできるの？ ひとりでできるの',
      '一人でやれるよ。 ひとりでやれるよ',
      '何でもするから。 なんでもするから',
      '何でも食べます。 なんでもたべます',
      '何の日か分かる？ なんのひかわかる',
      '家にお米や缶詰などストックしてる？ いえにおこめやかんづめなどすとっくしてる',
      '彼は３０歳くらいだ。 かれはさんじゅっさいくらいだ',
      '彼は４０歳くらいです。 かれはよんじゅっさいくらいです',
      '彼女は一人で来た。 かのじょはひとりできた',
      '彼女は１日中泣いてばかりいた。 かのじょはいちにちじゅうないてばかりいた',
      '彼女は９時から働く。 かのじょはくじからはたらく',
      '日曜日でも開いてますか。 にちようびでもあいてますか',
      '私も１７歳です。 わたしもじゅうななさいです',
      '脅かさないでよ。 おどかさないでよ',
      '金は少ししかない。 かねはすこししかない',
      '３分ほどちょうだい。 さんぷんほどちょうだい',
      '３分ほど待ちなさい。 さんぷんほどまちなさい',
      '９時までには戻る。 くじまでにはもどる',
    ])
  })
})

describe('patternsUsingParticle (issue #97)', () => {
  it('finds the Grammar Patterns whose structure has a block for the Particle', () => {
    expect(patternsUsingParticle('の').map((p) => p.slug)).toContain('tame-ni')
    expect(patternsUsingParticle('を').length).toBeGreaterThan(0)
  })
})
