import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import wordsData from '@/data/words.json'
import { DEFAULT_OPTIONS, GROUP_OPTION_KEYS, type WordsMap } from '@/engine'
import { useQuizEngine } from './useQuizEngine'

const words = wordsData as unknown as WordsMap

function clearCookies() {
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim()
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
  })
}

describe('useQuizEngine', () => {
  beforeEach(() => {
    localStorage.clear()
    clearCookies() // old saved Preset data lived in a cookie
  })

  it('toggleHint flips showHint, and it resets to false on the next question', () => {
    const hook = renderHook(() => useQuizEngine())
    act(() => hook.result.current.setNumQuestions('3'))
    act(() => hook.result.current.startQuiz())
    expect(hook.result.current.showHint).toBe(false)

    act(() => hook.result.current.toggleHint())
    expect(hook.result.current.showHint).toBe(true)

    // Submitting a wrong answer and moving on should clear the hint for the next question.
    act(() => hook.result.current.submitAnswer('__never_matches__'))
    act(() => hook.result.current.proceed())
    expect(hook.result.current.showHint).toBe(false)
  })

  it('always leaves feedback in place after answering (correct or not) so the explanation shows by default', () => {
    const hook = renderHook(() => useQuizEngine())
    act(() => hook.result.current.setNumQuestions('3'))
    act(() => hook.result.current.startQuiz())

    act(() => hook.result.current.submitAnswer('__never_matches__'))
    expect(hook.result.current.feedback).toEqual({ outcome: 'wrong', response: '__never_matches__' })

    act(() => hook.result.current.proceed())
    expect(hook.result.current.feedback).toBeNull()

    const rightAnswer = hook.result.current.questionData!.answerKanji[0]
    act(() => hook.result.current.submitAnswer(rightAnswer))
    // go_to_next_question defaults to off, so a correct answer still leaves feedback visible.
    expect(hook.result.current.feedback).toEqual({ outcome: 'correct', response: rightAnswer })
  })

  it('auto-advances past feedback on a correct answer when go_to_next_question is enabled', () => {
    const hook = renderHook(() => useQuizEngine())
    act(() => {
      hook.result.current.setFlag('go_to_next_question', true)
      hook.result.current.setNumQuestions('3')
    })
    act(() => hook.result.current.startQuiz())

    const masteredBefore = hook.result.current.session!.masteredCount
    const rightAnswer = hook.result.current.questionData!.answerKanji[0]
    act(() => hook.result.current.submitAnswer(rightAnswer))

    // Advanced straight through: no feedback left showing, and the next question is already loaded.
    expect(hook.result.current.feedback).toBeNull()
    expect(hook.result.current.session!.masteredCount).toBe(masteredBefore + 1)
  })

  it('accepts either the kanji or the kana form of the answer as correct', () => {
    const hook = renderHook(() => useQuizEngine())
    act(() => hook.result.current.setNumQuestions('3'))
    act(() => hook.result.current.startQuiz())

    const kanaAnswer = hook.result.current.questionData!.answerKana[0]
    act(() => hook.result.current.submitAnswer(kanaAnswer))
    expect(hook.result.current.feedback?.outcome).toBe('correct')
  })

  describe('option setters', () => {
    it('setFlag updates a single flag', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setFlag('potential', true))
      expect(hook.result.current.options.flags.potential).toBe(true)
    })

    it('setFlags updates every listed key to the same value in one go', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setFlags(['potential', 'passive', 'causative'], true))
      expect(hook.result.current.options.flags).toMatchObject({ potential: true, passive: true, causative: true })
    })

    it('setQuestionFocus updates the focus filter', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setQuestionFocus('potential'))
      expect(hook.result.current.options.questionFocus).toBe('potential')
    })

    it('setNumQuestions updates the question count', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setNumQuestions('42'))
      expect(hook.result.current.options.numQuestions).toBe('42')
    })

    it('setDisplayMode updates the display mode', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setDisplayMode('kana'))
      expect(hook.result.current.options.displayMode).toBe('kana')
    })

    it('resetToDefaults restores every option back to DEFAULT_OPTIONS', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => {
        hook.result.current.setFlag('potential', true)
        hook.result.current.setNumQuestions('99')
        hook.result.current.setDisplayMode('kana')
      })
      act(() => hook.result.current.resetToDefaults())
      expect(hook.result.current.options).toEqual(DEFAULT_OPTIONS)
    })
  })

  describe('persisted options', () => {
    it('persists option changes to localStorage, and a fresh mount picks them up', () => {
      const hook1 = renderHook(() => useQuizEngine())
      act(() => hook1.result.current.setNumQuestions('55'))
      hook1.unmount()

      const hook2 = renderHook(() => useQuizEngine())
      expect(hook2.result.current.options.numQuestions).toBe('55')
    })

    it('migrates an old-format flags.kana into the new displayMode field', () => {
      localStorage.setItem('conjugationDrillOptions', JSON.stringify({ flags: { kana: true } }))
      const hook = renderHook(() => useQuizEngine())
      expect(hook.result.current.options.displayMode).toBe('kana')
    })

    it('migrates an old-format flags.furigana_always into kanji-paren display mode', () => {
      localStorage.setItem('conjugationDrillOptions', JSON.stringify({ flags: { furigana_always: true } }))
      const hook = renderHook(() => useQuizEngine())
      expect(hook.result.current.options.displayMode).toBe('kanji-paren')
    })

    it('ignores old saved Preset data: a broken Preset cookie does not break the page (issue #114)', () => {
      document.cookie = `conjugationDrillPresets=${encodeURIComponent('{not valid json')}; path=/`
      const hook = renderHook(() => useQuizEngine())
      expect(hook.result.current.options).toEqual(DEFAULT_OPTIONS)
    })

    it('falls back to defaults when the stored value is corrupt JSON, rather than crashing', () => {
      localStorage.setItem('conjugationDrillOptions', '{not valid json')
      const hook = renderHook(() => useQuizEngine())
      expect(hook.result.current.options).toEqual(DEFAULT_OPTIONS)
    })
  })

  describe('poolSize', () => {
    it('shrinks when a verb group filter is turned off', () => {
      const hook = renderHook(() => useQuizEngine())
      const before = hook.result.current.poolSize
      act(() => hook.result.current.setFlag('godan', false))
      expect(hook.result.current.poolSize).toBeLessThan(before)
    })
  })

  describe('session lifecycle', () => {
    it('naturally completing the last question (via proceed, not just auto-advance) moves to the score screen', () => {
      const hook = renderHook(() => useQuizEngine())
      // Separate act() calls: startQuiz reads options.numQuestions from its own render's
      // closure, so '1' must actually have taken effect before startQuiz runs.
      act(() => hook.result.current.setNumQuestions('1'))
      act(() => hook.result.current.startQuiz())
      expect(hook.result.current.session!.totalQuestions).toBe(1)

      const rightAnswer = hook.result.current.questionData!.answerKanji[0]
      act(() => hook.result.current.submitAnswer(rightAnswer))
      expect(hook.result.current.screen).toBe('quiz') // feedback is showing, not auto-advanced

      act(() => hook.result.current.proceed())
      expect(hook.result.current.screen).toBe('score')
    })

    it('endSession moves straight to the score screen without requiring the session to complete', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setNumQuestions('5'))
      act(() => hook.result.current.startQuiz())
      expect(hook.result.current.screen).toBe('quiz')

      act(() => hook.result.current.endSession())
      expect(hook.result.current.screen).toBe('score')
    })

    it('endSession does nothing when no session has started', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.endSession())
      expect(hook.result.current.screen).toBe('options')
    })

    it('backToStart clears the session/questionData and returns to the options screen', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setNumQuestions('3'))
      act(() => hook.result.current.startQuiz())
      act(() => hook.result.current.endSession())

      act(() => hook.result.current.backToStart())
      expect(hook.result.current.screen).toBe('options')
      expect(hook.result.current.session).toBeNull()
      expect(hook.result.current.questionData).toBeNull()
    })

    it('never repeats a question, and starts a shorter quiz when the pool is smaller than the requested length', () => {
      const hook = renderHook(() => useQuizEngine())
      // Only the いい adjective with two Forms: a pool of a few questions, far fewer than 50.
      act(() => {
        hook.result.current.setFlags([...GROUP_OPTION_KEYS, 'trick'], false)
        hook.result.current.setFlags(['ii', 'plain', 'negative'], true)
        hook.result.current.setFlags(['polite', 'past'], false)
        hook.result.current.setNumQuestions('50')
      })
      const poolSize = hook.result.current.poolSize
      expect(poolSize).toBeGreaterThan(0)
      expect(poolSize).toBeLessThan(50)

      act(() => hook.result.current.startQuiz())
      const { queue, totalQuestions } = hook.result.current.session!
      const ids = queue.map((spec) => spec.id)
      expect(new Set(ids).size).toBe(ids.length)
      expect(totalQuestions).toBe(ids.length)
      expect(totalQuestions).toBeLessThanOrEqual(poolSize)
    })

    describe('the session has exactly the number of questions that "Your session" shows (issue #190)', () => {
      type Hook = { result: { current: ReturnType<typeof useQuizEngine> } }
      const PARTICLES = Object.keys(DEFAULT_OPTIONS.flags).filter((key) => key.startsWith('particle:'))
      /** Starts the same session some times, because the questions are random. */
      function expectPromised(hook: Hook, count: string, times = 4) {
        act(() => hook.result.current.setNumQuestions(count))
        const { poolSize } = hook.result.current
        expect(poolSize).toBeGreaterThan(0)
        for (let i = 0; i < times; i++) {
          act(() => hook.result.current.startQuiz())
          const { queue, totalQuestions } = hook.result.current.session!
          expect(new Set(queue.map((spec) => spec.id)).size).toBe(queue.length)
          expect(totalQuestions).toBe(Math.min(Number(count), poolSize))
          act(() => hook.result.current.endSession())
          act(() => hook.result.current.backToStart())
        }
        return poolSize
      }
      const onlyGroup = (hook: Hook, group: string) => act(() => {
        hook.result.current.setFlags(GROUP_OPTION_KEYS, false)
        hook.result.current.setFlag(group, true)
      })

      it.each([true, false])('Conjugation, with trick questions: %s', (trick) => {
        const hook = renderHook(() => useQuizEngine(''))
        act(() => hook.result.current.setFlag('trick', trick))
        onlyGroup(hook, 'kuru')
        // 来る in 4 Forms: 8 changes, and with trick questions one for each Form.
        expect(expectPromised(hook, '20')).toBe(trick ? 12 : 8)
        for (const count of ['1', '7', '11']) expectPromised(hook, count)

        for (const group of ['iku', 'aru', 'tou', 'honorific']) {
          onlyGroup(hook, group)
          expectPromised(hook, '20')
          expectPromised(hook, '999')
        }
        onlyGroup(hook, 'iku')
        act(() => hook.result.current.setQuestionFocus('past'))
        expectPromised(hook, '20')
        expectPromised(hook, '3')
      })

      it('the Meaning Quiz', () => {
        const hook = renderHook(() => useQuizEngine('mode=meaning'))
        onlyGroup(hook, 'kuru')
        expect(expectPromised(hook, '20')).toBe(4)
        expectPromised(hook, '3')
      })

      it('Fill-in-the-Blank', async () => {
        const hook = renderHook(() => useQuizEngine(''))
        act(() => hook.result.current.setFlag('fill_in_blank', true))
        await waitFor(() => expect(hook.result.current.loading).toBe(false), { timeout: 60_000 })
        onlyGroup(hook, 'kuru')
        expectPromised(hook, '20')
        expectPromised(hook, '2')
      })

      it('Particles', async () => {
        const hook = renderHook(() => useQuizEngine('mode=particles'))
        await waitFor(() => expect(hook.result.current.loading).toBe(false), { timeout: 60_000 })
        act(() => hook.result.current.setFlags(PARTICLES.slice(1), false))
        expectPromised(hook, '999')
        expectPromised(hook, '5')
      })

      it('the JLPT Drill', async () => {
        const hook = renderHook(() => useQuizEngine('mode=jlpt'))
        await waitFor(() => expect(hook.result.current.loading).toBe(false), { timeout: 60_000 })
        act(() => hook.result.current.setJlpt({ off: hook.result.current.jlptTypes.slice(1).map((t) => t.id) }))
        expectPromised(hook, '9999', 1)
        expectPromised(hook, '5')
      })
    })

    it('Start does nothing when the filters allow no valid questions', () => {
      const hook = renderHook(() => useQuizEngine())
      // Separate act() calls: startQuiz reads the memoized questionPool from its own render's
      // closure, so it must run in a render *after* setFlags has actually taken effect.
      act(() => {
        // Turn off every verb/adjective group - no word can pass the filter at all.
        hook.result.current.setFlags(GROUP_OPTION_KEYS, false)
      })
      act(() => hook.result.current.startQuiz())

      expect(hook.result.current.session).toBeNull()
      expect(hook.result.current.screen).toBe('options')
    })
  })

  describe('Practise this Word (issue #23)', () => {
    afterEach(() => window.history.replaceState(null, '', '/'))

    it('/practice?word=<key> starts a quiz with only that Word, then drops the key from the URL', () => {
      window.history.replaceState(null, '', '/practice?word=' + encodeURIComponent('食べる'))
      const hook = renderHook(() => useQuizEngine())
      expect(hook.result.current.screen).toBe('quiz')
      expect(hook.result.current.session!.queue.every((spec) => spec.entry === '食べる')).toBe(true)
      expect(hook.result.current.session!.queue.length).toBe(Number(DEFAULT_OPTIONS.numQuestions))
      expect(window.location.search).toBe('')
    })

    it('loads the JMdict Words first for a Word that is not curated', async () => {
      window.history.replaceState(null, '', '/practice?word=' + encodeURIComponent('明白だ'))
      const hook = renderHook(() => useQuizEngine())
      await waitFor(() => expect(hook.result.current.screen).toBe('quiz'), { timeout: 60_000 })
      expect(hook.result.current.session!.queue.every((spec) => spec.entry === '明白だ')).toBe(true)
    })

    // Every object has a "constructor", so a plain lookup would find one.
    it.each(['__no_such_word__', 'constructor', '__proto__'])('says so when the Word does not exist: %s (issues #23 and #205)', async (word) => {
      window.history.replaceState(null, '', '/practice?word=' + word)
      const hook = renderHook(() => useQuizEngine())
      await waitFor(() => expect(hook.result.current.startError).toMatch(/no Word/), { timeout: 60_000 })
      expect(hook.result.current.screen).toBe('options')
    })
  })

  describe('Fill-in-the-Blank Questions (issue #9)', () => {
    async function fillInBlankHook() {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setFlag('fill_in_blank', true))
      expect(hook.result.current.loading).toBe(true)
      // The first import of the sentence data compiles a large JSON file, so it can take longer than the 1 s default.
      await waitFor(() => expect(hook.result.current.loading).toBe(false), { timeout: 60_000 })
      return hook
    }

    it('shows how many Fill-in-the-Blank Questions the filters allow, once the sentences load', async () => {
      const hook = await fillInBlankHook()
      expect(hook.result.current.poolSize).toBeGreaterThan(100)
      const all = hook.result.current.poolSize
      act(() => hook.result.current.setFlag('past', false))
      expect(hook.result.current.poolSize).toBeLessThan(all)
    })

    it('shows a sentence in every question, and accepts the Accepted Answers of the sentence Form', async () => {
      const hook = await fillInBlankHook()
      act(() => hook.result.current.setNumQuestions('15'))
      act(() => hook.result.current.startQuiz())
      expect(hook.result.current.screen).toBe('quiz')
      expect(hook.result.current.session!.totalQuestions).toBe(15)

      for (let i = 0; i < 15; i++) {
        const data = hook.result.current.questionData!
        expect(data.sentence, data.spec.id).not.toBeNull()
        expect(data.sentence!.before + data.sentence!.blank + data.sentence!.after).toBe(data.spec.sentence!.jp)
        expect(data.questionPhrase).toMatch(/^Fill in the blank\. Use the .+\.$/)
        act(() => hook.result.current.submitAnswer(data.sentence!.blank))
        expect(hook.result.current.feedback!.outcome, data.spec.id).toBe('correct')
        act(() => hook.result.current.proceed())
      }
      expect(hook.result.current.screen).toBe('score')
    })
  })

  describe('Answer Style (issue #116)', () => {
    it('remembers the Answer Style after a reload; old saved options without one are Typed', () => {
      localStorage.setItem('conjugationDrillOptions', JSON.stringify({ numQuestions: '5' }))
      const hook = renderHook(() => useQuizEngine())
      expect(hook.result.current.options.answerStyle).toBe('typed')
      act(() => hook.result.current.setAnswerStyle('choice'))
      hook.unmount()
      expect(renderHook(() => useQuizEngine()).result.current.options.answerStyle).toBe('choice')
    })

    it('a Choice quiz asks 4 choices; the Accepted Answer is right and a Distractor is wrong', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setAnswerStyle('choice'))
      act(() => hook.result.current.startQuiz())
      const choices = hook.result.current.questionData!.choices!
      expect(choices).toHaveLength(4)

      act(() => hook.result.current.submitAnswer(choices.find((c) => !c.accepted)!.text))
      expect(hook.result.current.feedback!.outcome).toBe('wrong')
      act(() => hook.result.current.proceed())
      // The question comes back later; answer the next one right.
      act(() => hook.result.current.submitAnswer(hook.result.current.questionData!.choices!.find((c) => c.accepted)!.text))
      expect(hook.result.current.feedback!.outcome).toBe('correct')
    })
  })

  describe('Meaning Quiz (issue #118)', () => {
    it('asks a Word in a Form for its English meaning, in Choice style even when the saved Answer Style is Typed', () => {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setFlag('meaning_quiz', true))
      expect(hook.result.current.options.answerStyle).toBe('typed')
      expect(hook.result.current.poolSize).toBeGreaterThan(0)

      act(() => hook.result.current.setNumQuestions('3'))
      act(() => hook.result.current.startQuiz())
      const q = hook.result.current.questionData!
      expect(q.spec.transformation.type).toBe('meaning')
      expect(words[q.spec.entry].unverified).toBeFalsy()
      expect(q.choices).toHaveLength(4)
      expect(hook.result.current.session!.totalQuestions).toBe(3)

      act(() => hook.result.current.submitAnswer(q.choices!.find((c) => c.accepted)!.text))
      expect(hook.result.current.feedback!.outcome).toBe('correct')
    })
  })

  describe('saved quiz, and no Review or Scenes (issues #5, #115)', () => {
    type Hook = { result: { current: ReturnType<typeof useQuizEngine> } }
    const answerRight = (hook: Hook) => act(() => hook.result.current.submitAnswer(hook.result.current.questionData!.answerKanji[0]))
    const answerWrong = (hook: Hook) => act(() => hook.result.current.submitAnswer('__never_matches__'))
    const next = (hook: Hook) => act(() => hook.result.current.proceed())

    function startQuiz(count: string) {
      const hook = renderHook(() => useQuizEngine())
      act(() => hook.result.current.setNumQuestions(count))
      act(() => hook.result.current.startQuiz())
      return hook
    }

    it('answers save nothing but the unfinished quiz (issue #115)', () => {
      const hook = startQuiz('1')
      answerWrong(hook)
      next(hook)
      answerRight(hook)
      next(hook)
      expect(hook.result.current.screen).toBe('score')
      expect(localStorage.getItem('conjugationDrillProgress')).toBeNull()
    })

    it('resumes an unfinished quiz after a page reload, and forgets it once the quiz ends', () => {
      const hook = startQuiz('3')
      answerRight(hook)
      next(hook)
      const { session, questionData } = hook.result.current
      hook.unmount()

      const reloaded = renderHook(() => useQuizEngine())
      expect(reloaded.result.current.screen).toBe('quiz')
      expect(reloaded.result.current.session).toEqual(session)
      expect(reloaded.result.current.questionData!.spec).toEqual(questionData!.spec)

      act(() => reloaded.result.current.endSession())
      reloaded.unmount()
      // Another tab, or a later visit.
      sessionStorage.clear()
      expect(renderHook(() => useQuizEngine()).result.current.screen).toBe('options')
    })

    it.each(['conjugation', 'meaning', 'particles', 'jlpt'] as const)('/practice?mode=%s selects that mode like a click, also over a saved mode (issue #190)', (mode) => {
      const saved = renderHook(() => useQuizEngine(''))
      act(() => saved.result.current.setMode(mode === 'particles' ? 'jlpt' : 'particles'))
      saved.unmount()

      window.history.replaceState(null, '', `/practice?mode=${mode}`)
      const linked = renderHook(() => useQuizEngine())
      expect(linked.result.current.screen).toBe('options')
      expect(linked.result.current.mode).toBe(mode)
      linked.unmount()
      // The mode leaves the URL, so that a reload keeps the learner's next choice.
      expect(window.location.search).toBe('')
      expect(renderHook(() => useQuizEngine()).result.current.mode).toBe(mode)
    })

    it.each(['scenes', 'review'])('/practice?mode=%s opens the normal options screen (issue #115)', (mode) => {
      const hook = renderHook(() => useQuizEngine(`mode=${mode}`))
      expect(hook.result.current.screen).toBe('options')
      expect(hook.result.current.session).toBeNull()
    })
  })
})
