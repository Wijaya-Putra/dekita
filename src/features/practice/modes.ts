// No imports of Words or rules: the Practice page shows the modes before the quiz code loads.

/** The Practice modes; the options store the mode as the flags meaning_quiz, particle_quiz, jlpt_drill and say_it. */
export type Mode = 'conjugation' | 'meaning' | 'particles' | 'jlpt' | 'say-it'
/** The modes that the site offers. Say It opens only by its link until it goes live (issue #220). */
export type OfferedMode = Exclude<Mode, 'say-it'>

export const MODES: ReadonlyArray<{ id: OfferedMode; label: string; description: string }> = [
  { id: 'conjugation', label: 'Conjugation', description: 'Change a Word into the Form that the question asks for.' },
  { id: 'meaning', label: 'Meaning Quiz', description: 'See a Form such as 食べなかった. Pick its meaning.' },
  { id: 'particles', label: 'Particles', description: 'Fill in the missing Particle in a real sentence.' },
  { id: 'jlpt', label: 'JLPT Drill', description: 'Original questions in the style of the JLPT, from N5 to N1.' },
]

export const modeLabel = (mode: Mode) => MODES.find((m) => m.id === mode)?.label ?? 'Say It'

export const OPTIONS_STORAGE_KEY = 'conjugationDrillOptions'

type Flags = Record<string, boolean | undefined>

/** The mode that the option flags select. */
export const modeOf = (flags: Flags): Mode => (flags.say_it ? 'say-it' : flags.jlpt_drill ? 'jlpt' : flags.particle_quiz ? 'particles' : flags.meaning_quiz ? 'meaning' : 'conjugation')

/** The option flags that select a mode. */
export const modeFlags = (mode: Mode) => ({ meaning_quiz: mode === 'meaning', particle_quiz: mode === 'particles', jlpt_drill: mode === 'jlpt', say_it: mode === 'say-it' })

/** The mode of a link such as /practice?mode=particles. Null without one, and for a removed mode (scenes, review: issue #115). A link with only a Grammar Pattern is for Say It. */
export function modeInUrl(search: string): Mode | null {
  const params = new URLSearchParams(search)
  const mode = params.get('mode') ?? (params.has('pattern') ? 'say-it' : null)
  return mode === 'say-it' ? mode : (MODES.find((m) => m.id === mode)?.id ?? null)
}

/** The mode that the setup opens with: the one of the link, or else the saved one. Only in the browser. */
export function openingMode(search: string): Mode {
  const linked = modeInUrl(search)
  if (linked) return linked
  try {
    return modeOf(JSON.parse(localStorage.getItem(OPTIONS_STORAGE_KEY) ?? '{}').flags ?? {})
  } catch {
    return 'conjugation'
  }
}
