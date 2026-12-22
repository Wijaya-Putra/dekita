import { describe, expect, it } from 'vitest'
import words from '../data/words.json'
import { candidatesFor, checkWord, indexEntries, suruMeaning } from './check-words.mjs'

const entry = (kanji, kana, pos, kanjiTags = []) => ({
  kanji: kanji.map((text) => ({ text, tags: kanjiTags })),
  kana: kana.map((text) => ({ text, tags: [] })),
  sense: [{ partOfSpeech: pos, gloss: [{ text: 'gloss' }] }],
})
const word = (group, dictionary, reading) => ({ group, dictionary, reading, meaning: '', tags: [group] })

const byText = indexEntries([
  entry(['帰る'], ['かえる'], ['v5r']),
  entry(['変える'], ['かえる'], ['v1']),
  entry(['勉強'], ['べんきょう'], ['n', 'vs']),
  entry(['静か'], ['しずか'], ['adj-na']),
  entry(['詰まる', '詰る'], ['つまる'], ['v5r'], []),
  entry(['要る'], ['いる'], ['v5r']),
  entry(['居る'], ['いる'], ['v1']),
])
// 詰る is search-only (sK) in JMdict.
byText.get('詰る')[0].kanji[1].tags = ['sK']

describe('checkWord', () => {
  it('keeps a Word whose Verb Group JMdict confirms', () => {
    expect(checkWord('帰る', word('godan', '帰る', 'かえる'), byText)).toMatchObject({ group: 'godan', unverified: false, keyMismatch: false })
    expect(checkWord('勉強', word('suru', '勉強する', 'べんきょうする'), byText)).toMatchObject({ group: 'suru', unverified: false })
    expect(checkWord('静かだ', word('na-adjective', '静かだ', 'しずかだ'), byText)).toMatchObject({ group: 'na-adjective', unverified: false })
  })

  it('corrects the Verb Group when JMdict clearly gives another one', () => {
    expect(checkWord('変える', word('godan', '変える', 'かえる'), byText)).toMatchObject({ group: 'ichidan', unverified: false })
  })

  it('marks a Word unverified when JMdict has no match', () => {
    expect(checkWord('無い', word('godan', '無る', 'なる'), byText)).toMatchObject({ group: 'godan', unverified: true })
  })

  it('marks a Word unverified when the JMdict match is ambiguous', () => {
    const result = checkWord('いる', word('i-adjective', 'いる', 'いる'), byText)
    expect(result).toMatchObject({ group: 'i-adjective', unverified: true })
    expect(result.reason).toContain('ambiguous')
  })

  it('never moves a suru Word to another group, because its dictionary form would also change', () => {
    expect(checkWord('帰', word('suru', '帰るする', 'かえるする'), byText).unverified).toBe(true)
  })

  it('reports a key that is only a search-only spelling, without changing the key', () => {
    expect(checkWord('詰る', word('godan', '詰まる', 'つまる'), byText)).toMatchObject({ group: 'godan', unverified: false, keyMismatch: true })
  })
})

describe('candidatesFor', () => {
  it('takes only the entry that a Word names, because くれる is 呉れる and also 暮れる in kana (issue #180)', () => {
    const give = { ...entry(['呉れる'], ['くれる'], ['v1-s']), id: '1' }
    const getDark = { ...entry(['暮れる'], ['くれる'], ['v1']), id: '2' }
    const index = indexEntries([give, getDark])
    expect(candidatesFor(word('ichidan', 'くれる', 'くれる'), index)).toEqual([give, getDark])
    expect(candidatesFor({ ...word('ichidan', 'くれる', 'くれる'), jmdict: '1' }, index)).toEqual([give])
  })

  it('does the same for a な-adjective in kana, because きざ is also the kana of other entries (issue #184)', () => {
    const affected = { ...entry(['気障'], ['きざ'], ['adj-na']), id: '1' }
    const other = { ...entry(['危座'], ['きざ'], ['n']), id: '2' }
    expect(candidatesFor({ ...word('na-adjective', 'きざだ', 'きざだ'), jmdict: '1' }, indexEntries([affected, other]))).toEqual([affected])
  })
})

/** The key has other kanji than the Word, but it is the same verb: JMdict or the 常用漢字表 has no such spelling in normal use, or the two are used alike. */
const OLD_SPELLINGS = [
  '清ます', '具わる', '嘗める', '蒸溜', '断える', '濫用', '係わる', '片寄る', '交替', '煎る', '附属', '慶ぶ', '為る', '因る', '具える', '清む', '殖やす', '馴れる', '馴らす', '在る',
]

describe('data/words.json', () => {
  it('shows the kanji of its key, so that 登る is not 上る and 直る is not 治る (issue #180)', () => {
    const kanjiOf = (text) => text.match(/\p{Script=Han}/gu) ?? []
    const wrong = Object.entries(words).filter(([key, w]) => !key.includes('～') && !OLD_SPELLINGS.includes(key) && kanjiOf(key).length > 0 && kanjiOf(w.dictionary).some((kanji) => !key.includes(kanji)))
    expect(wrong.map(([key, w]) => `${key} shows ${w.dictionary}`)).toEqual([])
  })
})

describe('suruMeaning', () => {
  const nounEntry = entry(['現像'], ['げんぞう'], ['n', 'vs'])
  const verbEntry = { ...entry(['対'], ['たい'], ['n', 'vs']), sense: [
    { partOfSpeech: ['prt'], gloss: [{ text: 'to (e.g. score of 4 to 2)' }] },
    { partOfSpeech: ['vs-s'], gloss: [{ text: 'to face (each other)' }] },
  ] }

  it('uses the written meaning first', () => {
    expect(suruMeaning('現像', [nounEntry], { 現像: 'to develop (film)' })).toBe('to develop (film)')
  })

  it('else uses a "to ..." gloss from a suru sense only', () => {
    expect(suruMeaning('対', [verbEntry], {})).toBe('to face (each other)')
  })

  it('gives null when JMdict has only a noun gloss and no meaning is written', () => {
    expect(suruMeaning('現像', [nounEntry], {})).toBeNull()
  })
})
