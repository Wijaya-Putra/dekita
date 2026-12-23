import { useEffect } from 'react'
import { JlptQuizScreen } from './JlptQuizScreen'
import type { Mode } from './modes'
import { OptionsScreen } from './OptionsScreen'
import { ParticleQuizScreen } from './ParticleQuizScreen'
import { QuizScreen } from './QuizScreen'
import { ScoreScreen } from './ScoreScreen'
import { useQuizEngine } from './useQuizEngine'

const screens = { quiz: QuizScreen, score: ScoreScreen, options: OptionsScreen }

/** The screen for the engine's state; a Particle Question and a JLPT Drill question have their own question screens. */
export function PracticeScreen(engine: ReturnType<typeof useQuizEngine>) {
  const quiz = engine.screen === 'quiz'
  const Screen = quiz && engine.jlptQuestion ? JlptQuizScreen : quiz && engine.particleQuestion ? ParticleQuizScreen : screens[engine.screen]
  return <Screen {...engine} />
}

/** The quiz engine and its screens. search: the URL query. picked: the mode that the learner picked while this code loaded; it wins over the link. */
export function PracticeApp({ search, picked }: { search: string; picked: Mode | null }) {
  const params = new URLSearchParams(search)
  if (picked) params.set('mode', picked)
  const engine = useQuizEngine(params.toString())

  // The picked card had the focus, and this screen replaced it.
  useEffect(() => {
    if (picked && document.activeElement === document.body) document.querySelector<HTMLElement>(`[aria-describedby="mode-${picked}"]`)?.focus({ preventScroll: true })
  }, [picked])

  return <PracticeScreen {...engine} />
}
