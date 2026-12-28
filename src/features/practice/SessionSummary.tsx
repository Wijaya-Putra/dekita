import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { MixedText } from '@/components/ui/mixed-text'
import { FORM_OPTION_KEYS, GROUP_OPTION_KEYS, JLPT_LEVELS, questionCount } from '@/engine'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'
import { modeLabel } from './modes'
import { formOptionName } from './optionLabels'

type Engine = ReturnType<typeof useQuizEngine>

/** Why the options give no questions, and what to select. Null when there are questions to draw from. */
function startProblem({ mode, options, poolSize, loading, sayItLimit }: Engine): string | null {
  if (mode === 'say-it' && sayItLimit) return sayItLimit.status === 'none' ? 'Go back to all patterns to start.' : null
  if (mode === 'say-it') return options.sayIt.off.length === JLPT_LEVELS.length ? 'Choose at least one level.' : null
  if (loading || poolSize > 0) return null
  if (mode === 'particles') return 'Select at least one Particle to start.'
  if (mode === 'jlpt') return 'Select at least one question type to start.'
  const { flags, questionFocus } = options
  const forms = FORM_OPTION_KEYS.filter((key) => flags[key])
  if (forms.length === 0) return 'Select at least one Form to start.'
  if (!flags.plain && !flags.polite) return 'Select Plain or Polite to start: every question needs one of them.'
  if (!GROUP_OPTION_KEYS.some((key) => flags[key])) return 'Select at least one Verb Group in Word filters to start.'
  if (mode === 'conjugation' && !flags.fill_in_blank) {
    if (forms.length === 1) return 'Select one more Form to start: a question changes one Form into another.'
    if (flags[questionFocus] === false) return `The Question Focus is ${formOptionName(questionFocus)}, but this Form is not selected. Select it, or set the focus to None.`
  }
  return 'No questions fit these options. Select more Forms, or change the Word filters.'
}

type Row = [label: string, value: ReactNode, onPhone: boolean]

/** "Your session": what Start will start. A panel beside the options, and on a phone a bar above the tab bar. */
export function SessionSummary({ engine, unit, selected }: { engine: Engine; unit: string; selected: [label: string, value: ReactNode] }) {
  const { mode, options, poolSize, loading } = engine
  const sayIt = mode === 'say-it'
  // Say It loads its sentences at Start, so the setup knows their number only for one Grammar Pattern.
  const limit = sayIt && engine.sayItLimit?.status === 'known' ? engine.sayItLimit : null
  const asked = questionCount(options)
  const problem = startProblem(engine) ?? engine.startError
  // [label, value, shown on a phone]: a phone shows the mode and the Answer Style right above.
  const rows: Row[] = [
    ['Mode', modeLabel(mode), false],
    [unit, limit ? Math.min(asked, limit.count) : loading || sayIt ? asked : Math.min(asked, poolSize), true],
    ...(sayIt ? [['Words', options.sayIt.words === 'shown' ? 'Shown' : 'Hidden', false] satisfies Row] : [['Answer Style', mode === 'meaning' || mode === 'jlpt' || options.answerStyle === 'choice' ? '4 choices' : 'Typed', false] satisfies Row]),
    [...selected, true],
    ...(limit ? [['To draw from', limit.count.toLocaleString('en'), false] satisfies Row] : sayIt ? [] : [['To draw from', loading ? 'Loading…' : poolSize.toLocaleString('en'), true] satisfies Row]),
  ]

  return (
    <section
      aria-labelledby="your-session"
      className="bg-background md:bg-panel sticky bottom-(--tab-bar-height) z-10 -mx-4 grid grid-cols-[minmax(0,1fr)_auto_clamp(5rem,100vw-15rem,8.75rem)] items-center gap-x-3 gap-y-1 border-t px-4 py-3 md:top-17 md:bottom-auto md:mx-0 md:mt-5 md:block md:rounded-lg md:border-0 md:p-5"
    >
      <h2 id="your-session" className="text-lg font-extrabold max-md:sr-only md:mb-2">
        Your session
      </h2>
      <dl className="max-md:text-sm md:text-15 md:mb-4">
        {rows.map(([label, value, onPhone]) => (
          <div key={label} className={cn('flex gap-1.5 md:justify-between md:gap-3 md:py-[5px]', !onPhone && 'max-md:sr-only')}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd aria-live={label === 'To draw from' ? 'polite' : undefined} className="font-bold md:text-right">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {problem && (
        <p role="alert" className="text-destructive col-span-full row-start-1 text-sm md:mb-3">
          <MixedText text={problem} />
        </p>
      )}
      {/* In the page before its text, so that a screen reader says it. */}
      <p role="status" className={cn(engine.starting ? 'text-muted-foreground col-span-full row-start-1 text-sm md:mb-3' : 'sr-only')}>
        {engine.starting && 'Loading the sentences…'}
      </p>
      <Button onClick={engine.startQuiz} className="h-13 text-lg max-md:order-2 md:w-full">
        Start
      </Button>
      <button type="button" onClick={engine.resetToDefaults} className="text-blue-ink min-h-11 px-1 text-sm font-semibold underline underline-offset-4 max-md:order-1 md:mx-auto md:mt-2 md:block">
        Reset
      </button>
    </section>
  )
}
