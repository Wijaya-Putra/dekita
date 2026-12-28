import { describe, expect, it } from 'vitest'
import type { QuestionSpec, Transformation } from './types'
import { currentSpec, groupLogByQuestion, isSessionComplete, missedSpecs, recordAnswer, startSession } from './session'
import type { LogEntry } from './session'

function spec(entry: string): QuestionSpec {
  const transformation: Transformation = { from: 'dictionary', to: 'negative', phrase: 'negative', type: 'negative', from_tags: [], to_tags: [], tags: [] }
  return { entry, transformation, id: `${entry}::dictionary::negative` }
}

function entry(overrides: Partial<LogEntry> & Pick<LogEntry, 'id' | 'outcome'>): LogEntry {
  return { question: 'q', givenWordHtml: 'w', response: 'r', answer: ['r'], ...overrides }
}

describe('session (retry-until-correct)', () => {
  it('starts with the full queue and zero mastered', () => {
    const session = startSession([spec('a'), spec('b')])
    expect(session.totalQuestions).toBe(2)
    expect(session.masteredCount).toBe(0)
    expect(isSessionComplete(session)).toBe(false)
  })

  it('a correct answer advances the queue and increments masteredCount', () => {
    let session = startSession([spec('a'), spec('b')])
    const a = currentSpec(session)!
    session = recordAnswer(session, a, entry({ id: a.id, response: 'r', answer: ['r'], outcome: 'correct' }))
    expect(session.masteredCount).toBe(1)
    expect(currentSpec(session)?.entry).toBe('b')
  })

  it('a wrong answer requeues the same spec to the back instead of dropping it', () => {
    let session = startSession([spec('a'), spec('b')])
    const a = currentSpec(session)!
    session = recordAnswer(session, a, entry({ id: a.id, response: 'wrong', answer: ['right'], outcome: 'wrong' }))
    expect(session.masteredCount).toBe(0)
    expect(session.queue.map((s) => s.entry)).toEqual(['b', 'a'])
  })

  it('is not complete until every question has been answered correctly at least once', () => {
    let session = startSession([spec('a')])
    const a = currentSpec(session)!
    session = recordAnswer(session, a, entry({ id: a.id, response: 'wrong', answer: ['right'], outcome: 'wrong' }))
    expect(isSessionComplete(session)).toBe(false)

    const retried = currentSpec(session)!
    session = recordAnswer(session, retried, entry({ id: retried.id, response: 'right', answer: ['right'], outcome: 'correct' }))
    expect(isSessionComplete(session)).toBe(true)
    expect(session.masteredCount).toBe(1)
  })

  it('never ends with a mastered count below totalQuestions', () => {
    let session = startSession([spec('a'), spec('b'), spec('c')])
    let iterations = 0
    while (!isSessionComplete(session) && iterations < 100) {
      const s = currentSpec(session)!
      // Fail the first two times any given spec is seen, then succeed.
      const seenBefore = session.log.filter((e) => e.id === s.id).length
      const correct = seenBefore >= 2
      session = recordAnswer(session, s, entry({ id: s.id, response: correct ? 'right' : 'wrong', answer: ['right'], outcome: correct ? 'correct' : 'wrong' }))
      iterations++
    }
    expect(isSessionComplete(session)).toBe(true)
    expect(session.masteredCount).toBe(3)
    expect(session.log.length).toBeGreaterThan(3) // took retries
  })
})

describe('groupLogByQuestion', () => {
  it('groups repeated attempts on the same question id together, preserving first-seen order', () => {
    const log = [
      entry({ id: 'a', question: 'qa', response: 'x', answer: ['y'], outcome: 'wrong' }),
      entry({ id: 'b', question: 'qb', response: 'y', answer: ['y'], outcome: 'correct' }),
      entry({ id: 'a', question: 'qa', response: 'y', answer: ['y'], outcome: 'correct' }),
    ]
    const groups = groupLogByQuestion(log)
    expect(groups).toHaveLength(2)
    expect(groups[0]).toHaveLength(2) // both "a" attempts
    expect(groups[0][0].id).toBe('a')
    expect(groups[1]).toHaveLength(1) // single "b" attempt
  })
})

describe('missedSpecs (issue #195)', () => {
  /** Answers the questions on screen one after the other: true for a right answer. */
  const play = (entries: string[], answers: boolean[]) =>
    answers.reduce((session, correct) => {
      const current = currentSpec(session)!
      return recordAnswer(session, current, entry({ id: current.id, outcome: correct ? 'correct' : 'wrong' }))
    }, startSession(entries.map(spec)))
  const missed = (entries: string[], answers: boolean[]) => missedSpecs(play(entries, answers)).map((s) => s.entry)

  it('gives each question that was answered but not completed, once, in the order in which it was first asked', () => {
    // a wrong, b wrong, c right, then again a wrong: the queue now has b before a.
    expect(missed(['a', 'b', 'c'], [false, false, true, false])).toEqual(['a', 'b'])
  })

  it('leaves out a question that was missed first and completed later', () => {
    expect(missed(['a', 'b'], [false, false, true])).toEqual(['b'])
    expect(missed(['a', 'b'], [false, true, true])).toEqual([])
  })

  it('leaves out the questions that the session never got to', () => {
    expect(missed(['a', 'b', 'c'], [false])).toEqual(['a'])
    expect(missed(['a', 'b'], [])).toEqual([])
  })

  it('keeps two questions of the same Word apart', () => {
    const past: QuestionSpec = { ...spec('a'), id: 'a::dictionary::past' }
    let session = startSession([spec('a'), past])
    session = recordAnswer(session, spec('a'), entry({ id: spec('a').id, outcome: 'correct' }))
    session = recordAnswer(session, past, entry({ id: past.id, outcome: 'wrong' }))
    expect(missedSpecs(session)).toEqual([past])
  })
})
