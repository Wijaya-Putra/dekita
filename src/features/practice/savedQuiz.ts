import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations, currentSpec, DEFAULT_OPTIONS, isSessionComplete, MEANING, type LogEntry, type QuestionSpec, type QuizOptions, type Rules, type SessionState, type WordsMap } from '@/engine'
import { modeFlags, OPTIONS_STORAGE_KEY, type Mode } from './modes'

const curatedWords = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules

/** A session with what it needs to go on after a reload. */
interface SavedQuiz {
  session: SessionState
  /** The options that it started with: they cannot change during a session. */
  options: QuizOptions
  /** The Words of its open questions that are not curated: their files are not loaded at the start. */
  words: WordsMap
  /** The one Grammar Pattern of a limited Say It session. It is no option: the setup must not remember it (issue #225). */
  pattern: string | null
}

/** The unfinished quiz stays in the browser, saved after every answer, so that a closed tab does not lose it. */
const UNFINISHED_KEY = 'conjugationDrillSession'
/** The score stays in its tab only, so that a learner who opens a study link can go back to it. */
const SCORE_KEY = 'conjugationDrillScore'

export const isWordSpec = (spec: QuestionSpec) => !spec.particle && !spec.jlpt && !spec.sayIt

// Old saved options used kana/furigana_always switches; keep that choice as a displayMode.
function migrateOptions(stored: Partial<QuizOptions> & { flags?: Record<string, boolean> }): QuizOptions {
  const displayMode = stored.displayMode ?? (stored.flags?.kana ? 'kana' : stored.flags?.furigana_always ? 'kanji-paren' : DEFAULT_OPTIONS.displayMode)

  return {
    questionFocus: stored.questionFocus ?? DEFAULT_OPTIONS.questionFocus,
    numQuestions: stored.numQuestions ?? DEFAULT_OPTIONS.numQuestions,
    flags: { ...DEFAULT_OPTIONS.flags, ...stored.flags },
    displayMode,
    answerStyle: stored.answerStyle ?? DEFAULT_OPTIONS.answerStyle,
    jlpt: { ...DEFAULT_OPTIONS.jlpt, ...stored.jlpt },
    sayIt: { ...DEFAULT_OPTIONS.sayIt, ...stored.sayIt },
  }
}

export function loadStoredOptions(): QuizOptions {
  try {
    const raw = localStorage.getItem(OPTIONS_STORAGE_KEY)
    if (!raw) return DEFAULT_OPTIONS
    return migrateOptions(JSON.parse(raw))
  } catch {
    return DEFAULT_OPTIONS
  }
}

/** The mode of a question. The option flags can name another one: a drill of one Word ignores them. */
export const modeOfSpec = (spec?: QuestionSpec): Mode => (spec?.sayIt ? 'say-it' : spec?.jlpt ? 'jlpt' : spec?.particle ? 'particles' : spec?.transformation.type === MEANING ? 'meaning' : 'conjugation')

/** An entry that was saved before `outcome` has three fields for it. */
type OldEntry = Omit<LogEntry, 'outcome'> & { correct: boolean; neutral?: boolean; shown?: boolean }
function migrateEntry(entry: LogEntry | OldEntry): LogEntry {
  if ('outcome' in entry) return entry
  const { correct, neutral, shown, ...rest } = entry
  return { ...rest, outcome: correct ? 'correct' : neutral ? 'neutral' : shown ? 'shown' : 'wrong' }
}

/** A saved quiz, or null when there is none or it no longer fits the data (e.g. a Form was removed). stored: the options for a quiz that was saved without its own. */
function load(storage: Storage, key: string, stored: QuizOptions): SavedQuiz | null {
  try {
    const raw = storage.getItem(key)
    if (!raw) return null
    const { options, words = {}, pattern = null, ...session } = JSON.parse(raw) as SessionState & Partial<SavedQuiz>
    if (!Array.isArray(session.queue) || !Array.isArray(session.log)) return null
    const known = { ...curatedWords, ...words }
    const entries = session.queue.filter(isWordSpec).map((spec) => spec.entry)
    const conjugations = calculateAllConjugations(Object.fromEntries(entries.map((entry) => [entry, known[entry]])), rules)
    // A Meaning Quiz question saved before issue #118 (id "<Word>::meaning") asks no Form: it no longer fits.
    const fits = (spec: QuestionSpec) =>
      !isWordSpec(spec) || (!!conjugations[spec.entry][spec.transformation.from]?.forms.length && !!conjugations[spec.entry][spec.transformation.to]?.forms.length && !spec.id.endsWith('::meaning'))
    if (!session.queue.every(fits)) return null
    return { session: { ...session, log: session.log.map(migrateEntry) }, words, pattern, options: options ? migrateOptions(options) : { ...stored, flags: { ...stored.flags, ...modeFlags(modeOfSpec(currentSpec(session))) } } }
  } catch {
    return null
  }
}

export function loadUnfinishedQuiz(stored: QuizOptions): SavedQuiz | null {
  const quiz = load(localStorage, UNFINISHED_KEY, stored)
  return quiz && !isSessionComplete(quiz.session) ? quiz : null
}

export const loadScore = (stored: QuizOptions) => load(sessionStorage, SCORE_KEY, stored)

/** The fields of the session stay at the top, as before issue #190, so that an older version of the site can read them. */
function save(storage: Storage, key: string, quiz: SavedQuiz | null) {
  if (quiz) storage.setItem(key, JSON.stringify({ ...quiz.session, options: quiz.options, words: quiz.words, ...(quiz.pattern !== null && { pattern: quiz.pattern }) }))
  else storage.removeItem(key)
}

export const saveUnfinishedQuiz = (quiz: SavedQuiz | null) => save(localStorage, UNFINISHED_KEY, quiz)
export const saveScore = (quiz: SavedQuiz | null) => save(sessionStorage, SCORE_KEY, quiz)

/** A session with its options and its Words, ready to save. */
export const quizToSave = (session: SessionState, options: QuizOptions, words: WordsMap, pattern: string | null): SavedQuiz => ({
  session,
  options,
  pattern,
  words: Object.fromEntries(session.queue.filter((spec) => isWordSpec(spec) && !curatedWords[spec.entry]).map(({ entry }) => [entry, words[entry]])),
})
