import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS, flattenPassage, startSession, type JlptQuestion, type QuestionSpec } from '@/engine'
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
    expect(stem.querySelector('rt')).toHaveTextContent('にほんご')
  })

  it('marks the answer as correct and explains it and each Distractor, with Next at the bottom', () => {
    openDrill([QUESTION, QUESTION])
    pick('べんきょうした')
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Correct')
    expect(screen.getByRole('complementary', { name: 'Explanation' })).toHaveTextContent('drops the long vowel')
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
  })

  it('marks a Distractor as wrong and shows the answer; the keys 1–4 pick a choice', () => {
    openDrill([QUESTION])
    fireEvent.keyDown(window, { key: '1' })
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Answer: べんきょうした')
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
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Correct')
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
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Correct')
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
    expect(answered()).toEqual(['①初めて参加したとき、どう思ったか。Answer: 面倒だ'])
    expect(answered()[0]).not.toContain('楽しい')

    // A wrong answer still collapses, with the right answer.
    pick('春')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Question 3 of 3')).toBeInTheDocument()
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('どこを掃除するか。')
    expect(answered()).toEqual(['①初めて参加したとき、どう思ったか。Answer: 面倒だ', '掃除はいつか。Answer: 秋'])

    pick('川')
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Correct')

    // The wrong answer of question 2 brings it back at the end, still labelled as question 2.
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Question 2 of 3')).toBeInTheDocument()
    expect(screen.getByTestId('jlpt-stem')).toHaveTextContent('掃除はいつか。')
    expect(answered()).toHaveLength(2)
  })
})
