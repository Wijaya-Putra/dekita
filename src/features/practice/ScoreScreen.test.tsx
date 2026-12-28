import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_OPTIONS, groupLogByQuestion, recordAnswer, startSession } from '@/engine'
import type { LogEntry, QuestionSpec, SessionState, Transformation } from '@/engine'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { loadScore } from './savedQuiz'
import savedSessions from './savedSessions.json'
import { ScoreScreen } from './ScoreScreen'

type Engine = ReturnType<typeof useQuizEngine>

afterEach(cleanup)

function spec(id: string): QuestionSpec {
  const transformation: Transformation = { from: 'dictionary', to: 'negative', phrase: 'negative', type: 'negative', from_tags: [], to_tags: [], tags: [] }
  return { entry: id, transformation, id: `${id}::dictionary::negative` }
}

function answer(session: SessionState, id: string, correct: boolean, response = correct ? 'right' : 'wrong', acceptedAnswers = ['right'], extra: Partial<LogEntry> = {}): SessionState {
  return recordAnswer(session, { entry: id, transformation: spec(id).transformation, id: `${id}::dictionary::negative` }, {
    id: `${id}::dictionary::negative`,
    question: 'q',
    givenWordHtml: id,
    response,
    answer: acceptedAnswers,
    outcome: correct ? 'correct' : 'wrong',
    ...extra,
  })
}

function renderScore(session: SessionState) {
  const engine = { session, history: groupLogByQuestion(session.log), backToStart: vi.fn(), practiseAgain: vi.fn() }
  render(<ScoreScreen {...(engine as unknown as Engine)} />)
  return engine
}

/** The cells of each row of a list, without its header row. */
const rows = (name: string) =>
  within(screen.getByRole('table', { name }))
    .getAllByRole('row')
    .slice(1)
    .map((row) => [within(row).getByRole('rowheader'), ...within(row).getAllByRole('cell')])
const headers = (name: string) => within(screen.getByRole('table', { name })).getAllByRole('columnheader').map((h) => h.textContent)
const marks = (cell: HTMLElement) => [...cell.querySelectorAll('mark')].map((mark) => mark.textContent)

describe('ScoreScreen', () => {
  it('shows "Session ended" and no stats when nothing was attempted', () => {
    renderScore(startSession([spec('a'), spec('b')]))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Session ended')
    expect(screen.getByText('No questions were attempted.')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Practise/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New session' })).toBeInTheDocument()
  })

  it('titles a naturally completed session with zero retries as a perfect run', () => {
    let session = startSession([spec('a'), spec('b')])
    session = answer(session, 'a', true)
    session = answer(session, 'b', true)

    renderScore(session)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Perfect run')
  })

  it('renders nothing when there is no session yet', () => {
    const engine = { session: null, history: [], backToStart: () => {} } as unknown as Engine
    const { container } = render(<ScoreScreen {...engine} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('titles a session with a small amount of retrying (retryRate in (1, 1.2]) as "Excellent work!"', () => {
    let session = startSession([spec('a'), spec('b'), spec('c'), spec('d'), spec('e')])
    session = answer(session, 'a', true)
    session = answer(session, 'b', true)
    session = answer(session, 'c', true)
    session = answer(session, 'd', true)
    session = answer(session, 'e', false) // one retry
    session = answer(session, 'e', true)
    // 6 attempts / 5 questions = 1.2 -> upper edge of the "Excellent work!" tier

    renderScore(session)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Excellent work!')
  })

  it('titles a session with moderate retrying (retryRate in (1.5, 2]) as "Good effort — keep practising!"', () => {
    let session = startSession([spec('a'), spec('b'), spec('c'), spec('d'), spec('e')])
    session = answer(session, 'a', true)
    session = answer(session, 'b', true)
    session = answer(session, 'c', true)
    session = answer(session, 'd', true)
    session = answer(session, 'e', false)
    session = answer(session, 'e', false)
    session = answer(session, 'e', false)
    session = answer(session, 'e', false)
    session = answer(session, 'e', true)
    // 9 attempts / 5 questions = 1.8 -> within the "Good effort" tier

    renderScore(session)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Good effort')
  })

  it('titles a naturally completed session with many retries as needing more practice', () => {
    let session = startSession([spec('a')])
    session = answer(session, 'a', false)
    session = answer(session, 'a', false)
    session = answer(session, 'a', false)
    session = answer(session, 'a', true) // 4 attempts for 1 question -> retryRate 4

    renderScore(session)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('lots of retries')
  })

  it('titles an early-ended session as ended early, regardless of retries so far', () => {
    let session = startSession([spec('a'), spec('b')])
    session = answer(session, 'a', true) // 'b' never attempted -> queue non-empty -> not completed naturally

    renderScore(session)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Session ended early')
  })

  it('shows total attempts (including retries), not just the distinct question count', () => {
    let session = startSession([spec('a'), spec('b')])
    session = answer(session, 'a', false) // retry
    session = answer(session, 'a', true)
    session = answer(session, 'b', true)
    // 3 total attempts across 2 distinct questions

    renderScore(session)
    expect(screen.getByRole('main')).toHaveTextContent('2 of 2 completed, in 3 attempts')
  })

  it('no longer shows a redundant "N attempts across M questions" subtitle under the title', () => {
    let session = startSession([spec('a'), spec('b')])
    session = answer(session, 'a', false)
    session = answer(session, 'a', true)
    session = answer(session, 'b', true)

    renderScore(session)
    expect(screen.queryByText(/attempts? across/)).not.toBeInTheDocument()
  })

  it('says how many questions were completed, in how many attempts, with a progress bar (issue #195)', () => {
    let session = startSession([spec('a'), spec('b')])
    session = answer(session, 'a', true)
    session = answer(session, 'b', false)

    renderScore(session)
    expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === '1 of 2 completed, in 2 attempts')).toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: 'Score' })
    expect(bar).toHaveAttribute('aria-valuenow', '50')
    expect(bar).toHaveAttribute('aria-valuetext', '1 of 2 completed')
  })

  it('says how many questions an early-ended session never got to, and does not list them (issue #195)', () => {
    let session = startSession([spec('a'), spec('b'), spec('c'), spec('d')])
    session = answer(session, 'a', true)
    session = answer(session, 'b', false)

    renderScore(session)
    expect(screen.getByRole('main')).toHaveTextContent('1 of 2 completed, in 2 attempts')
    expect(screen.getByText('You did not get to the other 2 questions.')).toBeInTheDocument()
    expect(rows('To review')).toHaveLength(1)
  })
})

describe('ScoreScreen: the lists (issue #195)', () => {
  const PAST = { answerKanji: ['争った'], answerKana: ['あらそった'], page: { href: '/forms/past', name: 'Past' } }

  it('lists the questions to review first, in a real table: my answer, the Accepted Answer, the difference and the page of the Form', () => {
    let session = startSession([spec('争(あらそ)う'), spec('入(はい)る')])
    session = answer(session, '争(あらそ)う', false, '争いました', ['争った'], { ...PAST, question: 'to the past' })
    session = answer(session, '入(はい)る', true, 'はいらない')

    renderScore(session)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['To review 1', 'Completed 1'])
    expect(headers('To review')).toEqual(['Question', 'Your answer', 'Accepted Answer', 'Learn the Form'])
    const [[question, mine, accepted, learn]] = rows('To review')
    expect(question).toHaveAttribute('scope', 'row')
    expect(question.querySelector('rt')).toHaveTextContent('あらそ')
    expect(question).toHaveTextContent('to the past')
    expect(mine).toHaveTextContent('争いました')
    expect(marks(mine)).toEqual(['いまし'])
    expect(accepted).toHaveTextContent('争った')
    expect(marks(accepted)).toEqual(['っ'])
    expect(within(learn).getByRole('link', { name: 'Past' })).toHaveAttribute('href', '/forms/past')
    expect(screen.getByText('The highlight shows where the answers differ')).toBeInTheDocument()
  })

  it('lists the completed questions with the number of attempts, also one that was missed first', () => {
    let session = startSession([spec('a'), spec('b')])
    session = answer(session, 'a', false, 'たべた')
    session = answer(session, 'b', true, 'のんだ')
    session = answer(session, 'a', true, 'たべない')

    renderScore(session)
    expect(screen.queryByRole('heading', { name: /^To review/ })).not.toBeInTheDocument()
    expect(screen.queryByText('The highlight shows where the answers differ')).not.toBeInTheDocument()
    expect(headers('Completed')).toEqual(['Question', 'Your answer', 'Attempts'])
    expect(rows('Completed').map((cells) => cells.map((c) => c.textContent))).toEqual([
      ['a q', 'たべない', '2 attempts'],
      ['b q', 'のんだ', '1 attempt'],
    ])
  })

  it('compares an answer in kana with the kana Accepted Answer, and shows the kanji next to it', () => {
    renderScore(answer(startSession([spec('a')]), 'a', false, 'あらそいました', ['争った'], PAST))
    const [[, mine, accepted]] = rows('To review')
    expect(marks(mine)).toEqual(['いまし'])
    expect(marks(accepted)).toEqual(['っ'])
    expect(accepted).toHaveTextContent('あらそった 争った')
  })

  it('shows only kana when the session shows only kana', () => {
    renderScore(answer(startSession([spec('a')]), 'a', false, 'あらそいました', ['あらそった'], PAST))
    expect(rows('To review')[0][2]).toHaveTextContent(/^Accepted Answer あらそった$/)
  })

  it('shows each of several Accepted Answers on its own: first the closest one with its mark, then the others as the session shows them', () => {
    const several = { answerKanji: ['食べなくて', '食べないで'], answerKana: ['たべなくて', 'たべないで'] }
    const items = (response: string) => {
      renderScore(answer(startSession([spec('a')]), 'a', false, response, several.answerKanji, several))
      const accepted = rows('To review')[0][2]
      expect(marks(accepted)).toHaveLength(1)
      return within(accepted).getAllByRole('listitem').map((li) => li.textContent)
    }
    expect(items('食べないです')).toEqual(['食べないで', '食べなくて'])
    cleanup()
    expect(items('たべないです')).toEqual(['たべないで 食べないで', '食べなくて'])
  })

  it('marks the words of an English answer, and does not call them Japanese', () => {
    renderScore(answer(startSession([spec('a')]), 'a', false, 'does not eat', ['did not eat'], { answerKanji: ['did not eat'], answerKana: ['did not eat'] }))
    const [[, mine, accepted]] = rows('To review')
    expect(marks(mine)).toEqual(['does'])
    expect(marks(accepted)).toEqual(['did'])
    expect(mine.querySelector('[lang=ja]')).toBeNull()
  })

  it('leaves out the last column when no question has a page to link to, as in a JLPT Drill', () => {
    renderScore(answer(startSession([spec('a')]), 'a', false))
    expect(headers('To review')).toEqual(['Question', 'Your answer', 'Accepted Answer'])
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('names the last column after what the pages explain', () => {
    renderScore(answer(startSession([spec('a')]), 'a', false, 'が', ['は'], { page: { href: '/particles/wa', name: 'は' } }))
    expect(headers('To review').at(-1)).toBe('Learn the Particle')
    expect(screen.getByRole('link', { name: 'は' })).toHaveAttribute('href', '/particles/wa')
  })

  it('shows a JLPT sentence with its furigana, its underlined target and its slots', () => {
    const jlpt = { id: 'n5-kanji-reading-1', stem: [{ text: '毎日' }, { text: '日本語', ruby: 'にほんご' }, { text: 'を' }, { text: '勉強した', target: true as const }, { text: '＿★＿', slot: 'star' as const }] }
    renderScore(answer(startSession([{ ...spec('a'), id: jlpt.id }]), 'a', false, 'べんきょした', ['べんきょうした'], jlpt))
    const [[question]] = rows('To review')
    expect(question.querySelector('rt')).toHaveTextContent('にほんご')
    expect(question.querySelector('u')).toHaveTextContent('勉強した')
    expect(question).toHaveTextContent('★')
  })
})

describe('ScoreScreen: the buttons (issue #195)', () => {
  const missed = (...ids: string[]) => ids.reduce((session, id) => answer(session, id, false), startSession(ids.map(spec)))

  it('"Practise these N again" counts the questions to review, and starts them', () => {
    const engine = renderScore(answer(missed('a', 'b'), 'a', false))
    fireEvent.click(screen.getByRole('button', { name: 'Practise these 2 again' }))
    expect(engine.practiseAgain).toHaveBeenCalledOnce()
    expect(engine.backToStart).not.toHaveBeenCalled()
  })

  it('reads well for one question', () => {
    renderScore(missed('a'))
    expect(screen.getByRole('button', { name: 'Practise this one again' })).toBeInTheDocument()
  })

  it('is not there when every question was completed; "New session" goes back to the setup', () => {
    const engine = renderScore(answer(startSession([spec('a')]), 'a', true))
    expect(screen.queryByRole('button', { name: /^Practise/ })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'New session' }))
    expect(engine.backToStart).toHaveBeenCalledOnce()
  })

  it('moves the focus to the heading, so that a screen reader starts there and a held Enter presses nothing', () => {
    renderScore(missed('a'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })
})

describe('ScoreScreen: a session that was saved before the new log fields (issue #195)', () => {
  /** The session as the site loads it from the browser. */
  const loaded = (session: object) => {
    sessionStorage.setItem('conjugationDrillScore', JSON.stringify(session))
    return loadScore(DEFAULT_OPTIONS)!.session
  }
  afterEach(() => sessionStorage.clear())

  it.each(Object.entries(savedSessions).flatMap(([mode, versions]) => Object.entries(versions).map(([version, session]) => [mode, version, session] as const)))(
    'is a tidy page: %s, saved by %s',
    (_mode, _version, saved) => {
      const session = loaded(saved)
      renderScore(session)
      expect(screen.getByRole('main')).toHaveTextContent('1 of 2 completed, in 2 attempts')
      const [missedEntry, completed] = session.log
      const [[, mine, accepted]] = rows('To review')
      expect(mine).toHaveTextContent(`Your answer ${missedEntry.response}`)
      expect(accepted).toHaveTextContent(`Accepted Answer ${missedEntry.answer[0]}`)
      expect(marks(screen.getByRole('main'))).toEqual([])
      expect(screen.queryByText('The highlight shows where the answers differ')).not.toBeInTheDocument()
      expect(rows('Completed')[0][1]).toHaveTextContent(completed.response)
      expect(screen.getByRole('main').textContent).not.toMatch(/undefined|null|<u>|&lt;/)
    },
  )

  it('keeps the underlined target of an old JLPT sentence and the blank of an old Particle sentence', () => {
    renderScore(loaded(savedSessions.jlpt.main))
    expect(rows('Completed')[0][0].querySelector('u')).toHaveTextContent('結婚しよう')
    cleanup()
    renderScore(loaded(savedSessions.particles.main))
    expect(rows('To review')[0][0]).toHaveTextContent('僕＿左利きです。')
  })
})
