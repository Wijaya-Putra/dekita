import { useEffect, useMemo, useRef, useState } from 'react'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import {
  buildQuestionData,
  buildQuestionPool,
  calculateAllConjugations,
  calculateAllReadingConjugations,
  calculateTransformations,
  countQuestions,
  currentSpec,
  DEFAULT_OPTIONS,
  drillTransformations,
  fillInBlankSpecs,
  getVerbForms,
  gradeSayIt,
  groupLogByQuestion,
  isSessionComplete,
  kanjiForm,
  JLPT_LEVELS,
  JLPT_SECTIONS,
  JLPT_TYPES,
  meaningQuizSpecs,
  missedSpecs,
  particleAnswerAccepted,
  particleChoices,
  particleQuizSpecs,
  pickQuestionSpecs,
  pickSayItQuestions,
  questionCount,
  recordAnswer,
  sayItId,
  sayItSteps,
  sayItText,
  shortWording,
  shuffled,
  startSession,
  wordWithParenReading,
  type JlptLevel,
  type JlptOptions,
  type JlptQuestion,
  type JlptType,
  type ParticleQuestionsMap,
  type QuestionData,
  type QuestionSpec,
  type QuizOptions,
  type FormStep,
  type Rules,
  type SayItGrade,
  type SayItOptions,
  type SayItQuestion,
  type SentencesMap,
  type SessionState,
  type VerbFormSet,
  type WordsMap,
} from '@/engine'
import { ownValue } from '@/lib/utils'
import { JLPT_CONTENT, loadJlptLevel } from './jlptContent'
import { loadSayItLevel } from './sayItContent'
import { loadSayItPatterns, type SayItPatterns } from './sayItPatterns'
import { isWordSpec, loadScore, loadStoredOptions, loadUnfinishedQuiz, quizToSave, saveScore, saveUnfinishedQuiz } from './savedQuiz'
import { modeFlags, modeInUrl, modeOf, OPTIONS_STORAGE_KEY, type Mode } from './modes'

const curatedWords = wordsData as unknown as WordsMap
const rules = rulesData as unknown as Rules
/** Say It explains a sentence with the curated Words only: the Words that another mode loads would change what a reply gets, and 損だ is not the そんな of そんな気がする. */
const SAY_IT_GRAMMAR = { words: curatedWords, rules }
type Screen = 'options' | 'quiz' | 'score'

/** What /practice opens with: the score of this tab, the unfinished quiz, or the setup. A link with a mode, a Word or a Grammar Pattern always opens the setup or its own quiz, and ends the score. */
function openPractice(search: string) {
  const params = new URLSearchParams(search)
  const stored = loadStoredOptions()
  const unfinished = loadUnfinishedQuiz(stored)
  if (params.has('mode') || params.has('word') || params.has('pattern')) {
    // A link such as /practice?mode=meaning selects its mode as a click does.
    const mode = modeInUrl(search)
    const options = mode ? { ...stored, flags: { ...stored.flags, ...modeFlags(mode) } } : stored
    return { screen: 'options' as const, session: null, options, unfinishedQuiz: unfinished, words: unfinished?.words, pattern: mode === 'say-it' ? params.get('pattern') : null }
  }
  const score = loadScore(stored)
  if (score) return { ...score, screen: 'score' as const, unfinishedQuiz: unfinished, words: { ...unfinished?.words, ...score.words } }
  if (unfinished) return { ...unfinished, screen: 'quiz' as const, unfinishedQuiz: null }
  return { screen: 'options' as const, session: null, options: stored, unfinishedQuiz: null, words: {}, pattern: null }
}

/** The one Grammar Pattern of Say It as the setup shows it. 'none': the site has no question for it, or no such pattern. */
function limitTo(pattern: string, patterns: SayItPatterns | 'failed' | null) {
  if (!patterns) return { status: 'loading' as const }
  if (patterns === 'failed') return { status: 'failed' as const }
  const found = ownValue(patterns, pattern)
  return found ? { status: 'known' as const, ...found } : { status: 'none' as const }
}

/** The Particle Question on screen: its sentence, the Particle's slug for the link to its page, and the 4 choices in Choice style. */
function particleOnScreen(spec: QuestionSpec, options: QuizOptions) {
  const p = spec.particle
  if (!p) return null
  return { ...p, slug: spec.entry, choices: options.answerStyle === 'choice' ? particleChoices(p.particle, p.ja, p.blank) : null }
}

const LOADING_ERROR = 'The questions are still loading. Try again in a moment.'

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** A question that asks no Form change has a placeholder for its transformation. */
const noTransformation = (name: string) => ({ from: name, to: name, phrase: name, type: name, from_tags: [], to_tags: [], tags: [] })

const sayItSpec = (q: SayItQuestion): QuestionSpec => ({ id: `say-it-${sayItId(q)}-${q.pattern}`, entry: q.pattern, transformation: noTransformation('say-it'), sayIt: q })

/** What the log keeps of a Say It question, for the score screen. */
function sayItEntry({ id }: QuestionSpec, { en, ja, style, pattern, patternName, source }: SayItQuestion) {
  const real = sayItText(ja)
  return { id, question: en, givenWordHtml: escapeHtml(real), answer: [real], sayIt: { ja, style, source }, page: { href: `/grammar/${pattern}`, name: patternName } }
}

/** A JLPT Drill question as a session spec. */
const jlptSpec = (q: JlptQuestion): QuestionSpec => ({
  id: q.id,
  entry: q.type,
  transformation: noTransformation('jlpt'),
  jlpt: q,
})

export interface Feedback {
  correct: boolean
  /** Neither correct nor wrong: the answer has different grammar, or the site could not check it. */
  neutral?: boolean
  /** The learner opened the answer (issue #216): missed, but not wrong. */
  shown?: boolean
  /** The grade of a Say It reply, and how its Target Pattern is built. */
  grade?: SayItGrade
  steps?: FormStep[]
  /** What the result says about the answer. */
  note?: string
  response: string
}

/** search: the URL query. During a client-side navigation window.location still holds the old URL, so /practice passes useSearchParams(). */
export function useQuizEngine(search: string = window.location.search) {
  const [opened] = useState(() => openPractice(search))
  const [options, setOptions] = useState(opened.options)

  // The JMdict Words have no JLPT Level, so they load only when the Learner turns "No level" on; the uncommon ones only when the Learner also widens the Quiz Pool.
  const wantCommon = options.flags.nolevel === true
  const wantUncommon = wantCommon && options.flags.uncommon === true
  const [jmdict, setJmdict] = useState<{ common?: WordsMap; uncommon?: WordsMap }>({})

  // "Practise this Word" on a Dictionary page links to /practice?word=<Word key>.
  const [drillWord, setDrillWord] = useState(() => new URLSearchParams(search).get('word'))
  // Only the one drill Word joins the quiz Words: conjugating a whole JMdict file takes seconds. null: still looking for it.
  const [drillWords, setDrillWords] = useState<WordsMap | null>(() => (drillWord && !ownValue(curatedWords, drillWord) ? null : {}))
  useEffect(() => {
    if (!drillWord || drillWords) return
    let cancelled = false
    const find = async () => {
      for (const load of [() => import('@/data/jmdict-common.json'), () => import('@/data/jmdict-uncommon.json')]) {
        const word = ownValue((await load()).default as unknown as WordsMap, drillWord)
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
  // shortcut: with the uncommon Words (~34k Words) the conjugation takes seconds; cache it per Word when the learner notices.
  const words = useMemo<WordsMap>(() => ({ ...curatedWords, ...jmdict.common, ...jmdict.uncommon, ...opened.words, ...drillWords }), [jmdict, opened, drillWords])

  const conjugations = useMemo(() => calculateAllConjugations(words, rules), [words])
  const readingConjugations = useMemo(() => calculateAllReadingConjugations(words, rules), [words])
  const transformations = useMemo(() => calculateTransformations(conjugations), [conjugations])

  const [screen, setScreen] = useState<Screen>(opened.screen)
  const [session, setSession] = useState<SessionState | null>(opened.session)
  /** The slug of the one Grammar Pattern that Say It asks about, or null for all patterns (issue #225). It comes from the link, so it can be anything. */
  const [pattern, setPattern] = useState(opened.pattern)
  // The mode leaves the URL, so that a reload keeps the learner's next choice. The pattern is only there for a reload of the setup: a session saves its own.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const before = params.toString()
    params.delete('mode')
    if (pattern !== null && screen === 'options') params.set('pattern', pattern)
    else params.delete('pattern')
    if (params.toString() !== before) window.history.replaceState(null, '', window.location.pathname + (params.size ? `?${params}` : ''))
  }, [screen, pattern])
  const [sayItPatterns, setSayItPatterns] = useState<SayItPatterns | 'failed' | null>(null)
  useEffect(() => {
    if (pattern === null || screen !== 'options' || sayItPatterns) return
    let cancelled = false
    loadSayItPatterns().then(
      (found) => !cancelled && setSayItPatterns(found),
      () => !cancelled && setSayItPatterns('failed'),
    )
    return () => {
      cancelled = true
    }
  }, [pattern, screen, sayItPatterns])
  const sayItLimit = pattern === null ? null : limitTo(pattern, sayItPatterns)
  /** The unfinished quiz while the learner is not in it: the setup offers to continue it, and a new quiz replaces it. */
  const [unfinishedQuiz, setUnfinishedQuiz] = useState(opened.unfinishedQuiz)
  const [firstSpec] = useState(() => (opened.screen === 'quiz' ? currentSpec(opened.session!)! : null))
  const [questionData, setQuestionData] = useState<QuestionData | null>(() =>
    firstSpec && isWordSpec(firstSpec) ? buildQuestionData(firstSpec, words, conjugations, options, Math.random, readingConjugations, rules) : null,
  )
  // The question on screen: it stays until Next, though a correct answer already takes it off the queue.
  const [particleQuestion, setParticleQuestion] = useState(() => firstSpec && particleOnScreen(firstSpec, options))
  const [jlptQuestion, setJlptQuestion] = useState<JlptQuestion | null>(firstSpec?.jlpt ?? null)
  const [sayItQuestion, setSayItQuestion] = useState<SayItQuestion | null>(firstSpec?.sayIt ?? null)
  /** The start that waits for its sentences. Another choice in the setup cancels it. */
  const pendingStart = useRef<object | null>(null)
  const [starting, setStarting] = useState(false)
  useEffect(() => () => void (pendingStart.current = null), [])
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(OPTIONS_STORAGE_KEY, JSON.stringify(options))
  }, [options])

  // An unfinished quiz from before issue #190 has no options of its own yet, and the learner can now change the stored ones.
  useEffect(() => {
    if (opened.unfinishedQuiz) saveUnfinishedQuiz(opened.unfinishedQuiz)
  }, [opened])
  // The setup and a score that comes back leave the unfinished quiz alone: another tab can be busy with it.
  useEffect(() => {
    if (!session) return saveScore(null)
    const quiz = quizToSave(session, options, words, pattern)
    // After the last right answer the session is over, though its question is still on screen.
    const over = screen === 'score' || isSessionComplete(session)
    saveScore(over ? quiz : null)
    if (!over) saveUnfinishedQuiz(quiz)
    else if (opened.screen !== 'score' || session !== opened.session) saveUnfinishedQuiz(null)
  }, [screen, session, options, words, pattern, opened])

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
  const sayItMode = mode === 'say-it'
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
          : countQuestions({ words, conjugations, formsByWord, transformations, questionPool, options }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- options.flags, questionFocus and answerStyle on purpose: typing a question count must not recount the pool
    [words, jlptMode, jlptPool, particleMode, particleData, meaningMode, fillMode, sentences, questionPool, transformations, formsByWord, conjugations, options.flags, options.questionFocus, options.answerStyle],
  )

  function cancelStart() {
    pendingStart.current = null
    setStarting(false)
  }

  /** Changes the options. The last start error was about the old ones. */
  function changeOptions(change: (prev: QuizOptions) => QuizOptions) {
    setStartError(null)
    cancelStart()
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
    setPattern(null)
    changeOptions((prev) => ({ ...prev, flags: { ...prev.flags, ...modeFlags(next) } }))
  }

  /** Say It asks about every Grammar Pattern again. */
  function removeSayItLimit() {
    setPattern(null)
    setStartError(null)
    cancelStart()
  }

  function setJlpt(change: Partial<JlptOptions>) {
    changeOptions((prev) => ({ ...prev, jlpt: { ...prev.jlpt, ...change } }))
  }

  function setSayIt(change: Partial<SayItOptions>) {
    changeOptions((prev) => ({ ...prev, sayIt: { ...prev.sayIt, ...change } }))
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
    setSayItQuestion(spec.sayIt ?? null)
    setFeedback(null)
    setShowHint(false)
  }

  function startQuiz() {
    if (sayItMode) startSayIt()
    else if (loading) setStartError(LOADING_ERROR)
    else if (jlptMode) startJlptDrill()
    else if (particleMode) startParticleQuiz()
    else if (meaningMode) startMeaningQuiz()
    else if (fillMode) startFillInBlank()
    else startConjugationQuiz()
  }

  /** A Meaning Quiz: random Word and Form pairs of the Quiz Pool, each asked for its English meaning. */
  function startMeaningQuiz() {
    beginRandomSession(meaningQuizSpecs(words, questionPool, formsByWord, options))
  }

  /** A Particles quiz: random sentences of the checked Particles. */
  function startParticleQuiz() {
    if (!particleData) return
    beginRandomSession(particleQuizSpecs(particleData, options))
  }

  /** A JLPT Drill: random questions of the checked types of the level and section. */
  function startJlptDrill() {
    // The number counts units: questions, or in Reading passages, so that a passage is never cut off.
    beginSession(randomPart(jlptPool).flat().map(jlptSpec))
  }

  /** A Say It session. Its sentences load now, and only for the levels that are on, or for the level of its one Grammar Pattern. */
  async function startSayIt() {
    let levels = JLPT_LEVELS.filter((level) => !options.sayIt.off.includes(level))
    if ((pattern === null ? levels.length === 0 : sayItLimit?.status === 'none') || pendingStart.current) return
    const start = (pendingStart.current = {})
    setStartError(null)
    setStarting(true)
    let questions: SayItQuestion[] = []
    let failed = false
    try {
      if (pattern !== null) {
        const patterns = sayItPatterns && sayItPatterns !== 'failed' ? sayItPatterns : await loadSayItPatterns()
        if (pendingStart.current !== start) return
        setSayItPatterns(patterns)
        const only = ownValue(patterns, pattern)
        // The setup now says that the pattern has no sentences.
        if (!only) return cancelStart()
        levels = [only.level]
      }
      questions = (await Promise.all(levels.map(loadSayItLevel))).flat().filter((q) => pattern === null || q.pattern === pattern)
    } catch {
      failed = true
    }
    if (pendingStart.current !== start) return
    cancelStart()
    if (failed) setStartError('The sentences did not load. Check your internet connection, then press Start again.')
    else beginSession(pickSayItQuestions(shuffled(questions, Math.random), questionCount(options)).map(sayItSpec))
  }

  /** As many random items as the learner asks for, or all when there are fewer. */
  const randomPart = <T,>(items: T[]) => shuffled(items, Math.random).slice(0, questionCount(options))

  /** A quiz of the requested length, picked at random from the specs. */
  const beginRandomSession = (specs: QuestionSpec[]) => beginSession(randomPart(specs))

  /** A quiz of Fill-in-the-Blank Questions: random Word × Form pairs that have an Example Sentence, each with a fresh random sentence. */
  function startFillInBlank() {
    if (!sentences) return
    beginRandomSession(fillInBlankSpecs(words, sentences, questionPool, formsByWord, options))
  }

  /** Why a Word has no drill, if so. */
  function wordDrillError(entry: string): string | null {
    const forms = ownValue(formsByWord, entry)
    if (!forms || words[entry].unverified) return `The Dictionary has no Word "${entry}".`
    return drillTransformations(forms, transformations).length ? null : `No questions for "${entry}".`
  }

  /** A quiz with only one Word: random Forms of that Word, whatever the filters say. */
  function startWordDrill(entry: string) {
    const specs = randomPart(drillTransformations(formsByWord[entry], transformations)).map((transformation) => ({ entry, transformation, id: entry + '::' + transformation.from + '::' + transformation.to }))
    beginSession(specs)
  }

  /** The link to a drill is done. Its key leaves the URL, so that a reload does not start or offer it again. */
  function forgetDrillWord() {
    if (!drillWord) return
    setDrillWord(null)
    window.history.replaceState(null, '', window.location.pathname)
  }

  const drillError = drillWord && drillWords ? wordDrillError(drillWord) : null
  // Starts the drill once its Word is found. With an unfinished quiz the learner chooses first, and until then the key stays in the URL for a reload.
  useEffect(() => {
    if (!drillWord || !drillWords) return
    if (drillError) {
      forgetDrillWord()
      setStartError(drillError)
    } else if (!unfinishedQuiz) startWordDrill(drillWord)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the functions read the current render's Words
  }, [drillWord, drillWords])
  /** The drill that the setup offers beside the unfinished quiz. name: the dictionary form, or null while the Word loads. */
  const offeredDrill =
    drillWord && unfinishedQuiz && !drillError ? { name: drillWords && kanjiForm(words[drillWord].dictionary), start: () => startWordDrill(drillWord) } : null

  /** A Conjugation quiz. A pool smaller than the requested length gives a shorter quiz, never a repeated question. */
  function startConjugationQuiz() {
    beginSession(pickQuestionSpecs({ words, conjugations, formsByWord, transformations, questionPool, options }, questionCount(options)))
  }

  /** Without questions nothing starts: the setup then says what to select. */
  function beginSession(specs: QuestionSpec[]) {
    if (specs.length > 0) showSession(startSession(specs), options)
  }

  function showSession(next: SessionState, opts: QuizOptions) {
    cancelStart()
    setStartError(null)
    forgetDrillWord()
    setUnfinishedQuiz(null)
    setSession(next)
    setScreen('quiz')
    renderCurrent(currentSpec(next)!, opts)
  }

  /** Back to the unfinished quiz, at the same question and with its own options. */
  function continueQuiz() {
    if (!unfinishedQuiz) return
    setOptions(unfinishedQuiz.options)
    setPattern(unfinishedQuiz.pattern)
    showSession(unfinishedQuiz.session, unfinishedQuiz.options)
  }

  function submitAnswer(response: string) {
    if (session && sayItQuestion) return submitSayIt(response, sayItQuestion)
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
      page: rule ? { href: rule.formHref, name: rule.pageName } : undefined,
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
      givenWordHtml: '',
      response,
      answer: [answer],
      correct: response === answer,
      answerKanji: [answer],
      answerKana: [answer],
      stem: q.stem,
    })
    finishAnswer(nextSession, response === answer, response)
  }

  function submitSayIt(response: string, q: SayItQuestion) {
    const spec = currentSpec(session!)!
    const grade = gradeSayIt(response, q, SAY_IT_GRAMMAR)
    const correct = grade.result === 'correct'
    const neutral = !correct && grade.result !== 'wrong'
    setSession(recordAnswer(session!, spec, { ...sayItEntry(spec, q), response, correct, neutral, grade }))
    // The result always stays until Next, also with automatic next: it shows the real sentence.
    setFeedback({ correct, neutral, response, note: grade.note, grade, steps: sayItSteps(q, SAY_IT_GRAMMAR) })
  }

  /** Show answer: the question is missed and comes back later in the session. */
  function showSayItAnswer() {
    if (!session || !sayItQuestion || feedback) return
    const spec = currentSpec(session)!
    setSession(recordAnswer(session, spec, { ...sayItEntry(spec, sayItQuestion), response: '', correct: false, shown: true }))
    setFeedback({ correct: false, shown: true, response: '', note: 'This question comes back later in the session.', steps: sayItSteps(sayItQuestion, SAY_IT_GRAMMAR) })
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
    if (session) beginSession(missedSpecs(session))
  }

  function toggleHint() {
    setShowHint((prev) => !prev)
  }

  function backToStart() {
    setSession(null)
    setQuestionData(null)
    setParticleQuestion(null)
    setJlptQuestion(null)
    setSayItQuestion(null)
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
    sayItQuestion,
    starting,
    jlptLevels,
    jlptSections,
    jlptSection,
    jlptTypes,
    history,
    setFlag,
    setFlags,
    setMode,
    setJlpt,
    setSayIt,
    sayItLimit,
    removeSayItLimit,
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
    unfinishedQuiz,
    offeredDrill,
    continueQuiz,
    toggleHint,
    showSayItAnswer,
    backToStart,
  }
}
