import { useEffect, useRef, useState } from 'react'
import { JLPT_LEVELS, type JlptLevel, type SayItQuestion } from '@/engine'
import { ownValue } from '@/lib/utils'
import { loadSayItLevel } from './sayItContent'
import { loadSayItPatterns, type SayItPatterns } from './sayItPatterns'

/** The one Grammar Pattern of Say It as the setup shows it. 'none': the site has no question for it, or no such pattern. */
function limitTo(pattern: string, patterns: SayItPatterns | 'failed' | null) {
  if (!patterns) return { status: 'loading' as const }
  if (patterns === 'failed') return { status: 'failed' as const }
  const found = ownValue(patterns, pattern)
  return found ? { status: 'known' as const, ...found } : { status: 'none' as const }
}

/** What Say It needs before its session: the one Grammar Pattern of its link, which stays in the URL while the setup is open, and the sentences, which load at the start. */
export function useSayIt(openedPattern: string | null, onSetup: boolean) {
  /** The slug of the one Grammar Pattern that Say It asks about, or null for all patterns (issue #225). It comes from the link, so it can be anything. */
  const [pattern, setPattern] = useState(openedPattern)
  // The mode leaves the URL, so that a reload keeps the learner's next choice. The pattern is only there for a reload of the setup: a session saves its own.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const before = params.toString()
    params.delete('mode')
    if (pattern !== null && onSetup) params.set('pattern', pattern)
    else params.delete('pattern')
    if (params.toString() !== before) window.history.replaceState(null, '', window.location.pathname + (params.size ? `?${params}` : ''))
  }, [onSetup, pattern])
  const [patterns, setPatterns] = useState<SayItPatterns | 'failed' | null>(null)
  useEffect(() => {
    if (pattern === null || !onSetup || patterns) return
    let cancelled = false
    loadSayItPatterns().then(
      (found) => !cancelled && setPatterns(found),
      () => !cancelled && setPatterns('failed'),
    )
    return () => {
      cancelled = true
    }
  }, [pattern, onSetup, patterns])
  const limit = pattern === null ? null : limitTo(pattern, patterns)
  /** The start that waits for its sentences. Another choice in the setup cancels it. */
  const pendingStart = useRef<object | null>(null)
  const [starting, setStarting] = useState(false)
  useEffect(() => () => void (pendingStart.current = null), [])

  function cancelStart() {
    pendingStart.current = null
    setStarting(false)
  }

  /** The questions of the levels that are on, or of the one Grammar Pattern. Null when there is nothing to start, or another choice cancelled it. */
  async function loadQuestions(off: JlptLevel[]): Promise<SayItQuestion[] | 'failed' | null> {
    let levels = JLPT_LEVELS.filter((level) => !off.includes(level))
    if ((pattern === null ? levels.length === 0 : limit?.status === 'none') || pendingStart.current) return null
    const start = (pendingStart.current = {})
    setStarting(true)
    let questions: SayItQuestion[] | 'failed'
    try {
      if (pattern !== null) {
        const found = patterns && patterns !== 'failed' ? patterns : await loadSayItPatterns()
        if (pendingStart.current !== start) return null
        setPatterns(found)
        const only = ownValue(found, pattern)
        // The setup now says that the pattern has no sentences.
        if (!only) {
          cancelStart()
          return null
        }
        levels = [only.level]
      }
      questions = (await Promise.all(levels.map(loadSayItLevel))).flat().filter((q) => pattern === null || q.pattern === pattern)
    } catch {
      questions = 'failed'
    }
    if (pendingStart.current !== start) return null
    cancelStart()
    return questions
  }

  return { pattern, setPattern, limit, starting, cancelStart, loadQuestions }
}
