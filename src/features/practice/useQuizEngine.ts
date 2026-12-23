import { useEffect, useMemo, useState } from 'react'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import {
  buildQuestionData,
  buildQuestionPool,
  calculateAllConjugations,
  calculateAllReadingConjugations,
  calculateTransformations,
  currentSpec,
  DEFAULT_OPTIONS,
  fillInBlankSpecs,
  formPageName,
  getVerbForms,
  groupLogByQuestion,
  isSessionComplete,
  JLPT_LEVELS,
  JLPT_SECTIONS,
  JLPT_TYPES,
  meaningQuizSpecs,
  missedSpecs,
  particleAnswerAccepted,
  particleChoices,
  particleQuizSpecs,
  pickQuestionSpec,
  recordAnswer,
  shortWording,
  startSession,
  transformationPassesFilters,
  validQuestion,
  wordPassesFilters,
  wordWithParenReading,
  type JlptLevel,
  type JlptOptions,
  type JlptQuestion,
  type JlptType,
  type ParticleQuestionsMap,
  type QuestionData,
  type QuestionSpec,
  type QuizOptions,
  type Rules,
  type SentencesMap,
  type SessionState,
  type Transformation,
  type VerbFormSet,
  type WordConjugations,
  type WordsMap,
} from '@/engine'
import { JLPT_CONTENT, loadJlptLevel } from './jlptContent'
import { modeFlags, modeInUrl, modeOf, OPTIONS_STORAGE_KEY, type Mode } from './modes'

const curatedWords = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules
/** The unfinished quiz, saved after every answer so that a closed tab does not lose it. */
const SESSION_STORAGE_KEY = 'conjugationDrillSession'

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
  }
}

function loadStoredOptions(): QuizOptions {
  try {
    const raw = localStorage.getItem(OPTIONS_STORAGE_KEY)
    if (!raw) return DEFAULT_OPTIONS
    return migrateOptions(JSON.parse(raw))
  } catch {
    return DEFAULT_OPTIONS
  }
}

/** How many valid questions (Word × transformation pairs) the given options allow. */
function countQuestions(
  words: WordsMap,
  opts: QuizOptions,
  pool: string[],
  transformations: Transformation[],
  formsByWord: Record<string, VerbFormSet>,
  conjugations: Record<string, WordConjugations>,
): number {
  // Word/level and transformation/tag filters don't depend on each other,
  // so narrowing both up front keeps the remaining (forms-existence) check
  // - the only part that needs per-pair work - down to a much smaller set.
  const filteredWords = pool.filter((entry) => wordPassesFilters(words[entry], opts))
  const filteredTransformations = transformations.filter((t) => transformationPassesFilters(t, opts))

  let total = 0
  for (const entry of filteredWords) {
    const forms = formsByWord[entry]
    for (const transformation of filteredTransformations) {
      if (validQuestion(words[entry], forms, conjugations[entry], transformation, opts)) total++
    }
  }
  return total
}

/** The saved unfinished quiz, or null when there is none or it no longer fits the data (e.g. a Form was removed). */
function loadSavedSession(conjugations: Record<string, WordConjugations>): SessionState | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as SessionState
    // A Meaning Quiz question saved before issue #118 (id "<Word>::meaning") asks no Form: it no longer fits.
    const fits = (spec: QuestionSpec) =>
      !!spec?.particle ||
      !!spec?.jlpt ||
      !!conjugations[spec?.entry]?.[spec.transformation?.from]?.forms.length && !!conjugations[spec.entry][spec.transformation.to]?.forms.length && !spec.id.endsWith('::meaning')
    if (!Array.isArray(saved.queue) || saved.queue.length === 0 || !Array.isArray(saved.log) || !saved.queue.every(fits)) return null
    return saved
  } catch {
    return null
  }
}

/** Fisher-Yates, in place. */
function shuffle<T>(items: T[]): void {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
}

export type Screen = 'options' | 'quiz' | 'score'

/** The Particle Question on screen: its sentence, the Particle's slug for the link to its page, and the 4 choices in Choice style. */
function particleOnScreen(spec: QuestionSpec, options: QuizOptions) {
  const p = spec.particle
  if (!p) return null
  return { ...p, slug: spec.entry, choices: options.answerStyle === 'choice' ? particleChoices(p.particle, p.ja, p.blank) : null }
}

const LOADING_ERROR = 'The questions are still loading. Try again in a moment.'

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** A JLPT Drill question as a session spec; it asks no Form change, so its transformation is a placeholder. */
const jlptSpec = (q: JlptQuestion): QuestionSpec => ({
  id: q.id,
  entry: q.type,
  transformation: { from: 'jlpt', to: 'jlpt', phrase: 'jlpt', type: 'jlpt', from_tags: [], to_tags: [], tags: [] },
  jlpt: q,
})

/** The sentence of a JLPT Drill question for the score screen, with the target underlined. */
const jlptStemHtml = (q: JlptQuestion) => q.stem.map((p) => (p.target ? `<u>${escapeHtml(p.text)}</u>` : escapeHtml(p.text))).join('')

const isWordSpec = (spec: QuestionSpec) => !spec.particle && !spec.jlpt

export interface Feedback {
  correct: boolean
  response: string
}

/** search: the URL query. During a client-side navigation window.location still holds the old URL, so /practice passes useSearchParams(). */
export function useQuizEngine(search: string = window.location.search) {
  // A link such as /practice?mode=meaning selects its mode as a click does.
  const [linkedMode] = useState(() => modeInUrl(search))
  const [options, setOptions] = useState<QuizOptions>(() => {
    const stored = loadStoredOptions()
    return linkedMode ? { ...stored, flags: { ...stored.flags, ...modeFlags(linkedMode) } } : stored
  })
  // Then the mode leaves the URL, so that a reload keeps the learner's next choice.
  useEffect(() => {
    if (!linkedMode) return
    const params = new URLSearchParams(window.location.search)
    params.delete('mode')
    window.history.replaceState(null, '', window.location.pathname + (params.size ? `?${params}` : ''))
  }, [linkedMode])

  // The JMdict Words have no JLPT Level, so they load only when the Learner turns "No level" on; the uncommon ones only when the Learner also widens the Quiz Pool.
  const wantCommon = options.flags.nolevel === true
  const wantUncommon = wantCommon && options.flags.uncommon === true
  const [jmdict, setJmdict] = useState<{ common?: WordsMap; uncommon?: WordsMap }>({})

  // "Practise this Word" on a Dictionary page links to /practice?word=<Word key>.
  const [drillWord, setDrillWord] = useState(() => new URLSearchParams(search).get('word'))
  // Only the one drill Word joins the quiz Words: conjugating a whole JMdict file takes seconds. null: still looking for it.
  const [drillWords, setDrillWords] = useState<WordsMap | null>(() => (drillWord && !curatedWords[drillWord] ? null : {}))
  useEffect(() => {
    if (!drillWord || drillWords) return
    let cancelled = false
    const find = async () => {
      for (const load of [() => import('@/data/jmdict-common.json'), () => import('@/data/jmdict-uncommon.json')]) {
        const word = ((await load()).default as unknown as WordsMap)[drillWord]
        if (word) return { [drillWord]: word }
      }
      return {}
    }
    find().then((found) => !cancelled && setDrillWords(found))
    return () => {
      cancelled = true
    }
  }, [drillWord, drillWords])
  useEffect(() => {
    let cancelled = false
    const store = (part: 'common' | 'uncommon') => (module: { default: unknown }) => {
      if (!cancelled) setJmdict((prev) => ({ ...prev, [part]: module.default as WordsMap }))
    }
    if (wantCommon && !jmdict.common) import('@/data/jmdict-common.json').then(store('common'))
    if (wantUncommon && !jmdict.uncommon) import('@/data/jmdict-uncommon.json').then(store('uncommon'))
    return () => {
      cancelled = true
    }
  }, [wantCommon, wantUncommon, jmdict])
  const wordsLoading = (wantCommon && !jmdict.common) || (wantUncommon && !jmdict.uncommon)
  // shortcut: with the uncommon Words (~34k Words) the conjugation takes seconds and each filter change recounts the pool for seconds; cache the count per Word when the learner notices.
  // shortcut: a saved quiz with a JMdict Word is dropped on reload, because the JMdict Words are not loaded yet at start; restore it after the load when that matters.
  const words = useMemo<WordsMap>(() => ({ ...curatedWords, ...jmdict.common, ...jmdict.uncommon, ...drillWords }), [jmdict, drillWords])

  const conjugations = useMemo(() => calculateAllConjugations(words, rules), [words])
  const readingConjugations = useMemo(() => calculateAllReadingConjugations(words, rules), [words])
  const transformations = useMemo(() => calculateTransformations(conjugations), [conjugations])

  const [restored] = useState(() => loadSavedSession(conjugations))
  const [screen, setScreen] = useState<Screen>(restored ? 'quiz' : 'options')
  const [session, setSession] = useState<SessionState | null>(restored)
  const [questionData, setQuestionData] = useState<QuestionData | null>(() =>
    restored && isWordSpec(currentSpec(restored)!) ? buildQuestionData(currentSpec(restored)!, words, conjugations, options, Math.random, readingConjugations, rules) : null,
  )
  // The question on screen: it stays until Next, though a correct answer already takes it off the queue.
  const [particleQuestion, setParticleQuestion] = useState(() => restored && particleOnScreen(currentSpec(restored)!, options))
  const [jlptQuestion, setJlptQuestion] = useState<JlptQuestion | null>(() => (restored && currentSpec(restored)!.jlpt) || null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(OPTIONS_STORAGE_KEY, JSON.stringify(options))
  }, [options])

  useEffect(() => {
    if (screen === 'quiz' && session) localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_STORAGE_KEY)
  }, [screen, session])

  // options.flags is a stable reference unless a checkbox actually changes
  // (setNumQuestions/setQuestionFocus don't touch it), so depending on it
  // directly - rather than the whole `options` object - skips recomputing
  // the pool and its size while the user is just typing a question count.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- options.flags on purpose, see above
  const questionPool = useMemo(() => buildQuestionPool(words, options), [words, options.flags])

  // Forms only depend on conjugations (computed once, independent of
  // options), so they're precomputed once instead of re-derived from scratch
  // on every filter change - that repeated bracket/rule parsing across ~2800
  // words was the main source of lag when toggling checkboxes.
  const formsByWord = useMemo(() => {
    const map: Record<string, VerbFormSet> = {}
    for (const entry of Object.keys(words)) {
      map[entry] = getVerbForms(conjugations[entry], readingConjugations[entry])
    }
    return map
  }, [words, conjugations, readingConjugations])

  // The Example Sentences are large (~700 KB gzipped), so they load only when the Learner turns Fill-in-the-Blank on.
  // The Meaning Quiz and the Particles mode win over Fill-in-the-Blank, a Conjugation setting.
  const mode = modeOf(options.flags)
  const jlptMode = mode === 'jlpt'
  const particleMode = mode === 'particles'
  const meaningMode = mode === 'meaning'
  const fillMode = mode === 'conjugation' && options.flags.fill_in_blank === true
  const [sentences, setSentences] = useState<SentencesMap | null>(null)
  useEffect(() => {
    if (!fillMode || sentences) return
    let cancelled = false
    import('@/data/sentences.json').then((module) => {
      if (!cancelled) setSentences(module.default as unknown as SentencesMap)
    })
    return () => {
      cancelled = true
    }
  }, [fillMode, sentences])
  const sentencesLoading = fillMode && !sentences

  // The Particle sentences load only for the Particles mode.
  const [particleData, setParticleData] = useState<ParticleQuestionsMap | null>(null)
  useEffect(() => {
    if (!particleMode || particleData) return
    let cancelled = false
    import('@/data/particle-questions.json').then((module) => {
      if (!cancelled) setParticleData(module.default as unknown as ParticleQuestionsMap)
    })
    return () => {
      cancelled = true
    }
  }, [particleMode, particleData])
  const particlesLoading = particleMode && !particleData

  // The JLPT Drill loads the content files of one level, when the learner picks it.
  const jlptLevel = options.jlpt.level
  const [jlptData, setJlptData] = useState<{ level: JlptLevel; questions: Partial<Record<JlptType, JlptQuestion[]>> } | null>(null)
  useEffect(() => {
    if (!jlptMode || jlptData?.level === jlptLevel) return
    let cancelled = false
    loadJlptLevel(jlptLevel).then((questions) => {
      if (!cancelled) setJlptData({ level: jlptLevel, questions })
    })
    return () => {
      cancelled = true
    }
  }, [jlptMode, jlptLevel, jlptData])
  const jlptLoading = jlptMode && jlptData?.level !== jlptLevel
  const loading = jlptMode ? jlptLoading : particleMode ? particlesLoading : wordsLoading || sentencesLoading
  // Only the levels that have content are offered, and only the types and sections that have content at the level.
  const jlptLevels = JLPT_LEVELS.filter((level) => Object.keys(JLPT_CONTENT[level]).length > 0)
  const jlptSections = JLPT_SECTIONS.filter((s) => JLPT_TYPES.some((t) => t.section === s.id && JLPT_CONTENT[jlptLevel][t.id]))
  const jlptSection = jlptSections.find((s) => s.id === options.jlpt.section)?.id ?? jlptSections[0]?.id
  const jlptTypes = JLPT_TYPES.filter((t) => t.section === jlptSection && JLPT_CONTENT[jlptLevel][t.id])
  // The units of a drill: one question, or the questions of one passage, which stay together and in order (issue #130).
  const jlptPool = useMemo(() => {
    if (jlptData?.level !== jlptLevel) return []
    const units = new Map<string, JlptQuestion[]>()
    for (const q of jlptTypes.filter((t) => !options.jlpt.off.includes(t.id)).flatMap((t) => jlptData.questions[t.id] ?? [])) {
      const unit = units.get(q.passageId ?? q.id)
      if (unit) unit.push(q)
      else units.set(q.passageId ?? q.id, [q])
    }
    return [...units.values()]
  },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- jlptTypes follows from the level and the section
    [jlptData, jlptLevel, jlptSection, options.jlpt.off],
  )

  const poolSize = useMemo(
    () =>
      jlptMode
        ? jlptPool.length
        : particleMode
        ? particleData
          ? particleQuizSpecs(particleData, options).length
          : 0
        : meaningMode
        ? meaningQuizSpecs(words, questionPool, formsByWord, options).length
        : fillMode
          ? sentences
            ? fillInBlankSpecs(words, sentences, questionPool, formsByWord, options).length
            : 0
          : countQuestions(words, options, questionPool, transformations, formsByWord, conjugations),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- options.flags, questionFocus and answerStyle on purpose: typing a question count must not recount the pool
    [words, jlptMode, jlptPool, particleMode, particleData, meaningMode, fillMode, sentences, questionPool, transformations, formsByWord, conjugations, options.flags, options.questionFocus, options.answerStyle],
  )

  /** Changes the options. The last start error was about the old ones. */
  function changeOptions(change: (prev: QuizOptions) => QuizOptions) {
    setStartError(null)
    setOptions(change)
  }

  function setFlag(key: string, value: boolean) {
    changeOptions((prev) => ({ ...prev, flags: { ...prev.flags, [key]: value } }))
  }

  function setFlags(keys: readonly string[], value: boolean) {
    changeOptions((prev) => {
      const flags = { ...prev.flags }
      keys.forEach((key) => {
        flags[key] = value
      })
      return { ...prev, flags }
    })
  }

  function setMode(next: Mode) {
    changeOptions((prev) => ({ ...prev, flags: { ...prev.flags, ...modeFlags(next) } }))
  }

  function setJlpt(change: Partial<JlptOptions>) {
    changeOptions((prev) => ({ ...prev, jlpt: { ...prev.jlpt, ...change } }))
  }

  function setQuestionFocus(value: string) {
    changeOptions((prev) => ({ ...prev, questionFocus: value }))
  }

  function setNumQuestions(value: string) {
    changeOptions((prev) => ({ ...prev, numQuestions: value }))
  }

  function setDisplayMode(mode: QuizOptions['displayMode']) {
    changeOptions((prev) => ({ ...prev, displayMode: mode }))
  }

  function setAnswerStyle(answerStyle: QuizOptions['answerStyle']) {
    changeOptions((prev) => ({ ...prev, answerStyle }))
  }

  /** Every option goes back to its default; the mode on screen stays. */
  function resetToDefaults() {
    changeOptions((prev) => ({ ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, ...modeFlags(modeOf(prev.flags)) } }))
  }

  function renderCurrent(spec: QuestionSpec, opts: QuizOptions = options) {
    // A Particle Question has no Word: the Particle screen reads spec.particle.
    setQuestionData(!isWordSpec(spec) ? null : buildQuestionData(spec, words, conjugations, opts, Math.random, readingConjugations, rules))
    setParticleQuestion(particleOnScreen(spec, opts))
    setJlptQuestion(spec.jlpt ?? null)
    setFeedback(null)
    setShowHint(false)
  }

  function startQuiz() {
    if (loading) setStartError(LOADING_ERROR)
    else if (jlptMode) startJlptDrill()
    else if (particleMode) startParticleQuiz()
    else if (meaningMode) startMeaningQuiz()
    else if (fillMode) startFillInBlank()
    else startQuizWith(options, questionPool, poolSize)
  }

  /** A Meaning Quiz: random Word and Form pairs of the Quiz Pool, each asked for its English meaning. */
  function startMeaningQuiz() {
    beginRandomSession(meaningQuizSpecs(words, questionPool, formsByWord, options), 'No Words for the current filters.')
  }

  /** A Particles quiz: random sentences of the checked Particles. */
  function startParticleQuiz() {
    if (!particleData) return
    beginRandomSession(particleQuizSpecs(particleData, options), 'No Particle Questions: check at least one Particle.')
  }

  /** A JLPT Drill: random questions of the checked types of the level and section. */
  function startJlptDrill() {
    // The number counts units: questions, or in Reading passages, so that a passage is never cut off.
    const units = [...jlptPool]
    shuffle(units)
    const count = Math.max(1, parseInt(options.numQuestions, 10) || 0)
    beginSession(units.slice(0, count).flat().map(jlptSpec), options, 'No JLPT questions: turn on at least one question type.')
  }

  /** A quiz of the requested length, picked at random from the specs. */
  function beginRandomSession(specs: QuestionSpec[], emptyError: string) {
    shuffle(specs)
    const numQuestions = Math.max(1, parseInt(options.numQuestions, 10) || 0)
    beginSession(specs.slice(0, numQuestions), options, emptyError)
  }

  /** A quiz of Fill-in-the-Blank Questions: random Word × Form pairs that have an Example Sentence, each with a fresh random sentence. */
  function startFillInBlank() {
    if (!sentences) return
    beginRandomSession(fillInBlankSpecs(words, sentences, questionPool, formsByWord, options), 'No Fill-in-the-Blank Questions for the current filters.')
  }

  /** A quiz with only one Word: random Forms of that Word, whatever the filters say. */
  function startWordDrill(entry: string) {
    const forms = formsByWord[entry]
    if (!forms || words[entry]?.unverified) {
      setStartError(`The Dictionary has no Word "${entry}".`)
      return
    }
    const candidates = transformations.filter((t) => !t.tags.includes('trick') && forms.furigana[t.from]?.length && forms.furigana[t.to]?.length)
    shuffle(candidates)
    const numQuestions = Math.max(1, parseInt(options.numQuestions, 10) || 0)
    const specs = candidates.slice(0, numQuestions).map((transformation) => ({ entry, transformation, id: entry + '::' + transformation.from + '::' + transformation.to }))
    beginSession(specs, options, `No questions for "${entry}".`)
  }

  // Starts the drill once its Word is found. The key leaves the URL, so that a reload does not start it again.
  useEffect(() => {
    if (!drillWord || !drillWords) return
    setDrillWord(null)
    window.history.replaceState(null, '', window.location.pathname)
    startWordDrill(drillWord)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- startWordDrill reads the current render's Words
  }, [drillWord, drillWords])

  function startQuizWith(opts: QuizOptions, pool: string[], size: number) {
    // A pool smaller than the requested length gives a shorter quiz, never a repeated question.
    const numQuestions = Math.min(Math.max(1, parseInt(opts.numQuestions, 10) || 0), size)
    const specs: QuestionSpec[] = []
    const pickedIds = new Set<string>()

    // Picks are random, so allow extra draws for repeats (and rare trick questions) before giving up.
    for (let draw = 0; specs.length < numQuestions && draw < numQuestions * 20; draw++) {
      const spec = pickQuestionSpec({ words, conjugations, readingConjugations, transformations, questionPool: pool, options: opts })
      if (!spec) break
      if (pickedIds.has(spec.id)) continue
      pickedIds.add(spec.id)
      specs.push(spec)
    }

    beginSession(specs, opts, 'Not enough available questions for the current filters.')
  }

  function beginSession(specs: QuestionSpec[], opts: QuizOptions, emptyError: string) {
    if (specs.length === 0) {
      setStartError(emptyError)
      return
    }

    setStartError(null)
    const newSession = startSession(specs)
    setSession(newSession)
    setScreen('quiz')
    renderCurrent(currentSpec(newSession)!, opts)
  }

  function submitAnswer(response: string) {
    if (session && jlptQuestion) return submitJlptAnswer(response, jlptQuestion)
    if (session && particleQuestion) return submitParticleAnswer(response.trim(), particleQuestion)
    if (!session || !questionData) return

    const trimmed = response.trim()
    const correct = questionData.answerKanji.includes(trimmed) || questionData.answerKana.includes(trimmed)
    const spec = currentSpec(session)!
    const { givenWordHtml, givenReading, explanation: { rule } } = questionData

    const nextSession = recordAnswer(session, spec, {
      id: spec.id,
      question: shortWording(spec.transformation, words[spec.entry].group),
      // The Meaning Quiz shows the reading below the Word; a list has it as furigana.
      givenWordHtml: givenReading ? wordWithParenReading(givenWordHtml, givenReading) : givenWordHtml,
      response: trimmed,
      answer: questionData.answerPlain,
      correct,
      answerKanji: questionData.answerKanji,
      answerKana: questionData.answerKana,
      page: rule ? { href: rule.formHref, name: formPageName(rule.formHref) } : undefined,
    })

    finishAnswer(nextSession, correct, trimmed)
  }

  function submitParticleAnswer(response: string, particle: NonNullable<ReturnType<typeof particleOnScreen>>) {
    const spec = currentSpec(session!)!
    const correct = particleAnswerAccepted(response, particle.particle)
    const nextSession = recordAnswer(session!, spec, {
      id: spec.id,
      question: particle.en,
      givenWordHtml: escapeHtml(particle.ja.slice(0, particle.blank[0]) + '＿' + particle.ja.slice(particle.blank[1])),
      response,
      answer: [particle.particle],
      correct,
      answerKanji: [particle.particle],
      answerKana: [particle.particle],
      page: { href: `/particles/${particle.slug}`, name: particle.particle },
    })
    finishAnswer(nextSession, correct, response)
  }

  function submitJlptAnswer(response: string, q: JlptQuestion) {
    const spec = currentSpec(session!)!
    const answer = q.choices[q.answer]
    const type = JLPT_TYPES.find((t) => t.id === q.type)!
    const nextSession = recordAnswer(session!, spec, {
      id: spec.id,
      question: `${type.en} (${type.ja})`,
      givenWordHtml: jlptStemHtml(q),
      response,
      answer: [answer],
      correct: response === answer,
      answerKanji: [answer],
      answerKana: [answer],
      stem: q.stem,
    })
    finishAnswer(nextSession, response === answer, response)
  }

  function finishAnswer(nextSession: SessionState, correct: boolean, response: string) {
    setSession(nextSession)
    setFeedback({ correct, response })

    if (correct && options.flags.go_to_next_question) {
      proceedFrom(nextSession)
    }
  }

  function proceedFrom(nextSession: SessionState) {
    if (isSessionComplete(nextSession)) {
      setScreen('score')
      return
    }
    renderCurrent(currentSpec(nextSession)!)
  }

  function proceed() {
    if (!session) return
    proceedFrom(session)
  }

  /** Ends the session early, going straight to the score screen with whatever's been attempted so far. */
  function endSession() {
    if (!session) return
    setScreen('score')
  }

  /** A new session with each question that was not completed. The options cannot change during a session, so the display and the Answer Style stay. */
  function practiseAgain() {
    const missed = session ? missedSpecs(session) : []
    if (missed.length > 0) beginSession(missed, options, '')
  }

  function toggleHint() {
    setShowHint((prev) => !prev)
  }

  function backToStart() {
    setSession(null)
    setQuestionData(null)
    setParticleQuestion(null)
    setJlptQuestion(null)
    setStartError(null)
    setScreen('options')
  }

  const history = useMemo(() => (session ? groupLogByQuestion(session.log) : []), [session])

  return {
    options,
    mode,
    screen,
    session,
    questionData,
    feedback,
    showHint,
    // The loading message goes away when the questions are there.
    startError: startError === LOADING_ERROR && !loading ? null : startError,
    poolSize,
    loading,
    particleData,
    particleQuestion,
    jlptQuestion,
    jlptLevels,
    jlptSections,
    jlptSection,
    jlptTypes,
    history,
    setFlag,
    setFlags,
    setMode,
    setJlpt,
    setQuestionFocus,
    setNumQuestions,
    setDisplayMode,
    setAnswerStyle,
    resetToDefaults,
    startQuiz,
    submitAnswer,
    proceed,
    endSession,
    practiseAgain,
    toggleHint,
    backToStart,
  }
}
