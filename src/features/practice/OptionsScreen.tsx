import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { DEFAULT_PARTICLES, DISPLAY_MODE_OPTIONS, FORM_OPTION_KEYS, GROUP_OPTION_KEYS, JLPT_LEVELS, LEVEL_OPTION_KEYS, particleFlag, type AnswerStyle, type ParticleQuestionsMap } from '@/engine'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { cn } from '@/lib/utils'
import { ModePicker } from './ModePicker'
import { LABELS } from './optionLabels'

const ADJECTIVE_KEYS = ['i-adjective', 'na-adjective', 'ii']
const VERB_KEYS = GROUP_OPTION_KEYS.filter((k) => !ADJECTIVE_KEYS.includes(k))
const ANSWER_STYLES: Array<[AnswerStyle, string]> = [
  ['typed', 'Typed'],
  ['choice', 'Choice (4 choices)'],
]

type Engine = ReturnType<typeof useQuizEngine>

export function OptionsScreen(engine: Engine) {
  const { startError } = engine

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-4 md:p-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">Practice</h1>

      <section aria-label="Mode" className="space-y-3">
        <h2 className="text-lg font-semibold">1. Choose a mode</h2>
        <ModePicker mode={engine.mode} onMode={engine.setMode} />
      </section>

      <section aria-label="Options" className="space-y-3 rounded-lg border p-4 md:p-6">
        <h2 className="text-lg font-semibold">2. Set the options</h2>
        <OptionsForm
          engine={engine}
          error={
            startError && (
              <p role="alert" className="text-destructive text-sm">
                {startError}
              </p>
            )
          }
          onStart={engine.startQuiz}
        />
      </section>
    </main>
  )
}

function OptionsForm({ engine, error, onStart }: { engine: Engine; error: React.ReactNode; onStart: () => void }) {
  const { options, poolSize, sentencesLoading, wordsLoading, particlesLoading, particleData } = engine
  // The Meaning Quiz is Choice only and asks no Form change: no Question Focus, Word display, trick questions or Fill-in-the-Blank.
  const meaning = engine.mode === 'meaning'
  const particles = engine.mode === 'particles'
  const jlpt = engine.mode === 'jlpt'
  const answerStyle = meaning ? 'choice' : options.answerStyle
  const onlyStyle = meaning ? 'Choice' : null

  return (
    <div className="space-y-4">
      {jlpt ? (
        <JlptOptions engine={engine} />
      ) : (
        <div className="space-y-2">
          <span id="answer-style" className="text-sm font-semibold">
            Answer Style
          </span>
          <div role="group" aria-labelledby="answer-style" className="flex gap-2">
            {ANSWER_STYLES.map(([style, label]) => (
              <button
                key={style}
                type="button"
                aria-pressed={answerStyle === style}
                disabled={!!onlyStyle && style !== answerStyle}
                onClick={() => engine.setAnswerStyle(style)}
                className={cn(
                  'min-h-11 rounded-sm border-2 px-4 text-sm font-semibold',
                  answerStyle === style ? 'border-blue-ink text-blue-ink bg-slot' : 'bg-background enabled:shadow-raised-sm enabled:hover:border-blue-ink disabled:text-muted-foreground disabled:cursor-not-allowed',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-muted-foreground text-sm">
            {onlyStyle ? `This mode is ${onlyStyle} only.` : 'The site remembers your last choice.'}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="numQuestions">{jlpt && engine.jlptSection === 'reading' ? 'Number of Passages' : 'Number of Questions'}</Label>
          <Input id="numQuestions" type="number" inputMode="numeric" min={1} className="w-28" value={options.numQuestions} onChange={(e) => engine.setNumQuestions(e.target.value)} />
        </div>
        {engine.mode === 'conjugation' && (
          <div className="space-y-1.5">
            <Label htmlFor="questionFocus">Question Focus</Label>
            <Select value={options.questionFocus} onValueChange={engine.setQuestionFocus}>
              <SelectTrigger id="questionFocus" className="w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {FORM_OPTION_KEYS.filter((k) => k !== 'plain' && k !== 'polite').map((k) => (
                  <SelectItem key={k} value={k}>
                    {LABELS[k]}
                  </SelectItem>
                ))}
                <SelectItem value="tetakei">Godan て / た form</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="flex gap-2">
          <Button size="lg" onClick={onStart}>
            Start
          </Button>
          <Button size="lg" variant="secondary" onClick={engine.resetToDefaults}>
            Reset
          </Button>
        </div>
      </div>
      {error}
      <Badge variant="secondary" className="text-sm" aria-live="polite">
        {jlpt
          ? engine.jlptLoading
            ? 'Loading JLPT questions…'
            : `JLPT ${engine.jlptSection === 'reading' ? 'passages' : 'questions'}: ${poolSize}`
          : particles
            ? particlesLoading
              ? 'Loading Particle sentences…'
              : `Particle Questions: ${poolSize}`
            : wordsLoading
              ? 'Loading Words…'
              : sentencesLoading ? 'Loading example sentences…' : `${!meaning && options.flags.fill_in_blank ? 'Fill-in-the-Blank Questions' : 'Quiz Pool size'}: ${poolSize}`}
      </Badge>

      {particles ? (
        particleData && <OptionGroup title="Particles" keys={particleKeys(particleData)} labels={particleLabels(particleData)} engine={engine} />
      ) : (
        !jlpt && <WordOptions engine={engine} meaning={meaning} />
      )}
    </div>
  )
}

const segmentClass = (pressed: boolean) =>
  cn(
    'min-h-11 rounded-sm border-2 px-4 text-left text-sm font-semibold',
    pressed ? 'border-blue-ink text-blue-ink bg-slot' : 'bg-background shadow-raised-sm hover:border-blue-ink',
  )

/** The JLPT Drill setup (issue #123): one level, one section, and its question types that have content, all on by default. */
function JlptOptions({ engine }: { engine: Engine }) {
  const { level, off } = engine.options.jlpt
  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">Original questions in the style of the real test. Untimed. Choice only.</p>
      <div className="space-y-2">
        <span id="jlpt-level" className="text-sm font-semibold">
          Level
        </span>
        <div role="group" aria-labelledby="jlpt-level" className="flex flex-wrap gap-2">
          {JLPT_LEVELS.map((l) => (
            <button key={l} type="button" aria-pressed={l === level} onClick={() => engine.setJlpt({ level: l })} className={segmentClass(l === level)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <span id="jlpt-section" className="text-sm font-semibold">
          Section
        </span>
        <div role="group" aria-labelledby="jlpt-section" className="grid gap-2 sm:grid-cols-3">
          {engine.jlptSections.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === engine.jlptSection} onClick={() => engine.setJlpt({ section: s.id })} className={cn(segmentClass(s.id === engine.jlptSection), 'py-2')}>
              <span className="block">{s.en}</span>
              <span lang="ja" className="text-muted-foreground block font-normal">
                {s.ja}
              </span>
            </button>
          ))}
        </div>
      </div>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Question types</legend>
        {engine.jlptTypes.map((t) => (
          <div key={t.id} className="flex items-center gap-2">
            <Checkbox id={`jlpt-${t.id}`} checked={!off.includes(t.id)} onCheckedChange={(checked) => engine.setJlptType(t.id, checked === true)} />
            <Label htmlFor={`jlpt-${t.id}`} className="font-normal">
              {t.en} (<span lang="ja">{t.ja}</span>)
            </Label>
          </div>
        ))}
      </fieldset>
    </div>
  )
}

/** The checkbox flags of the offered Particles: the default ones first. */
function particleKeys(data: ParticleQuestionsMap): string[] {
  const offered = Object.keys(data).filter((slug) => data[slug].offered)
  return [...DEFAULT_PARTICLES.filter((slug) => offered.includes(slug)), ...offered.filter((slug) => !DEFAULT_PARTICLES.includes(slug))].map(particleFlag)
}

const particleLabels = (data: ParticleQuestionsMap) => Object.fromEntries(Object.entries(data).map(([slug, { particle }]) => [particleFlag(slug), particle]))

/** The options of the Conjugation and Meaning Quiz modes: Forms, Word filters and display. */
function WordOptions({ engine, meaning }: { engine: Engine; meaning: boolean }) {
  const { options } = engine
  return (
    <>
      {!options.flags.plain && !options.flags.polite && <p className="text-destructive text-sm">You must select at least one of 'Plain' and 'Polite'.</p>}

      <Accordion type="multiple" defaultValue={['forms']}>
        <AccordionItem value="forms">
          <AccordionTrigger>Forms</AccordionTrigger>
          <AccordionContent>
            <OptionGroup title="Forms" keys={FORM_OPTION_KEYS} engine={engine} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="filters">
          <AccordionTrigger>Word filters</AccordionTrigger>
          <AccordionContent className="grid gap-6 sm:grid-cols-3">
            <OptionGroup title="Verbs" keys={VERB_KEYS} engine={engine} />
            <OptionGroup title="Adjectives" keys={ADJECTIVE_KEYS} engine={engine} />
            <div className="space-y-4">
              <OptionGroup title="JLPT (estimated)" keys={LEVEL_OPTION_KEYS} engine={engine} />
              <SwitchRow id="uncommon" label="Include uncommon Words (JMdict gives them no common-priority tag)" engine={engine} />
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="display">
          <AccordionTrigger>Display</AccordionTrigger>
          <AccordionContent className="space-y-4">
            {!meaning && (
              <>
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="displayMode" className="font-normal">
                    Word display
                  </Label>
                  <Select value={options.displayMode} onValueChange={engine.setDisplayMode}>
                    <SelectTrigger id="displayMode" className="w-44">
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
                <SwitchRow id="trick" label="Trick questions (answer may match the given form)" engine={engine} />
              </>
            )}
            <SwitchRow id="go_to_next_question" label="Automatically go to the next question on success" engine={engine} />
            {!meaning && (
              <SwitchRow
                id="fill_in_blank"
                label="Fill-in-the-Blank: type the word in the form that a real example sentence uses (only words and forms with a sentence)"
                engine={engine}
              />
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  )
}

function OptionGroup({ title, keys, labels = LABELS, engine }: { title: string; keys: readonly string[]; labels?: Record<string, string>; engine: Engine }) {
  const { options } = engine
  const allChecked = keys.every((key) => options.flags[key] ?? false)
  const allId = `${title}-select-all`.replace(/\W+/g, '-')

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 font-medium">{title}</legend>
      <div className="flex items-center gap-2">
        <Checkbox id={allId} aria-label={`Select all: ${title}`} checked={allChecked} onCheckedChange={(checked) => engine.setFlags(keys, checked === true)} />
        <Label htmlFor={allId} className="text-muted-foreground text-xs font-normal">
          Select all
        </Label>
      </div>
      <div className="grid gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]">
        {keys.map((key) => (
          <div key={key} className="flex items-center gap-2">
            <Checkbox id={key} checked={options.flags[key] ?? false} onCheckedChange={(checked) => engine.setFlag(key, checked === true)} />
            <Label htmlFor={key} className="font-normal">
              {labels[key] ?? key}
            </Label>
          </div>
        ))}
      </div>
    </fieldset>
  )
}

function SwitchRow({ id, label, engine }: { id: string; label: string; engine: Engine }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
      <Switch id={id} checked={engine.options.flags[id] ?? false} onCheckedChange={(checked) => engine.setFlag(id, checked)} />
    </div>
  )
}
