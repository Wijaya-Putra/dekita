import { beforeAll, describe, expect, it } from 'vitest'
import { buildQuestion, DROP, soundGrid, targetReading, otherReadings } from './build-jlpt.mjs'
import { makeTokenizer } from './reading.mjs'

describe('targetReading (issue #123)', () => {
  it('reads the Form in the sentence from the Word: the kanji keep their reading, the okurigana change', () => {
    expect(targetReading('書く', 'かく', '書いて')).toEqual({ stem: '書', stemReading: 'か', tail: 'いて' })
    expect(targetReading('現像する', 'げんぞうする', '現像して')).toEqual({ stem: '現像', stemReading: 'げんぞう', tail: 'して' })
    expect(targetReading('取り消す', 'とりけす', '取り消した')).toEqual({ stem: '取り消', stemReading: 'とりけ', tail: 'した' })
  })

  it('gives null when the Form does not start with the kanji of the Word, or the Word has no kanji', () => {
    expect(targetReading('書く', 'かく', 'かいて')).toBeNull()
    expect(targetReading('ある', 'ある', 'あった')).toBeNull()
    expect(targetReading('書く', 'かく', '書き込んだ')).toBeNull()
  })
})

describe('soundGrid (issue #123)', () => {
  const FEATURE = /^(adds|removes|drops) (a |the )?(dakuten|handakuten|long vowel|small っ|small ゃゅょ) \(.+ → .*\)$/

  it('makes a 2 × 2 grid of 2 sound changes: each change alone, and both together', () => {
    for (let seed = 0; seed < 30; seed++) {
      const { correct, distractors } = soundGrid('けいかく', '', seed, [])
      expect(correct).toBe('けいかく')
      expect(new Set([correct, ...distractors.map((d) => d.kana)]).size).toBe(4)
      const [a, b, both] = distractors
      expect(a.changes).toHaveLength(1)
      expect(b.changes).toHaveLength(1)
      expect(both.changes).toEqual([...a.changes, ...b.changes])
      for (const change of both.changes) expect(change).toMatch(FEATURE)
    }
  })

  it('changes the sound as the research says: dakuten, handakuten, long vowel, small っ and small ゃゅょ', () => {
    // はし: は → ば or ぱ, し → じ; no long vowel, っ or ゃゅょ fits.
    expect(soundGrid('はし', '', 0, ['ばし', 'ばじ']).distractors).toEqual([
      { kana: 'ぱし', changes: ['adds a handakuten (は → ぱ)'] },
      { kana: 'はじ', changes: ['adds a dakuten (し → じ)'] },
      { kana: 'ぱじ', changes: ['adds a handakuten (は → ぱ)', 'adds a dakuten (し → じ)'] },
    ])
    const changes = (reading) => Array.from({ length: 30 }, (_, seed) => soundGrid(reading, '', seed, []).distractors.flatMap((d) => d.changes)).flat()
    expect(changes('けいかく')).toContain('drops the long vowel (けい → け)')
    expect(changes('しょうかい')).toContain('drops the small ゃゅょ (しょ → そ)')
    expect(changes('がっこう')).toContain('drops the small っ (がっ → が)')
    expect(changes('がくこう')).toContain('adds a small っ (く → っ)')
    expect(changes('ぶんか')).toContain('removes the dakuten (ぶ → ふ)')
    expect(changes('そうこ')).toContain('adds a long vowel (こ → こう)')
  })

  it('never makes a Distractor that is a correct reading of the target', () => {
    const forbidden = ['けいがく', 'けかく']
    for (let seed = 0; seed < 30; seed++) {
      for (const d of soundGrid('けいかく', '', seed, forbidden).distractors) expect(forbidden).not.toContain(d.kana)
    }
  })

  it('keeps the okurigana and changes only the kanji part', () => {
    const { correct, distractors } = soundGrid('はし', 'って', 0, [])
    expect(correct).toBe('はしって')
    for (const d of distractors) expect(d.kana).toMatch(/^..って$/)
  })

  it('adds no long vowel after ん or っ, or before ん, っ or a vowel', () => {
    const all = (reading, tail = '') => Array.from({ length: 30 }, (_, seed) => soundGrid(reading, tail, seed, []).distractors.map((d) => d.kana)).flat()
    expect([...all('けっこん'), ...all('さんぽ'), ...all('おもしろ', 'い')].filter((k) => /[んっ]う|[うい][んっ]|ろうい/.test(k))).toEqual([])
  })

  it('adds no small っ at the end of the kanji part, before the okurigana', () => {
    const all = Array.from({ length: 30 }, (_, seed) => soundGrid('こりつ', 'する', seed, []).distractors.map((d) => d.kana)).flat()
    expect(all.filter((k) => k.includes('っ'))).toEqual([])
  })

  it('adds a small ゃゅょ only in the rows that on-readings use, not た → ちゃ', () => {
    const all = Array.from({ length: 30 }, (_, seed) => soundGrid('たいせつ', '', seed, []).distractors.map((d) => d.kana)).flat()
    expect(all.filter((k) => /ちゃ|ちゅ/.test(k))).toEqual([])
  })

  it('gives null when fewer than 2 places of the reading can change', () => {
    expect(soundGrid('しゃ', '', 0, [])).toBeNull()
    expect(soundGrid('はし', '', 0, ['ばし', 'ぱし', 'はじ'])).toBeNull()
  })
})

describe('buildQuestion (issue #123)', () => {
  let tokenize
  beforeAll(async () => {
    tokenize = await makeTokenizer()
  }, 60_000)

  const STUDY = { key: '勉強', dictionary: '勉強する', reading: 'べんきょうする' }
  const build = (word, ja, blank, extra = {}) =>
    buildQuestion({ word, sentence: { id: 42, ja, blank }, level: 'N5', tokens: tokenize(ja), forbidden: [], easyKanji: new Set(['毎', '日']), ...extra })

  it('marks the target without furigana, and gives furigana to the other kanji above the level', () => {
    const q = build(STUDY, '毎日日本語を勉強した。', '勉強した')
    expect(q.stem.find((p) => p.target)).toEqual({ text: '勉強した', target: true })
    expect(q.stem.map((p) => p.text).join('')).toBe('毎日日本語を勉強した。')
    expect(q.stem.find((p) => p.text.includes('毎日'))?.ruby).toBeUndefined()
    expect(q.stem).toContainEqual({ text: '日本語', ruby: 'にほんご' })
  })

  it('has 4 different hiragana choices, with the reading at the answer index, and explains each Distractor', () => {
    const q = build(STUDY, '毎日日本語を勉強した。', '勉強した')
    expect(q).toMatchObject({ level: 'N5', type: 'kanji-reading', source: 'generated', tatoeba: 42 })
    expect(new Set(q.choices).size).toBe(4)
    expect(q.choices[q.answer]).toBe('べんきょうした')
    expect(q.explanation).toMatch(/^勉強した reads べんきょうした here\./)
    for (const [i, choice] of q.choices.entries()) if (i !== q.answer) expect(q.explanation).toContain(`${choice} `)
  })

  it('words the instruction in the style of the level: kana and spaces at N5, 選びなさい at N1', () => {
    expect(build(STUDY, '毎日日本語を勉強した。', '勉強した').instruction).toBe('＿＿＿の ことばは ひらがなで どう かきますか。1・2・3・4から いちばん いい ものを ひとつ えらんで ください。')
    expect(build(STUDY, '毎日日本語を勉強した。', '勉強した', { level: 'N1' }).instruction).toBe('＿＿＿の言葉の読み方として最もよいものを、1・2・3・4から一つ選びなさい。')
  })

  it('never offers a correct reading of the target as a Distractor', () => {
    for (const forbidden of [['べんきょした'], ['へんきょうした'], ['べんこうした']]) {
      const q = build(STUDY, '毎日日本語を勉強した。', '勉強した', { forbidden })
      expect(q.choices).toHaveLength(4)
      expect(q.choices).not.toContain(forbidden[0])
    }
  })

  it('drops a sentence where kuromoji reads the target another way, or the target is not one whole word', () => {
    expect(build({ key: '上手', dictionary: '上手だ', reading: 'うわてだ' }, '彼は上手だ。', '上手だ')).toEqual({ reason: DROP.reading })
    expect(build(STUDY, '勉強した後で勉強した。', '勉強した')).toEqual({ reason: DROP.twice })
    expect(build({ key: '結婚', dictionary: '結婚する', reading: 'けっこんする' }, '結婚式に出た。', '結婚')).toEqual({ reason: DROP.word })
  })

  it('drops a Word that is not a する verb or な-adjective of 2 or more kanji: the sound grid is for 音読み compounds (research 4.1 A)', () => {
    expect(build({ key: '泳ぐ', dictionary: '泳ぐ', reading: 'およぐ' }, '若いとき、よく泳いだ。', '泳いだ')).toEqual({ reason: DROP.compound })
    expect(build({ key: '面白い', dictionary: '面白い', reading: 'おもしろい' }, 'それは面白い。', '面白い')).toEqual({ reason: DROP.compound })
    expect(build({ key: '出来る', dictionary: '出来る', reading: 'できる' }, '料理が出来る。', '出来る')).toEqual({ reason: DROP.compound })
  })

  it('reads 日本 as にほん and 白髪 as しらが in the furigana, not にっぽん and はくはつ', () => {
    expect(build(STUDY, '日本経済を勉強した。', '勉強した').stem).toContainEqual({ text: '日本', ruby: 'にほん' })
    expect(build(STUDY, '白髪の人が勉強した。', '勉強した').stem).toContainEqual({ text: '白髪', ruby: 'しらが' })
  })

  it('names the question by the dictionary form of the Word', () => {
    expect(build({ ...STUDY, key: '～勉' }, '毎日日本語を勉強した。', '勉強した').id).toBe('n5-kanji-reading-42-勉強する')
  })

  it('drops a Word whose reading is too short for a sound grid', () => {
    expect(build({ key: '無理', dictionary: '無理だ', reading: 'むりだ' }, '無理だよ。', '無理だ')).toEqual({ reason: DROP.grid })
  })
})

describe('otherReadings', () => {
  const entry = (kanji, ...kana) => ({ kanji: [{ text: kanji }], kana: kana.map((text) => ({ text })) })
  const byText = new Map([
    ['大丈夫', [entry('大丈夫', 'だいじょうぶ', 'だいじょぶ'), entry('大丈夫', 'だいじょうふ')]],
    ['修理', [entry('修理', 'しゅうり', 'しゅり', 'すり')]],
    ['辛い', [entry('辛い', 'からい'), entry('辛い', 'つらい')]],
  ])
  it.each([
    [{ group: 'na-adjective', dictionary: '大丈夫だ', reading: 'だいじょうぶだ' }, ['だいじょぶだ', 'だいじょうふだ']],
    [{ group: 'suru', dictionary: '修理する', reading: 'しゅうりする' }, ['しゅりする', 'すりする']],
    [{ group: 'i-adjective', dictionary: '辛い', reading: 'からい' }, ['つらい']],
  ])('gives the readings that no Distractor can have, because they are right too: %o (issue #184)', (word, expected) => {
    expect(otherReadings(word, byText)).toEqual(expected)
  })
})
