import Link from 'next/link'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { CheckChip, ChipNote, Chips, RadioChip, RadioChips } from '@/components/ui/chip'
import { LevelBadge } from '@/components/ui/level-badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MixedText } from '@/components/ui/mixed-text'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { currentSpec, DISPLAY_MODE_OPTIONS, doneCount, FORM_OPTION_KEYS, GROUP_OPTION_KEYS, JLPT_LEVELS, LEVEL_OPTION_KEYS, PARTICLES_BY_LEVEL, particleFlag, type AnswerStyle, type JlptLevel, type JlptSection, type JlptType, questionCount, type SayItOptions } from '@/engine'
import { PatternName } from '@/features/grammar/PatternName'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'
import { modeLabel } from './modes'
import { FORM_EXAMPLES, FORMS_BY_FAMILY, formOptionName, LABELS } from './optionLabels'
import { modeOfSpec } from './savedQuiz'
import { SessionSummary } from './SessionSummary'
import { SetupFrame } from './SetupFrame'

const ADJECTIVE_KEYS = ['i-adjective', 'na-adjective', 'ii']
const VERB_KEYS = GROUP_OPTION_KEYS.filter((k) => !ADJECTIVE_KEYS.includes(k))

type Engine = ReturnType<typeof useQuizEngine>

/** The Practice setup: a mode, its options, and "Your session" with Start. */
export function OptionsScreen(engine: Engine) {
  const { mode, options } = engine
  const unit = mode === 'jlpt' && engine.jlptSection === 'reading' ? 'Passages' : 'Questions'
  const particles = mode === 'particles' && engine.particleData ? offeredParticles(engine.particleData) : []

  return (
    <SetupFrame mode={mode} onMode={engine.setMode}>
      {engine.unfinishedQuiz && <UnfinishedQuiz quiz={engine.unfinishedQuiz} drill={engine.offeredDrill} onContinue={engine.continueQuiz} />}
      {/* The phone bar at the bottom covers 7rem: a control that gets the focus must stay above it. */}
      <div className="mt-3 flex flex-1 flex-col md:grid md:grid-cols-[minmax(0,1fr)_16.875rem] md:items-start md:gap-11 max-md:[&_:is(button,input)]:scroll-mb-28">
        <div className="flex-1 max-md:pb-6">
          {mode === 'say-it' && engine.sayItLimit && <SayItLimit engine={engine} limit={engine.sayItLimit} />}
          {mode === 'jlpt' ? <JlptTestOptions engine={engine} /> : mode !== 'say-it' && <AnswerStyleOption engine={engine} />}
          <OptionRow label={unit} htmlFor="numQuestions">
            <Input id="numQuestions" type="number" inputMode="numeric" min={1} className="text-17 md:text-17 w-24" value={options.numQuestions} onChange={(e) => engine.setNumQuestions(e.target.value)} />
          </OptionRow>
          {mode === 'conjugation' && <QuestionFocusOption engine={engine} />}

          {mode === 'jlpt' && <JlptTypes engine={engine} />}
          {mode === 'say-it' && (
            <>
              <SayItChoices engine={engine} />
              <p className="text-17 pt-5.5 leading-[1.65]">
                Do you have your own sentence?{' '}
                <Link href="/how-do-i-say" className="inline-block py-1 underline underline-offset-4">
                  How do I say…?
                </Link>
              </p>
            </>
          )}
          {mode === 'particles' && <Particles levels={particles} engine={engine} />}
          {(mode === 'conjugation' || mode === 'meaning') && (
            <>
              <Forms engine={engine} />
              <MoreOptions engine={engine} meaning={mode === 'meaning'} />
            </>
          )}
        </div>
        <SessionSummary
          engine={engine}
          unit={unit}
          selected={
            mode === 'say-it'
              ? engine.sayItLimit
                ? ['Pattern', limitText(engine.sayItLimit)]
                : ['Levels', levelsText(options.sayIt.off)]
              : mode === 'jlpt'
              ? ['Question types', engine.jlptTypes.filter((t) => !options.jlpt.off.includes(t.id)).length]
              : mode === 'particles'
                ? ['Particles', particles.flatMap((l) => l.keys).filter((key) => options.flags[key]).length]
                : ['Forms', FORM_OPTION_KEYS.filter((key) => options.flags[key]).length]
          }
        />
      </div>
    </SetupFrame>
  )
}

/** The way back to the quiz that the learner left, and beside it the drill that "Practise this Word" asked for. Outlined, because Start stays the main action. */
function UnfinishedQuiz({ quiz: { session }, drill, onContinue }: { quiz: NonNullable<Engine['unfinishedQuiz']>; drill: Engine['offeredDrill']; onContinue: () => void }) {
  const id = useId()
  const row = 'flex flex-wrap items-center gap-x-4 gap-y-2.5'
  return (
    <div className="bg-panel mt-4 grid gap-4 rounded-lg p-4">
      {drill && <UnfinishedQuizHeading />}
      <div className={row}>
        <Button variant="outline" size="lg" aria-describedby={id} onClick={onContinue}>
          Continue your quiz
        </Button>
        <p id={id}>
          {modeLabel(modeOfSpec(currentSpec(session)))}, {doneCount(session)} of {session.totalQuestions} done
        </p>
      </div>
      {drill && (
        <div className={row}>
          {drill.name ? (
            <>
              <Button variant="outline" size="lg" className="h-auto min-h-12 shrink py-2 wrap-anywhere whitespace-normal" aria-describedby={`${id}-drill`} onClick={drill.start}>
                <span>
                  Practise <span lang="ja">{drill.name}</span>
                </span>
              </Button>
              <p id={`${id}-drill`}>A new quiz with only this Word. It replaces your unfinished quiz.</p>
            </>
          ) : (
            <p role="status" className="text-muted-foreground flex min-h-12 items-center">
              Loading the Word…
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/** It gets the focus when it opens: the learner pressed "Practise this Word" and gets a choice, which a screen reader must say. Not a control, so it shows no focus ring. */
function UnfinishedQuizHeading() {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current!.focus({ preventScroll: true }), [])
  return (
    <h2 ref={ref} tabIndex={-1} className="text-lg font-extrabold outline-none">
      You have an unfinished quiz
    </h2>
  )
}

/** One option: its label, and beside it (on a phone below it) its control. Without htmlFor, the label gets the id for aria-labelledby. */
function OptionRow({ label, htmlFor, id, children }: { label: string; htmlFor?: string; id?: string; children: ReactNode }) {
  const className = 'text-base leading-normal font-bold md:pt-[9px]'
  return (
    <div className="grid grid-cols-1 gap-1.5 border-b py-4 md:grid-cols-[150px_minmax(0,1fr)] md:gap-x-6 md:py-5">
      {htmlFor ? (
        <Label htmlFor={htmlFor} className={cn(className, 'md:self-start')}>
          {label}
        </Label>
      ) : (
        <span id={id} className={className}>
          {label}
        </span>
      )}
      <div>{children}</div>
    </div>
  )
}

function AnswerStyleOption({ engine }: { engine: Engine }) {
  const id = useId()
  const meaning = engine.mode === 'meaning'
  return (
    <OptionRow label="Answer Style" id={id}>
      {meaning ? (
        <span className="text-15 inline-flex min-h-11 items-center rounded-sm border-2 px-3 font-semibold">4 choices</span>
      ) : (
        <RadioChips aria-labelledby={id} value={engine.options.answerStyle} onValueChange={(style) => engine.setAnswerStyle(style as AnswerStyle)}>
          <RadioChip value="typed">Typed</RadioChip>
          <RadioChip value="choice">4 choices</RadioChip>
        </RadioChips>
      )}
      <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">{meaning ? 'This mode always gives you 4 choices.' : 'The site remembers your last choice.'}</p>
    </OptionRow>
  )
}

function QuestionFocusOption({ engine }: { engine: Engine }) {
  return (
    <OptionRow label="Question Focus" htmlFor="questionFocus">
      <Select value={engine.options.questionFocus} onValueChange={engine.setQuestionFocus}>
        <SelectTrigger id="questionFocus" className="text-17 w-80 max-w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">None</SelectItem>
          {FORM_OPTION_KEYS.filter((k) => k !== 'plain' && k !== 'polite').map((k) => (
            <SelectItem key={k} value={k}>
              {/* One flex item: without the span, the list puts a gap on both sides of the Japanese. */}
              <span>
                <MixedText text={formOptionName(k)} />
              </span>
            </SelectItem>
          ))}
          <SelectItem value="tetakei">Godan て / た form</SelectItem>
        </SelectContent>
      </Select>
    </OptionRow>
  )
}

/** The JLPT Drill (issue #123): one level and one section that have content. */
function JlptTestOptions({ engine }: { engine: Engine }) {
  const id = useId()
  return (
    <>
      <OptionRow label="Level" id={`${id}-level`}>
        <RadioChips aria-labelledby={`${id}-level`} value={engine.options.jlpt.level} onValueChange={(level) => engine.setJlpt({ level: level as JlptLevel })}>
          {engine.jlptLevels.map((level) => (
            <RadioChip key={level} value={level}>
              {level}
            </RadioChip>
          ))}
        </RadioChips>
      </OptionRow>
      <OptionRow label="Section" id={`${id}-section`}>
        <RadioChips aria-labelledby={`${id}-section`} value={engine.jlptSection} onValueChange={(section) => engine.setJlpt({ section: section as JlptSection })}>
          {engine.jlptSections.map((s) => (
            <RadioChip key={s.id} value={s.id}>
              {s.en} <ChipNote lang="ja">{s.ja}</ChipNote>
            </RadioChip>
          ))}
        </RadioChips>
      </OptionRow>
    </>
  )
}

/** "All", or the levels that are on. */
const levelsText = (off: readonly JlptLevel[]) => (off.length === 0 ? 'All' : JLPT_LEVELS.filter((level) => !off.includes(level)).join(', ') || 'None')

type Limit = NonNullable<Engine['sayItLimit']>

/** The one Grammar Pattern in "Your session". */
function limitText(limit: Limit): ReactNode {
  if (limit.status !== 'known') return { loading: 'Loading…', failed: 'Not loaded', none: 'None' }[limit.status]
  return (
    <>
      Only <PatternName pattern={limit.name} labelClassName="text-sm font-normal" />
    </>
  )
}

/** Say It with only one Grammar Pattern (issue #225): which one, how many sentences it has, and the way back to all patterns. */
function SayItLimit({ engine, limit }: { engine: Engine; limit: Limit }) {
  const id = useId()
  const isFew = limit.status === 'known' && limit.count < questionCount(engine.options)
  return (
    <div role="group" aria-labelledby={id}>
      <OptionRow label="Grammar Pattern" id={id}>
        {limit.status === 'known' && (
          <p className="text-xl leading-normal font-bold md:pt-1.5">
            Only <PatternName pattern={limit.name} labelClassName="text-base font-semibold" />{' '}
            <span className="align-middle">
              <LevelBadge level={limit.level} />
            </span>
          </p>
        )}
        <p className="text-muted-foreground mt-1.5 mb-3 text-sm leading-relaxed">
          {limit.status === 'loading' && 'Loading the pattern…'}
          {limit.status === 'failed' && 'The pattern did not load. Check your internet connection, then press Start.'}
          {limit.status === 'none' && 'Say It has no sentences for the Grammar Pattern of this link.'}
          {limit.status === 'known' && (
            <>
              Every question uses this pattern. {isFew && `It has only ${limit.count} ${limit.count === 1 ? 'sentence' : 'sentences'}, so the session is shorter. `}
              Go back to all patterns to choose JLPT Levels.
            </>
          )}
        </p>
        <Button variant="outline" className="text-15 h-11 rounded-sm px-3 font-semibold shadow-none" onClick={engine.removeSayItLimit}>
          Back to all patterns
        </Button>
      </OptionRow>
    </div>
  )
}

/** The choices of Say It. One Grammar Pattern has one level, so it takes the levels away. */
function SayItChoices({ engine }: { engine: Engine }) {
  const isLimited = engine.sayItLimit !== null
  const wasLimited = useRef(isLimited)
  const levelsRef = useRef<HTMLDivElement>(null)
  // "Back to all patterns" takes itself away, so a keyboard goes on at the levels that it brought.
  useEffect(() => {
    if (wasLimited.current && !isLimited) levelsRef.current!.querySelector('button')!.focus()
    wasLimited.current = isLimited
  }, [isLimited])
  return (
    <>
      <SayItWordsOption engine={engine} />
      {!isLimited && (
        <div ref={levelsRef}>
          <SayItLevels engine={engine} />
        </div>
      )}
    </>
  )
}

/** Say It (issue #215): the main words are hidden at the start, because they are a hint. */
function SayItWordsOption({ engine }: { engine: Engine }) {
  const id = useId()
  return (
    <OptionRow label="Words" id={id}>
      <RadioChips aria-labelledby={id} aria-describedby={`${id}-note`} value={engine.options.sayIt.words} onValueChange={(words) => engine.setSayIt({ words: words as SayItOptions['words'] })}>
        <RadioChip value="hidden">Hidden</RadioChip>
        <RadioChip value="shown">Shown</RadioChip>
      </RadioChips>
      <p id={`${id}-note`} className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
        <MixedText text="The main words of each sentence, such as 自転車 and 使う. You can show or hide them on any question." />
      </p>
    </OptionRow>
  )
}

/** Say It (issue #213): its levels. It has no list of Grammar Patterns, because 526 are too many to look through. */
function SayItLevels({ engine }: { engine: Engine }) {
  const id = useId()
  const { off } = engine.options.sayIt
  return (
    <OptionRow label="JLPT Level" id={id}>
      <Chips role="group" aria-labelledby={id} aria-describedby={`${id}-note`}>
        {JLPT_LEVELS.map((level) => (
          <CheckChip key={level} checked={!off.includes(level)} onCheckedChange={(on) => engine.setSayIt({ off: on === true ? off.filter((l) => l !== level) : [...off, level] })}>
            {level}
          </CheckChip>
        ))}
      </Chips>
      <p id={`${id}-note`} className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
        Any pattern from these levels can come up. Turn a level off to leave it out.
      </p>
    </OptionRow>
  )
}

/** The question types of the section that have content, all on by default. */
function JlptTypes({ engine }: { engine: Engine }) {
  const { off } = engine.options.jlpt
  const ids = engine.jlptTypes.map((t) => t.id)
  const setTypes = (types: readonly JlptType[], on: boolean) => engine.setJlpt({ off: [...off.filter((t) => !types.includes(t)), ...(on ? [] : types)] })
  return (
    <Choices title="Question types" onAll={(on) => setTypes(ids, on)}>
      <ChipGroup title={engine.jlptSections.find((s) => s.id === engine.jlptSection)!.en} full={ids.every((id) => !off.includes(id))} onAll={(on) => setTypes(ids, on)}>
        {engine.jlptTypes.map((t) => (
          <CheckChip key={t.id} checked={!off.includes(t.id)} onCheckedChange={(checked) => setTypes([t.id], checked === true)}>
            {t.en} <ChipNote lang="ja">{t.ja}</ChipNote>
          </CheckChip>
        ))}
      </ChipGroup>
    </Choices>
  )
}

/** The offered Particles by JLPT Level, with the flag of each. */
const offeredParticles = (data: NonNullable<Engine['particleData']>) =>
  PARTICLES_BY_LEVEL.map(({ level, slugs }) => {
    const offered = slugs.filter((slug) => data[slug]?.offered)
    return { level, keys: offered.map(particleFlag), labels: Object.fromEntries(offered.map((slug) => [particleFlag(slug), data[slug].particle])) }
  }).filter((l) => l.keys.length)

function Particles({ levels, engine }: { levels: ReturnType<typeof offeredParticles>; engine: Engine }) {
  return (
    <Choices title="Particles" onAll={(on) => engine.setFlags(levels.flatMap((l) => l.keys), on)}>
      {levels.map(({ level, keys, labels }) => (
        <FlagGroup key={level} title={level} keys={keys} engine={engine} className="min-w-13 justify-center text-19">
          {(key) => <span lang="ja">{labels[key]}</span>}
        </FlagGroup>
      ))}
    </Choices>
  )
}

function Forms({ engine }: { engine: Engine }) {
  return (
    <Choices title="Forms" onAll={(on) => engine.setFlags(FORM_OPTION_KEYS, on)}>
      {FORMS_BY_FAMILY.map(({ title, keys }) => (
        <FlagGroup key={title} title={title} keys={keys} engine={engine}>
          {(key) => (
            <>
              {LABELS[key]} <ChipNote lang="ja">{FORM_EXAMPLES[key]}</ChipNote>
            </>
          )}
        </FlagGroup>
      ))}
    </Choices>
  )
}

/** Word filters and Display, folded. The Meaning Quiz asks no Form change: no Word display, trick questions or Fill-in-the-Blank. */
function MoreOptions({ engine, meaning }: { engine: Engine; meaning: boolean }) {
  const trigger = 'min-h-14 items-center py-3 text-base font-bold'
  const label = (key: string) => LABELS[key]
  return (
    <Accordion type="multiple">
      <AccordionItem value="filters">
        <AccordionTrigger className={trigger}>Word filters</AccordionTrigger>
        <AccordionContent>
          <FlagGroup title="Verbs" keys={VERB_KEYS} engine={engine}>
            {label}
          </FlagGroup>
          <FlagGroup title="Adjectives" keys={ADJECTIVE_KEYS} engine={engine}>
            {label}
          </FlagGroup>
          <FlagGroup title="JLPT Level (estimated)" keys={LEVEL_OPTION_KEYS} engine={engine}>
            {label}
          </FlagGroup>
          <SwitchRow id="uncommon" label="Include uncommon Words (JMdict gives them no common-priority tag)" engine={engine} />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="display">
        <AccordionTrigger className={trigger}>Display</AccordionTrigger>
        <AccordionContent>
          {!meaning && (
            <>
              <div className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <Label htmlFor="displayMode" className="text-15 font-normal">
                  Word display
                </Label>
                <Select value={engine.options.displayMode} onValueChange={engine.setDisplayMode}>
                  <SelectTrigger id="displayMode" className="text-15 w-55 max-w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DISPLAY_MODE_OPTIONS.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <SwitchRow id="trick" label="Trick questions (the answer may match the given Form)" engine={engine} />
            </>
          )}
          <SwitchRow id="go_to_next_question" label="Automatically go to the next question on success" engine={engine} />
          {!meaning && (
            <SwitchRow id="fill_in_blank" label="Fill-in-the-Blank: give the Word in the Form that a real Example Sentence uses (only Words and Forms with a sentence)" engine={engine} />
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

function TextButton(props: React.ComponentProps<'button'>) {
  return <button type="button" className="text-blue-ink min-h-9 shrink-0 px-1 text-sm font-semibold underline underline-offset-4" {...props} />
}

/** A heading with groups of chips, and buttons that select or clear all of them. */
function Choices({ title, onAll, children }: { title: string; onAll: (on: boolean) => void; children: ReactNode }) {
  return (
    <div className="pt-5.5">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <h2 className="text-xl font-extrabold">{title}</h2>
        <div className="flex gap-1">
          <TextButton aria-label={`Select all ${title}`} onClick={() => onAll(true)}>
            Select all
          </TextButton>
          <TextButton aria-label={`Clear all ${title}`} onClick={() => onAll(false)}>
            Clear all
          </TextButton>
        </div>
      </div>
      {children}
    </div>
  )
}

/** One named group of chips. Its button selects the group, or clears it when all of it is selected. */
function ChipGroup({ title, full, onAll, children }: { title: string; full: boolean; onAll: (on: boolean) => void; children: ReactNode }) {
  const id = useId()
  const action = full ? 'Clear these' : 'Select these'
  return (
    <div role="group" aria-labelledby={id} className="border-b pt-4 pb-4.5">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <h3 id={id} className="text-15 font-bold">
          {title}
        </h3>
        <TextButton aria-label={`${action}: ${title}`} onClick={() => onAll(!full)}>
          {action}
        </TextButton>
      </div>
      <Chips>{children}</Chips>
    </div>
  )
}

/** A group of chips that each turn one option flag on or off. */
function FlagGroup<K extends string>({ title, keys, engine, className, children }: { title: string; keys: readonly K[]; engine: Engine; className?: string; children: (key: K) => ReactNode }) {
  const { flags } = engine.options
  return (
    <ChipGroup title={title} full={keys.every((key) => flags[key])} onAll={(on) => engine.setFlags(keys, on)}>
      {keys.map((key) => (
        <CheckChip key={key} checked={flags[key] ?? false} onCheckedChange={(checked) => engine.setFlag(key, checked === true)} className={className}>
          {children(key)}
        </CheckChip>
      ))}
    </ChipGroup>
  )
}

function SwitchRow({ id, label, engine }: { id: string; label: string; engine: Engine }) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-4 py-2">
      <Label htmlFor={id} className="text-15 leading-normal font-normal">
        {label}
      </Label>
      <Switch id={id} checked={engine.options.flags[id] ?? false} onCheckedChange={(checked) => engine.setFlag(id, checked)} />
    </div>
  )
}
