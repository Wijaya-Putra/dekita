import { act, cleanup, fireEvent, render, renderHook, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS, flattenPassage, startSession, type QuestionSpec } from '@/engine'
import { modeFlags } from './modes'
import { PracticeScreen } from './PracticeApp'
import savedSessions from './savedSessions.json'
import { useQuizEngine } from './useQuizEngine'

beforeEach(() => localStorage.clear())
// Each engine holds the Forms of every Word.
afterEach(cleanup)

describe('the score of a session, and "Practise these again" (issue #195)', () => {
  /** Opens a stored quiz, with one missed, one completed and one or more open questions. */
  function openSaved(mode: keyof typeof savedSessions, version: 'main' | 'redesign') {
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, displayMode: 'kana', flags: { ...DEFAULT_OPTIONS.flags, ...modeFlags(mode) } }))
    localStorage.setItem('conjugationDrillSession', JSON.stringify(savedSessions[mode][version]))
    return renderHook(() => useQuizEngine(''))
  }
  type Current = ReturnType<typeof useQuizEngine>
  const rightAnswer = ({ jlptQuestion: q, particleQuestion, questionData }: Current) => (q ? q.choices[q.answer] : (particleQuestion?.particle ?? questionData!.answerKanji[0]))
  const wrongAnswer = ({ jlptQuestion: q }: Current) => (q ? q.choices[(q.answer + 1) % 4] : 'まちがい')

  // The samples are from before the redesign ("main") and from its first steps, so their log has none of the fields for the score page.
  describe.each(['conjugation', 'meaning', 'particles', 'jlpt'] as const)('%s', (mode) => {
    it.each(['main', 'redesign'] as const)('a quiz saved by %s loads, and practises its missed question again', (version) => {
      const hook = openSaved(mode, version)
      const { queue, log } = savedSessions[mode][version]
      const missed = queue.find((spec) => spec.id === log[0].id)
      expect(hook.result.current.screen).toBe('quiz')
      expect(hook.result.current.session!.log).toHaveLength(2)

      act(() => hook.result.current.endSession())
      expect(hook.result.current.screen).toBe('score')
      const { options } = hook.result.current

      act(() => hook.result.current.practiseAgain())
      expect(hook.result.current.screen).toBe('quiz')
      expect(hook.result.current.session).toEqual({ queue: [missed], masteredCount: 0, totalQuestions: 1, log: [] })
      expect(hook.result.current.options).toEqual(options)
      // The new session is saved like any other.
      expect(JSON.parse(localStorage.getItem('conjugationDrillSession')!).queue).toEqual([missed])

      act(() => hook.result.current.submitAnswer(rightAnswer(hook.result.current)))
      act(() => hook.result.current.proceed())
      expect(hook.result.current.screen).toBe('score')
      expect(hook.result.current.session!.masteredCount).toBe(1)
    })

    it('a quiz saved by main can be finished; a new answer keeps the Accepted Answers in kanji and in kana, and the page that explains the question', () => {
      const hook = openSaved(mode, 'main')
      const open = hook.result.current.session!.queue.length
      act(() => hook.result.current.submitAnswer(wrongAnswer(hook.result.current)))
      const { answerKanji, answerKana, page } = hook.result.current.session!.log.at(-1)!
      expect({ answerKanji, answerKana, page }).toEqual(
        {
          conjugation: { answerKanji: ['食べなかった'], answerKana: ['たべなかった'], page: { href: '/forms/past-negative', name: 'Past negative' } },
          meaning: { answerKanji: ['do not write'], answerKana: ['do not write'], page: { href: '/forms/negative', name: 'Negative' } },
          particles: { answerKanji: ['に'], answerKana: ['に'], page: { href: '/particles/ni', name: 'に' } },
          // "Why" of a JLPT question links to no page.
          jlpt: { answerKanji: ['へやで 本を 読みました。'], answerKana: ['へやで 本を 読みました。'], page: undefined },
        }[mode],
      )
      act(() => hook.result.current.proceed())

      for (let i = 0; i < open; i++) {
        act(() => hook.result.current.submitAnswer(rightAnswer(hook.result.current)))
        act(() => hook.result.current.proceed())
      }
      expect(hook.result.current.screen).toBe('score')
      expect(hook.result.current.session!.masteredCount).toBe(open + 1)
      expect(hook.result.current.history).toHaveLength(open + 1)
    })
  })

  it('a Choice session stays a Choice session, with the same display', () => {
    const hook = renderHook(() => useQuizEngine(''))
    act(() => {
      hook.result.current.setAnswerStyle('choice')
      hook.result.current.setDisplayMode('kana')
      hook.result.current.setNumQuestions('2')
    })
    act(() => hook.result.current.startQuiz())
    const { questionData } = hook.result.current
    act(() => hook.result.current.submitAnswer('__never_matches__'))
    act(() => hook.result.current.endSession())
    act(() => hook.result.current.practiseAgain())
    expect(hook.result.current.questionData!.spec).toEqual(questionData!.spec)
    expect(hook.result.current.questionData!.choices!.length).toBeGreaterThan(1)
    expect(hook.result.current.questionData!.givenWordHtml).not.toMatch(/\p{sc=Han}/u)
    expect(hook.result.current.session!.queue).toHaveLength(1)
  })

  it('questions missed again can be practised again, and nothing happens when there is none', () => {
    const hook = openSaved('particles', 'main')
    act(() => hook.result.current.endSession())
    act(() => hook.result.current.practiseAgain())
    act(() => hook.result.current.submitAnswer('を'))
    act(() => hook.result.current.endSession())
    act(() => hook.result.current.practiseAgain())
    expect(hook.result.current.session!.queue.map((s) => s.id)).toEqual(['wa::81890'])

    act(() => hook.result.current.submitAnswer('は'))
    act(() => hook.result.current.proceed())
    act(() => hook.result.current.practiseAgain())
    expect(hook.result.current.screen).toBe('score')
    expect(hook.result.current.startError).toBeNull()
  })
})

describe('"Practise these again" on the screen (issue #195)', () => {
  /** The Practice page without the Next.js router. */
  function Practice() {
    return <PracticeScreen {...useQuizEngine('')} />
  }
  function openQuiz(mode: 'conjugation' | 'jlpt', specs: QuestionSpec[]) {
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, answerStyle: 'choice', displayMode: 'kanji', flags: { ...DEFAULT_OPTIONS.flags, ...modeFlags(mode) } }))
    localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession(specs)))
    render(<Practice />)
  }
  const choices = () => within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button')
  const pick = (text: string) => fireEvent.click(choices().find((b) => b.textContent!.includes(text))!)
  const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
  const transformation = (from: string, to: string, phrase: string) => ({ from, to, phrase, type: phrase, from_tags: [], to_tags: [], tags: [] })

  it('a Reading drill asks only the missed questions, in their order, beside the same passage', () => {
    const passage = flattenPassage({
      id: 'n3-mid-passage-ai-1',
      level: 'N3',
      type: 'mid-passage',
      instruction: 'つぎの文章を読んで、質問に答えなさい。',
      passage: [{ text: '私の町では、毎年秋に川の掃除をする。' }],
      source: 'ai',
      questions: [
        { stem: [{ text: 'いつ掃除をするか。' }], choices: ['春', '夏', '秋', '冬'], answer: 2, explanation: 'x' },
        { stem: [{ text: 'だれが掃除をするか。' }], choices: ['町の人', '先生', '学生', '店員'], answer: 0, explanation: 'x' },
        { stem: [{ text: 'どこを掃除するか。' }], choices: ['川', '山', '駅', '学校'], answer: 0, explanation: 'x' },
      ],
    })
    openQuiz('jlpt', passage.map((q) => ({ id: q.id, entry: q.type, transformation: transformation('jlpt', 'jlpt', 'jlpt'), jlpt: q })))
    for (const answer of ['春', '町の人', '山']) {
      pick(answer)
      press('Next')
    }
    press('End session')
    expect(within(screen.getByRole('table', { name: 'To review' })).getAllByRole('row')).toHaveLength(3)

    press('Practise these 2 again')
    expect(screen.getByRole('main')).toHaveTextContent('私の町では、毎年秋に川の掃除をする。')
    expect(screen.getByRole('main')).toHaveTextContent('いつ掃除をするか。')
    expect(screen.getByText('0 of 2 done')).toBeInTheDocument()
    pick('秋')
    press('Next')
    expect(screen.getByRole('main')).toHaveTextContent('私の町では、毎年秋に川の掃除をする。')
    pick('川')
    press('Next')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Perfect run')
    expect(screen.queryByRole('button', { name: /^Practise/ })).not.toBeInTheDocument()

    press('New session')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Practice')
  })

  it('keeps two questions of the same Word apart, and asks the missed one with 4 choices', () => {
    openQuiz('conjugation', [
      { entry: '食べる', id: '食べる::dictionary::negative', transformation: transformation('dictionary', 'negative', 'negative') },
      { entry: '食べる', id: '食べる::negative::past negative', transformation: transformation('negative', 'past negative', 'past') },
    ])
    pick('食べない')
    press('Next')
    fireEvent.click(choices().find((b) => !b.textContent!.includes('食べなかった'))!)
    press('End session')
    expect(within(screen.getByRole('table', { name: 'To review' })).getByRole('rowheader')).toHaveTextContent('食べない to the past, still negative')
    expect(within(screen.getByRole('table', { name: 'Completed' })).getByRole('rowheader')).toHaveTextContent('食べる to the negative')

    press('Practise this one again')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Change to the past. Keep it negative.')
    expect(choices()).toHaveLength(4)
  })
})
