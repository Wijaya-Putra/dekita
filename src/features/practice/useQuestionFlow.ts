import { useEffect, useRef } from 'react'
import type { Feedback } from '@/features/practice/useQuizEngine'
import { playCorrectSfx, playWrongSfx } from '@/lib/sfx'

/** What opens over the page, such as the sound settings: its keys are its own, not the quiz's. */
export const OVERLAYS = '[role=dialog], [role=menu], [role=listbox]'

interface QuestionFlow {
  /** The question on screen; a new object is a new question. */
  question: object | null
  feedback: Feedback | null
  /** The question has 4 choices and no text field. */
  choice: boolean
  /** The text field has a hint, which takes the focus away when it opens or closes. */
  showHint?: boolean
  /** The question is about the same passage as the one before. */
  sameText?: boolean
  /** The question is one part of a page, inside questionRef: it takes the focus only after the first answer, and Enter only from inside it, and plays no sound. */
  inPage?: boolean
  proceed: () => void
}

/** What every question screen does with the focus, the scroll position, the sounds and the Enter key. The screen puts the refs on its elements. */
export function useQuestionFlow({ question, feedback, choice, showHint, sameText, inPage, proceed }: QuestionFlow) {
  const topRef = useRef<HTMLElement>(null)
  /** The question itself, without its passage. */
  const questionRef = useRef<HTMLDivElement>(null)
  const askRef = useRef<HTMLHeadingElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const asking = !feedback
  const inUse = useRef(!inPage)

  // The input stays mounted during feedback, so that a phone keeps its keyboard open. Clear it for each new question.
  // On a page, the first question keeps what the visitor typed before the scripts loaded.
  useEffect(() => {
    if (asking && inUse.current && inputRef.current) inputRef.current.value = ''
  }, [question, asking])

  useEffect(() => {
    if (feedback) inUse.current = true
    if (!inUse.current) return
    // A Choice question has no text box. Its heading gets the focus: a screen reader reads the question, and Tab goes to the first choice.
    // After the answer, Enter or Space on the focused Next goes on.
    if (choice) (feedback ? nextRef : askRef).current?.focus({ preventScroll: true })
    else inputRef.current?.focus()
  }, [choice, feedback, question, showHint])

  // The phone keyboard leaves room for half of the page: show the start of each question, and then its result.
  // The learner has read the passage of the question before, so its next question starts at the question.
  useEffect(() => {
    if (asking) (sameText ? questionRef : topRef).current?.scrollIntoView?.({ block: 'start' })
  }, [question, asking, sameText])
  useEffect(() => {
    if (feedback) resultRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [feedback])

  useEffect(() => {
    if (!feedback || feedback.outcome === 'neutral' || feedback.outcome === 'shown' || inPage) return
    if (feedback.outcome === 'correct') playCorrectSfx()
    else playWrongSfx()
  }, [feedback, inPage])

  // Accessibility: once feedback is showing, Enter advances straight to the next
  // question without a mouse click. Tab keeps its normal job (reaching the audio
  // and End-session buttons), and Enter on a focused button keeps its own action.
  useEffect(() => {
    if (!feedback) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Enter') return
      if (inPage && !questionRef.current?.contains(e.target as Node)) return
      // A key that is still down from the answer must not press Next.
      if (e.repeat) return e.preventDefault()
      if (e.target instanceof Element && e.target.closest(`button, a, ${OVERLAYS}`)) return
      e.preventDefault()
      proceed()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [feedback, proceed, inPage])

  return { topRef, questionRef, askRef, inputRef, resultRef, nextRef }
}
