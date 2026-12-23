import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS, flattenPassage, startSession, type JlptQuestion, type QuestionSpec } from '@/engine'
import { loadJlptLevel } from './jlptContent'
import { PracticeScreen } from './PracticeApp'
import { useQuizEngine } from './useQuizEngine'

/** The Practice page without the Next.js router. */
function Practice() {
  return <PracticeScreen {...useQuizEngine('')} />
}

const QUESTION: JlptQuestion = {
  id: 'n5-kanji-reading-1-勉強',
  level: 'N5',
  type: 'kanji-reading',
  instruction: '＿＿＿の ことばは ひらがなで どう かきますか。',
  stem: [{ text: '毎日' }, { text: '日本語', ruby: 'にほんご' }, { text: 'を' }, { text: '勉強した', target: true }, { text: '。' }],
  choices: ['べんきょした', 'べんきょうした', 'へんきょした', 'へんきょうした'],
  answer: 1,
  explanation: '勉強した reads べんきょうした here. べんきょした drops the long vowel (きょう → きょ).',
  source: 'generated',
  tatoeba: 1,
}
const spec = (q: JlptQuestion): QuestionSpec => ({ id: q.id, entry: q.type, transformation: { from: 'jlpt', to: 'jlpt', phrase: 'jlpt', type: 'jlpt', from_tags: [], to_tags: [], tags: [] }, jlpt: q })

/** Opens the Practice page on a saved JLPT Drill with these questions. */
function openDrill(questions: JlptQuestion[]) {
  localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, jlpt_drill: true } }))
  localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession(questions.map(spec))))
  render(<Practice />)
}

const choiceButtons = () => within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button')
const pick = (text: string) => fireEvent.click(choiceButtons().find((b) => b.textContent!.slice(1) === text)!)

const result = () => screen.getAllByRole('status').at(-1)!
const why = () => screen.getByRole('region', { name: 'Why' })
/** The furigana and the text under it, such as 読=よ. */
const furigana = (element: Element) => [...element.querySelectorAll('ruby')].map((r) => `${r.firstChild!.textContent}=${r.querySelector('rt')!.textContent}`)

/** Waits until the level is loaded and "To draw from" shows this count. */
const drawFrom = (count: RegExp) => screen.findByText(count, { selector: '[aria-live]' }, { timeout: 10_000 })

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('the JLPT Drill setup (issue #123)', () => {
  it('offers the JLPT Drill with a level, the sections that have content and their question types, all on', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    expect(within(screen.getByRole('radiogroup', { name: 'Level' })).getAllByRole('radio').map((b) => b.textContent)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1'])
    expect(within(screen.getByRole('radiogroup', { name: 'Section' })).getAllByRole('radio').map((b) => b.textContent)).toEqual(['Vocabulary 文字・語彙', 'Grammar 文法', 'Reading 読解'])
    const type = await screen.findByRole('checkbox', { name: 'Kanji reading 漢字読み' }, { timeout: 10_000 })
    expect(type).toHaveAttribute('data-state', 'checked')
    expect(screen.getByRole('checkbox', { name: 'Kanji writing 表記' })).toHaveAttribute('data-state', 'checked')
    expect(screen.queryByRole('radiogroup', { name: 'Answer Style' })).not.toBeInTheDocument()

    // 文脈規定 (issue #128) and 言い換え類義 (issue #129) have other instructions: turned off, so the first question reads or writes a kanji.
    fireEvent.click(screen.getByRole('checkbox', { name: 'Word in context 文脈規定' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Paraphrase 言い換え類義' }))
    fireEvent.click(screen.getByRole('radio', { name: 'N3' }))
    expect(screen.getByRole('radio', { name: 'N3' })).toBeChecked()
    await drawFrom(/^[1-9]/)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByTestId('jlpt-instruction')).toHaveTextContent(/読み方|漢字で書く/)
    expect(choiceButtons()).toHaveLength(4)
  })

  it('offers 表記 at N5–N2 but not at N1, where the real test has no 表記 (issue #124)', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    await screen.findByRole('checkbox', { name: 'Kanji writing 表記' }, { timeout: 10_000 })
    fireEvent.click(screen.getByRole('radio', { name: 'N1' }))
    await drawFrom(/^[1-9]/)
    expect(screen.getByRole('checkbox', { name: 'Kanji reading 漢字読み' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Kanji writing 表記' })).not.toBeInTheDocument()
  })

  it('offers 文法形式の判断 in the Grammar section at each level (issue #125)', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      fireEvent.click(screen.getByRole('radio', { name: level }))
      fireEvent.click(screen.getByRole('radio', { name: 'Grammar 文法' }))
      expect(await screen.findByRole('checkbox', { name: 'Grammar form 文法形式の判断' }, { timeout: 10_000 })).toHaveAttribute('data-state', 'checked')
    }
    // The Grammar section also has 文の組み立て (issue #126): turned off, so the first question is always 文法形式の判断.
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sentence building ★ 文の組み立て' }))
    await drawFrom(/^[1-9]/)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByTestId('jlpt-instruction')).toHaveTextContent(/（\s*）に入れる/)
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent(/（\s*）/)
    expect(choiceButtons()).toHaveLength(4)
  })

  it('offers 文の組み立て at each level and shows 4 blank slots, one with the ★ (issue #126)', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Grammar 文法' }))
    for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      fireEvent.click(screen.getByRole('radio', { name: level }))
      expect(await screen.findByRole('checkbox', { name: 'Sentence building ★ 文の組み立て' }, { timeout: 10_000 })).toHaveAttribute('data-state', 'checked')
    }
    fireEvent.click(screen.getByRole('checkbox', { name: 'Grammar form 文法形式の判断' }))
    await drawFrom(/^[1-9]/)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByTestId('jlpt-instruction')).toHaveTextContent('★')
    const slots = screen.getByTestId('jlpt-stem').querySelectorAll('[data-slot]')
    expect(slots).toHaveLength(4)
    expect([...slots].filter((s) => s.textContent === '★')).toHaveLength(1)
    expect(choiceButtons()).toHaveLength(4)
  })

  it('offers 文脈規定 in the Vocabulary section at each level, with the （　） instruction (issue #128)', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      fireEvent.click(screen.getByRole('radio', { name: level }))
      expect(await screen.findByRole('checkbox', { name: 'Word in context 文脈規定' }, { timeout: 10_000 })).toHaveAttribute('data-state', 'checked')
    }
    // At N1 the Vocabulary section has 漢字読み, 文脈規定 and 言い換え類義: with the other 2 off, the drill is 文脈規定 only.
    fireEvent.click(screen.getByRole('checkbox', { name: 'Kanji reading 漢字読み' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Paraphrase 言い換え類義' }))
    await drawFrom(/^[1-9]/)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByTestId('jlpt-instruction')).toHaveTextContent(/（\s*）に入れる/)
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent(/（\s*）/)
    expect(choiceButtons()).toHaveLength(4)
  })

  it('offers 言い換え類義 in the Vocabulary section at each level, with the ＿＿＿ instruction and an underlined target (issue #129)', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      fireEvent.click(screen.getByRole('radio', { name: level }))
      expect(await screen.findByRole('checkbox', { name: 'Paraphrase 言い換え類義' }, { timeout: 10_000 })).toHaveAttribute('data-state', 'checked')
    }
    // At N1, with 漢字読み and 文脈規定 off, the drill is 言い換え類義 only.
    fireEvent.click(screen.getByRole('checkbox', { name: 'Kanji reading 漢字読み' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Word in context 文脈規定' }))
    await drawFrom(/^[1-9]/)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByTestId('jlpt-instruction')).toHaveTextContent('意味が最も近いもの')
    expect(screen.getByTestId('jlpt-stem').querySelector('u')).not.toBeNull()
    expect(choiceButtons()).toHaveLength(4)
  })

  it('does not start with every question type turned off', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Kanji reading 漢字読み' }, { timeout: 10_000 }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Kanji writing 表記' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Word in context 文脈規定' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Paraphrase 言い換え類義' }))
    // The level loads lazily; until then Start says that it is still loading.
    await drawFrom(/^0$/)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Select at least one question type')
  })
})

describe('a JLPT Drill question (issue #123)', () => {
  it('shows the instruction and the sentence: the target underlined without furigana, other hard kanji with furigana', () => {
    openDrill([QUESTION])
    expect(screen.getByTestId('jlpt-instruction')).toHaveTextContent(QUESTION.instruction)
    const stem = screen.getByTestId('jlpt-stem')
    expect(stem.querySelector('u')).toHaveTextContent('勉強した')
    expect(stem.querySelector('u rt')).toBeNull()
    expect(furigana(stem)).toEqual(['日本語=にほんご'])
  })

  it('is Japanese in the page, and a screen reader hears where the underlined target starts and ends (issue #194)', () => {
    openDrill([QUESTION])
    const instruction = screen.getByRole('heading', { level: 1 })
    expect(instruction).toHaveAttribute('lang', 'ja')
    expect(instruction).toHaveFocus()
    expect(instruction).toHaveAccessibleDescription(/を\s*underlined:\s*勉強した\s*end of underline\s*。$/)
    expect(screen.getByTestId('jlpt-stem')).toHaveAttribute('lang', 'ja')
  })

  it('marks the answer as correct and explains it and each Distractor, with Next at the bottom', () => {
    openDrill([QUESTION, QUESTION])
    pick('べんきょうした')
    expect(result()).toHaveTextContent(/^Correct$/)
    expect(why()).toHaveTextContent(QUESTION.explanation)
    // The Japanese words of the English explanation.
    expect([...why().querySelectorAll('[lang=ja]')].map((e) => e.textContent)).toEqual(['勉強した', 'べんきょうした', 'べんきょした', 'きょう', 'きょ'])
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
  })

  it('marks a Distractor as wrong and shows the answer; the keys 1–4 pick a choice', () => {
    openDrill([QUESTION])
    fireEvent.keyDown(window, { key: '1' })
    expect(result()).toHaveTextContent('Accepted Answer: べんきょうした')
    expect(choiceButtons()[0]).toHaveTextContent(/Your answer$/)
    expect(choiceButtons()[1]).toHaveTextContent(/Accepted Answer$/)
  })

  it('ends on the score screen after the last question', () => {
    openDrill([QUESTION])
    pick('べんきょうした')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.queryByTestId('jlpt-stem')).not.toBeInTheDocument()
  })
})

describe('a 文の組み立て question (issue #126)', () => {
  const slot = (s: 'blank' | 'star') => ({ text: s === 'star' ? '＿★＿' : '＿＿＿', slot: s })
  const BUILDING: JlptQuestion = {
    ...QUESTION,
    id: 'n4-sentence-building-5-bakari',
    type: 'sentence-building',
    instruction: '＿★＿に 入る ものは どれですか。',
    stem: [{ text: '私は' }, slot('blank'), slot('blank'), slot('star'), slot('blank'), { text: '。' }],
    choices: ['ばかりです', 'この', '読み始めた', '本を'],
    order: [1, 3, 2, 0],
    answer: 2,
    choiceParts: [[{ text: 'ばかりです' }], [{ text: 'この' }], [{ text: '読', ruby: 'よ' }, { text: 'み' }, { text: '始', ruby: 'はじ' }, { text: 'めた' }], [{ text: '本', ruby: 'ほん' }, { text: 'を' }]],
  }

  it('shows furigana on a choice with a kanji above the level, and the choice still counts as the answer', () => {
    openDrill([BUILDING])
    const buttons = choiceButtons()
    expect([...buttons[2].querySelectorAll('rt')].map((rt) => rt.textContent)).toEqual(['よ', 'はじ'])
    expect(buttons[1].querySelector('rt')).toBeNull()
    fireEvent.keyDown(window, { key: '3' })
    expect(result()).toHaveTextContent(/^Correct$/)
  })

  it('names its slots for a screen reader, before and after the answer, and shows the Accepted Answer with its furigana (issue #194)', () => {
    openDrill([BUILDING])
    const slots = () => within(screen.getByTestId('jlpt-stem')).getAllByRole('img').map((e) => e.getAttribute('aria-label'))
    expect(slots()).toEqual(['blank', 'blank', '★ blank', 'blank'])
    fireEvent.keyDown(window, { key: '1' })
    expect(slots()).toEqual(['blank', 'blank', '★ blank', 'blank'])
    expect(furigana(result())).toEqual(['読=よ', '始=はじ'])
  })
})

describe('a 文脈規定 question (issue #194)', () => {
  it('names its blank for a screen reader, in the instruction and in the sentence', () => {
    openDrill([{ ...QUESTION, type: 'word-in-context', instruction: '（　）に なにを いれますか。', stem: [{ text: 'まいあさ シャワーを（　　）。' }], choices: ['あびます', 'はいります', 'いれます', 'あらいます'], answer: 0 }])
    expect(within(screen.getByTestId('jlpt-instruction')).getByRole('img', { name: 'blank' })).toBeInTheDocument()
    expect(within(screen.getByTestId('jlpt-stem')).getByRole('img', { name: 'blank' })).toBeInTheDocument()
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('まいあさ シャワーを（ ）。')
  })
})

describe('the notes of a 表記 question (issue #194)', () => {
  const WRITING: JlptQuestion = {
    ...QUESTION,
    id: 'n3-kanji-writing-1-重なる',
    type: 'kanji-writing',
    instruction: '＿＿＿のことばを漢字で書くとき、最もよいものを、1・2・3・4から一つえらびなさい。',
    stem: [{ text: '予定が' }, { text: 'かさなる', target: true }, { text: '。' }],
    choices: ['重なる', '垂なる', '重る', '垂る'],
    answer: 0,
    explanation:
      'かさなる is written 重なる. 垂なる: 垂 (droop) looks like 重. 重る: the okurigana is wrong: 重なる, not 重る. 垂る: 垂 (droop) looks like 重; the okurigana is wrong: 重なる, not 重る.',
  }
  const notes = () => choiceButtons().map((b) => b.textContent!.replace(/^\d|(Your answer, correct|Accepted Answer|Your answer)$/g, ''))

  it('shows after the answer what the Word and each wrong kanji mean, and keeps the full explanation', () => {
    openDrill([WRITING])
    expect(notes()).toEqual(['重なる', '垂なる', '重る', '垂る'])
    pick('重る')
    expect(notes()).toEqual(['重なる重なる means to be piled up', '垂なる垂 means droop', '重るwrong okurigana', '垂る垂 means droop; wrong okurigana'])
    expect(why()).toHaveTextContent(WRITING.explanation)
  })

  it('takes the meaning of the Word that the sentence reads, when 2 Words share a spelling', () => {
    openDrill([{ ...WRITING, id: 'n2-kanji-writing-1-辛い', choices: ['辛い', '宰い', '幸い', '章い'], explanation: 'つらい is written 辛い. 宰い: 宰 (supervise) looks like 辛. 幸い: 幸 (happiness) looks like 辛. 章い: 章 (badge) looks like 辛.' }])
    pick('辛い')
    expect(notes()[0]).toBe('辛い辛い means painful')
  })

  it('the other types show no notes', () => {
    openDrill([QUESTION])
    pick('べんきょした')
    expect(notes()).toEqual(QUESTION.choices)
  })
})

describe('the Reading short passages (issue #130)', () => {
  it('offers 内容理解（短文） in the Reading section at each level, and counts passages, not questions', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'JLPT Drill' }))
    for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      fireEvent.click(screen.getByRole('radio', { name: level }))
      fireEvent.click(await screen.findByRole('radio', { name: 'Reading 読解' }, { timeout: 10_000 }))
      expect(await screen.findByRole('checkbox', { name: 'Short passages 内容理解（短文）' }, { timeout: 10_000 })).toHaveAttribute('data-state', 'checked')
      // 内容理解（中文） (issue #131) too.
      expect(screen.getByRole('checkbox', { name: 'Mid passages 内容理解（中文）' })).toHaveAttribute('data-state', 'checked')
    }
    expect(screen.getByLabelText('Passages')).toBeInTheDocument()
    await drawFrom(/^[1-9]/)
    fireEvent.change(screen.getByLabelText('Passages'), { target: { value: '1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByTestId('jlpt-passage')).toHaveTextContent(/./)
    expect(choiceButtons()).toHaveLength(4)
  })

  const PASSAGE = flattenPassage({
    id: 'n4-short-passage-ai-1',
    level: 'N4',
    type: 'short-passage',
    instruction: 'つぎの文章を読んで、質問に答えてください。',
    passage: [{ text: '①' }, { text: 'このメモ', target: true }, { text: 'を読んだら、' }, { text: '机', ruby: 'つくえ' }, { text: 'の上の本を図書館に返してください。' }],
    source: 'ai',
    questions: [
      { stem: [{ text: '①「このメモ」はだれが読みますか。' }], choices: ['先生', '母', '私', '友だち'], answer: 2, explanation: 'The memo is for the reader.' },
      { stem: [{ text: '本をどこに返しますか。' }], choices: ['図書館', '学校', '家', '店'], answer: 0, explanation: '図書館に返してください.' },
    ],
  })

  it('shows the passage with its underlined part and furigana beside the question, and keeps the passage for its next question', () => {
    openDrill(PASSAGE)
    const passage = screen.getByTestId('jlpt-passage')
    expect(passage.querySelector('u')).toHaveTextContent('このメモ')
    expect(passage.querySelector('rt')).toHaveTextContent('つくえ')
    expect(screen.getByTestId('jlpt-instruction')).toHaveTextContent('つぎの文章を読んで')
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('①「このメモ」はだれが読みますか。')
    pick('私')
    expect(result()).toHaveTextContent(/^Correct$/)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByTestId('jlpt-passage')).toHaveTextContent('図書館に返してください')
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('本をどこに返しますか。')
  })
})

describe('the Reading mid passages (issue #131)', () => {
  const MID = flattenPassage({
    id: 'n3-mid-passage-ai-1',
    level: 'N3',
    type: 'mid-passage',
    instruction: 'つぎの文章を読んで、質問に答えなさい。',
    passage: [{ text: '私の町では、毎年秋に川の掃除をする。' }, { text: '①' }, { text: '初めて参加したとき', target: true }, { text: '、面倒だと思った。' }],
    source: 'ai',
    questions: [
      { stem: [{ text: '①' }, { text: '初めて参加したとき', target: true }, { text: '、どう思ったか。' }], choices: ['楽しい', '面倒だ', 'こわい', 'さびしい'], answer: 1, explanation: 'x' },
      { stem: [{ text: '掃除はいつか。' }], choices: ['春', '夏', '秋', '冬'], answer: 2, explanation: 'x' },
      { stem: [{ text: 'どこを掃除するか。' }], choices: ['川', '山', '駅', '学校'], answer: 0, explanation: 'x' },
    ],
  })
  const answered = () => screen.queryAllByTestId('jlpt-answered').map((el) => el.textContent)

  it('keeps the passage on screen for its 3 questions, shows one question at a time, and collapses each answered question to one line with its answer', () => {
    openDrill(MID)
    expect(screen.getByText('Question 1 of 3')).toBeInTheDocument()
    expect(answered()).toEqual([])

    pick('面倒だ')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByTestId('jlpt-passage')).toHaveTextContent('川の掃除をする')
    expect(screen.getByText('Question 2 of 3')).toBeInTheDocument()
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('掃除はいつか。')
    expect(answered()).toEqual(['① underlined: 初めて参加したとき end of underline 、どう思ったか。Accepted Answer: 面倒だ'])
    expect(answered()[0]).not.toContain('楽しい')

    // A wrong answer still collapses, with the right answer.
    pick('春')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Question 3 of 3')).toBeInTheDocument()
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('どこを掃除するか。')
    expect(answered()).toEqual(['① underlined: 初めて参加したとき end of underline 、どう思ったか。Accepted Answer: 面倒だ', '掃除はいつか。Accepted Answer: 秋'])

    pick('川')
    expect(result()).toHaveTextContent(/^Correct$/)

    // The wrong answer of question 2 brings it back at the end, still labelled as question 2.
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Question 2 of 3')).toBeInTheDocument()
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('掃除はいつか。')
    expect(answered()).toHaveLength(2)
  })
  it('names the passage, keeps it for the next question, and moves to the question, not back to the start of the passage (issue #194)', () => {
    const shown: Element[] = []
    Element.prototype.scrollIntoView = function (this: Element) {
      shown.push(this)
    }
    try {
      openDrill(MID)
      const passage = screen.getByRole('region', { name: 'Passage' })
      const ask = () => screen.getByRole('heading', { level: 1 })
      expect(ask()).toHaveTextContent('どう思ったか。')
      expect(ask()).toHaveFocus()
      expect(ask()).toHaveAccessibleDescription('Question 1 of 3')
      expect(shown.at(-1)).toContainElement(passage)

      pick('面倒だ')
      fireEvent.click(screen.getByRole('button', { name: 'Next' }))
      expect(screen.getByRole('region', { name: 'Passage' })).toBe(passage)
      expect(ask()).toHaveTextContent('掃除はいつか。')
      expect(ask()).toHaveFocus()
      expect(shown.at(-1)).toContainElement(ask())
      expect(shown.at(-1)).not.toContainElement(passage)
    } finally {
      delete (Element.prototype as Partial<Element>).scrollIntoView
    }
  })
  it('counts the questions of the passage, also in a session with only a part of them (issue #194)', async () => {
    const [n5] = (await loadJlptLevel('N5'))['mid-passage']!
    expect(n5.passageSize).toBe(2)
    openDrill([MID[0], MID[2]].map((q) => ({ ...q, passageSize: 3 })))
    expect(screen.getByText('Question 1 of 3')).toBeInTheDocument()
    pick('面倒だ')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Question 3 of 3')).toBeInTheDocument()
  })
})
