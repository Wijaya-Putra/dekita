import { describe, expect, it } from 'vitest'
import { buildWords, isPhrase, takesSa } from './build-words.mjs'

let nextId = 1
const sense = (pos, gloss = 'to gloss', misc = [], { kanji = ['*'], kana = ['*'] } = {}) => ({ partOfSpeech: pos, misc, gloss: [{ text: gloss }], appliesToKanji: kanji, appliesToKana: kana })
const entry = (kanji, kana, senses, { common = false, kanjiTags = [] } = {}) => ({
  id: String(nextId++),
  kanji: kanji.map((text) => ({ text, common, tags: kanjiTags })),
  kana: kana.map((text) => ({ text, common, tags: [], appliesToKanji: ['*'] })),
  sense: senses,
})

const entries = [
  entry(['開く'], ['あく'], [sense(['v5k', 'vi'], 'to open')], { common: true }),
  entry(['開く'], ['ひらく'], [sense(['v5k', 'vt'], 'to open (a book)'), sense(['v5k', 'vi'], 'to bloom'), sense(['v5k'], 'to open (old)', ['arch'])], { common: true }),
  entry(['勉強'], ['べんきょう'], [sense(['n', 'vs'], 'study')], { common: true }),
  entry(['安心'], ['あんしん'], [sense(['n', 'vs', 'adj-na'], 'relief')]),
  entry(['古る'], ['ふる'], [sense(['v5r'], 'to be old', ['arch'])]),
  entry(['持って来る'], ['もってくる'], [sense(['vk'], 'to bring')]),
  entry(['稀る'], ['まれる'], [sense(['v1'], 'to be rare')], { kanjiTags: ['rK'] }),
]
const curated = {
  開く: { group: 'godan', dictionary: '開く', reading: 'あく', meaning: 'to open', word: '開く', tags: [] },
}

const run = (previous = {}) => buildWords({ entries, curated, previous, suruMeanings: { 勉強: 'to study' } })

describe('takesSa: an い-adjective that needs さ before そう (issue #178)', () => {
  const adjective = (...kanji) => entry(kanji, ['x'], [sense(['adj-i'])])

  it('is true when ない is the word 無い, or よい the word 良い', () => {
    expect(takesSa(adjective('仕方がない', '仕方が無い'), '仕方がない')).toBe(true)
    expect(takesSa(adjective('程良い', '程よい'), '程よい')).toBe(true)
    // JMdict has no spelling with 無い here, but ない stands after a particle.
    expect(takesSa(adjective('意気地のない'), '意気地のない')).toBe(true)
  })

  it('is false when ない is only the ending of the adjective', () => {
    expect(takesSa(adjective('少ない'), '少ない')).toBe(false)
    expect(takesSa(adjective('危ない'), '危ない')).toBe(false)
    expect(takesSa(adjective('高い'), '高い')).toBe(false)
  })

  it('sets sasou on the new Words and on the curated Words', () => {
    const list = [adjective('仕方ない', '仕方無い'), adjective('少ない'), entry(['申し訳ない', '申し訳無い'], ['もうしわけない'], [sense(['adj-i'])])]
    const own = { 申し訳ない: { group: 'i-adjective', dictionary: '申し訳ない', reading: 'もうしわけない', meaning: 'inexcusable', word: '申し訳ない', tags: [] } }
    const { words, curatedSasou } = buildWords({ entries: list, curated: own, previous: {}, suruMeanings: {} })
    expect([words['仕方ない'].sasou, words['少ない'].sasou]).toEqual([true, undefined])
    expect([...curatedSasou]).toEqual(['申し訳ない'])
  })
})

describe('isPhrase: a verb phrase, so お〜になる does not fit (issue #180)', () => {
  it('is true when JMdict tags each sense as an expression, or a particle stands after a noun', () => {
    expect(isPhrase([sense(['exp', 'v5t'])], '役に立つ')).toBe(true)
    expect(isPhrase([sense(['v5u'])], '間に合う')).toBe(true)
    expect(isPhrase([sense(['v5m'])], '身を慎む')).toBe(true)
  })

  it('is false for one verb, also when a verb stem ends in に or で, or when one sense is an expression', () => {
    expect(isPhrase([sense(['v1'])], '死に絶える')).toBe(false)
    expect(isPhrase([sense(['v1'])], '撫で上げる')).toBe(false)
    expect(isPhrase([sense(['v5u']), sense(['exp', 'v5u'])], '違う')).toBe(false)
  })

  it('sets phrase on the new Words and on the curated Words, only for godan and ichidan', () => {
    const list = [entry(['風邪をひく'], ['かぜをひく'], [sense(['exp', 'v5k'])]), entry(['引く'], ['ひく'], [sense(['v5k'])]), entry(['気に入る'], ['きにいる'], [sense(['exp', 'v5r'])]), entry(['気が強い'], ['きがつよい'], [sense(['exp', 'adj-i'])])]
    const own = { 気に入る: { group: 'godan', dictionary: '気に入る', reading: 'きにいる', meaning: 'to like', word: '気に入る', tags: [] } }
    const { words, curatedPhrase } = buildWords({ entries: list, curated: own, previous: {}, suruMeanings: {} })
    expect([words['風邪をひく'].phrase, words['引く'].phrase, words['気が強い'].phrase]).toEqual([true, undefined, undefined])
    expect([...curatedPhrase]).toEqual(['気に入る'])
  })
})

describe('buildWords', () => {
  it('gives the same output for the same input', () => {
    expect(JSON.stringify(run())).toBe(JSON.stringify(run()))
  })

  it('makes a Word for every supported Verb Group of an entry', () => {
    const { words } = run()
    expect(words['勉強']).toMatchObject({ group: 'suru', dictionary: '勉強する', reading: 'べんきょうする', word: '勉強', meaning: 'to study', common: true })
    expect(words['安心']).toMatchObject({ group: 'suru', dictionary: '安心する', common: false })
    expect(words['安心だ']).toMatchObject({ group: 'na-adjective', dictionary: '安心だ', reading: 'あんしんだ', meaning: 'relief' })
  })

  it('leaves a curated Word to the curated data and reports whether it is a Common Word', () => {
    const { words, curatedCommon } = run()
    expect(curatedCommon).toEqual({ 開く: true })
    expect(Object.values(words).filter((w) => w.reading === 'あく')).toEqual([])
  })

  it('puts the reading in the key of a new Word whose spelling is already a key', () => {
    const { words, collisions } = run()
    expect(words['開く(ひらく)']).toMatchObject({ group: 'godan', reading: 'ひらく', meaning: 'to open (a book)' })
    expect(collisions).toEqual([{ key: '開く', newKey: '開く(ひらく)' }])
  })

  it('records the key of a JMdict Word that a curated Word takes over, so that its old link still works (issue #180)', () => {
    const previous = run().words
    expect(run(previous).moved).toEqual({})
    const own = { ...curated, ひらく: { group: 'godan', dictionary: '開く', reading: 'ひらく', meaning: 'to open (a book)', word: 'ひらく', tags: [] } }
    const next = buildWords({ entries, curated: own, previous, suruMeanings: {} })
    expect(next.moved).toEqual({ '開く(ひらく)': 'ひらく' })
    // The next run starts from the output without that key, and must not forget it.
    expect(buildWords({ entries, curated: own, previous: next.words, moved: next.moved, suruMeanings: {} }).moved).toEqual({ '開く(ひらく)': 'ひらく' })
  })

  it('puts an adjective that ends in いい in the Verb Group of いい, not in the い-adjectives (issue #180)', () => {
    const { words } = buildWords({ entries: [entry(['見っともいい'], ['みっともいい'], [sense(['adj-i'])]), entry(['良い'], ['よい'], [sense(['adj-i'])])], curated: {}, previous: {}, suruMeanings: {} })
    expect(words['見っともいい'].group).toBe('ii')
    expect(words['良い'].group).toBe('i-adjective')
  })

  it('skips and reports archaic Words and unsupported Verb Groups', () => {
    const { words, skipped } = run()
    expect(Object.keys(words)).not.toContain('古る')
    expect(Object.keys(words)).not.toContain('持って来る')
    expect(skipped.map((s) => [s.text, s.reason])).toEqual([
      ['古る', 'archaic, obsolete or rare'],
      ['持って来る', 'Verb Group not supported for a new Word: vk'],
    ])
  })

  it('uses the kana spelling when every kanji spelling is rare', () => {
    expect(run().words['まれる']).toMatchObject({ group: 'ichidan', dictionary: 'まれる', word: 'まれる' })
  })

  it('keeps every meaning of a Word for the Dictionary, one string per JMdict sense, without archaic senses', () => {
    const { meanings } = run()
    expect(meanings['開く(ひらく)']).toEqual(['to open (a book)', 'to bloom'])
    // A curated Word gets the meanings of its JMdict match too.
    expect(meanings['開く']).toEqual(['to open'])
    expect(meanings['安心だ']).toEqual(['relief'])
  })

  it('leaves out a meaning that JMdict gives only to another kanji or reading: 登る is not "to be promoted" (issue #180)', () => {
    const climb = entry(['上る', '登る'], ['のぼる'], [sense(['v5r'], 'to climb'), sense(['v5r'], 'to be promoted', [], { kanji: ['上る'] })])
    const avoid = entry(['避ける'], ['さける', 'よける'], [sense(['v1'], 'to avoid'), sense(['v1'], 'to put aside', [], { kana: ['よける'] })])
    const word = (group, dictionary, reading) => ({ group, dictionary, reading, meaning: 'x', word: dictionary, tags: [] })
    const own = { 登る: word('godan', '登る', 'のぼる') }
    const { meanings } = buildWords({ entries: [climb, avoid], curated: own, previous: {}, suruMeanings: {} })
    expect(meanings).toEqual({ 登る: ['to climb'], 避ける: ['to avoid'] })
  })

  it('never changes the key of a Word from the previous output', () => {
    const first = run().words
    const id = first['勉強'].jmdict
    const { words } = run({ 勉強X: { ...first['勉強'], jmdict: id } })
    expect(words['勉強X']).toMatchObject({ jmdict: id, group: 'suru' })
    expect(words['勉強']).toBeUndefined()
  })
})
