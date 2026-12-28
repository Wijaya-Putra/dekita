import type { JlptStemPart } from './jlpt'
import type { SayItQuestion } from './sayIt'
import type { SayItGrade } from './sayItGrade'
import type { QuestionSpec } from './types'

/**
 * How one answer ended. neutral: it has different grammar, or the site could not check it, so it counts neither as correct nor as missed (issues #213 and #214).
 * shown: the learner opened the answer, so the question is missed and comes back, but nothing was wrong (issue #216).
 */
export type Outcome = 'correct' | 'wrong' | 'neutral' | 'shown'

export interface LogEntry {
  id: string
  question: string
  /** The given Word, or the sentence of a Particle Question. Empty for a JLPT question: its stem is below. */
  givenWordHtml: string
  /** Empty when the outcome is 'shown'. */
  response: string
  answer: string[]
  outcome: Outcome
  /** The grade of a Say It reply: what was wrong, and where. A session that was saved before issue #214 has none. */
  grade?: SayItGrade
  /** The Example Sentence of a Say It question with its readings and its Target Pattern, and the style. A session that was saved before issue #217 has none. */
  sayIt?: Pick<SayItQuestion, 'ja' | 'style' | 'source'>
  // For the score screen. A session that was saved before issue #195 has none of these.
  /** The Accepted Answers in kanji and in kana, in pairs, to mark where the learner's answer differs. */
  answerKanji?: string[]
  answerKana?: string[]
  /** The page that explains the question, the same one as under "Why". A JLPT question has none. */
  page?: { href: string; name: string }
  /** The sentence of a JLPT question with its furigana and its target. An older session has it as HTML in givenWordHtml. */
  stem?: JlptStemPart[]
}

export interface SessionState {
  queue: QuestionSpec[]
  masteredCount: number
  totalQuestions: number
  log: LogEntry[]
  /** The questions that were missed and then got a neutral result: they left the queue, and Practise again asks them (issue #225). */
  missed?: QuestionSpec[]
}

/** The ID also names the mode of a question in a log that was saved before its other fields. */
export const isSayItEntry = ({ id }: LogEntry): boolean => id.startsWith('say-it-')

export function startSession(specs: QuestionSpec[]): SessionState {
  return { queue: specs, masteredCount: 0, totalQuestions: specs.length, log: [] }
}

export function currentSpec(session: SessionState): QuestionSpec | undefined {
  return session.queue[0]
}

/** The questions that do not come back: the completed ones and the neutral ones. */
export const doneCount = (session: SessionState): number => session.masteredCount + session.log.filter(({ outcome }) => outcome === 'neutral').length

export function isSessionComplete(session: SessionState): boolean {
  return session.queue.length === 0
}

/**
 * Records one answer attempt. A wrong answer requeues the same spec to the
 * back of the queue so it comes back later in the session; a correct answer
 * simply advances (and counts toward mastered). A neutral one advances and does
 * not count, but it does not undo an earlier wrong answer.
 */
export function recordAnswer(session: SessionState, spec: QuestionSpec, entry: LogEntry): SessionState {
  const log = [...session.log, entry]
  const rest = session.queue.slice(1)

  if (entry.outcome === 'correct') {
    return { ...session, queue: rest, masteredCount: session.masteredCount + 1, log }
  }

  if (entry.outcome === 'neutral') {
    const missed = outcomeOf(log.filter(({ id }) => id === entry.id)) === 'missed'
    return { ...session, queue: rest, log, ...(missed && { missed: [...(session.missed ?? []), spec] }) }
  }

  return { ...session, queue: [...rest, spec], log }
}

/** How a question stands after its attempts. It is neutral only when no attempt was wrong or shown. */
export function outcomeOf(attempts: LogEntry[]): 'completed' | 'missed' | 'neutral' {
  if (attempts.at(-1)!.outcome === 'correct') return 'completed'
  return attempts.every(({ outcome }) => outcome === 'neutral') ? 'neutral' : 'missed'
}

/** The questions that the learner answered but did not complete, once each, in the order in which they were first asked. A question that the session never got to is not one of them. */
export function missedSpecs(session: SessionState): QuestionSpec[] {
  const left = new Map([...session.queue, ...(session.missed ?? [])].map((spec) => [spec.id, spec]))
  return groupLogByQuestion(session.log).flatMap((attempts) => (outcomeOf(attempts) === 'missed' ? (left.get(attempts[0].id) ?? []) : []))
}

/** Groups the full attempt log by question id, so retries collapse into one row with an attempt count. */
export function groupLogByQuestion(log: LogEntry[]): LogEntry[][] {
  const groups: LogEntry[][] = []
  const groupIndex: Record<string, number> = {}

  log.forEach((entry) => {
    if (groupIndex[entry.id] === undefined) {
      groupIndex[entry.id] = groups.length
      groups.push([])
    }
    groups[groupIndex[entry.id]].push(entry)
  })

  return groups
}
