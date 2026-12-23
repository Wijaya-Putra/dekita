/** A word that the learner fills in: "Verb-te", "i-Adj stem", "Noun". */
export const TOKEN = /\b(Verb-[a-z]+(?: stem)?|i-Adj(?: stem|-ku)?|na-Adj|Noun|Sentence|Question)\b/g

/**
 * The words that join one word type to the shared ending: the な of "na-Adj + な + うちに", the いる of "Verb-te + いる +
 * うちに". They stay in their own alternative, and the other word types never take them.
 */
const CONNECTORS: Record<string, string[]> = {
  Noun: ['の', 'な', 'だ', 'だった', 'である', 'で', 'でない', 'という'],
  'na-Adj': ['な', 'だ', 'である', 'で', 'でない'],
  'i-Adj stem': ['くて'],
  'i-Adj-ku': ['て', 'ない'],
  'Verb-te': ['いる'],
}

const BARE_TOKEN = new RegExp(`^${TOKEN.source}$`)

/** One alternative, cut before the ending that it can share with the alternatives before it. */
interface Alternative {
  /** The words before the slot, when the next alternatives leave them out: まるで in "まるで + Verb-plain / Noun + の + ようだ". */
  prefix: string[]
  /** The slot, with the connector of its word type. */
  slot: string[]
  /** Empty when the alternative leaves out the shared ending. */
  ending: string[]
}

/** Null for an alternative that is complete and shares nothing. */
function cut(alternative: string): Alternative | null {
  const parts = alternative.split(' + ')
  // After other words, only a plain Verb or an i-adjective leaves the ending out: "… + Noun" is the Noun that the pattern
  // modifies (〜に基づく + Noun), and "あまり + Verb-nai" is complete.
  if (parts.length > 1 && /^(Verb-plain|i-Adj)$/.test(parts.at(-1)!)) return { prefix: parts.slice(0, -1), slot: parts.slice(-1), ending: [] }
  // The ば-form alone is the pattern itself (〜ば). A slot with a note says all of its own change: "Verb-dict (Group 1: final u → e)".
  if (alternative === 'Verb-ba' || !BARE_TOKEN.test(parts[0])) return null
  const slotEnd = CONNECTORS[parts[0]]?.includes(parts[1]) ? 2 : 1
  return { prefix: [], slot: parts.slice(0, slotEnd), ending: parts.slice(slotEnd) }
}

/**
 * The alternatives as OpenJLPT writes them. A part with no token belongs to the next part with a token ("この / その +
 * Noun"), or to the last one when none follows ("Noun + に + 行く / 来る / 帰る"). With its own " + " it is an alternative:
 * "Verb-dict + 始末だ / この + 始末だ".
 */
function writtenAlternatives(formation: string): string[] {
  const parts: string[] = []
  let pending: string[] = []
  for (const part of formation.split(' / ')) {
    if (!part.match(TOKEN) && !part.includes(' + ')) pending.push(part)
    else {
      parts.push([...pending, part].join(' / '))
      pending = []
    }
  }
  if (pending.length) {
    if (parts.length) parts[parts.length - 1] += ` / ${pending.join(' / ')}`
    else parts.push(pending.join(' / '))
  }
  return parts
}

/**
 * The alternatives of a formation, each complete. OpenJLPT writes a shared ending once, in the last alternative that has
 * it: "Verb-dict / na-Adj + な / Noun + の + うちに" → "Verb-dict + うちに", "na-Adj + な + うちに", "Noun + の +
 * うちに".
 */
export function formationAlternatives(formation: string): string[] {
  const written = writtenAlternatives(formation)
  const alternatives = written.map(cut)
  const complete = [...written]
  let ending: string[] = []
  for (let i = written.length - 1; i >= 0; i--) {
    const alternative = alternatives[i]
    ending = alternative ? (alternative.ending.length ? alternative.ending : ending) : []
    if (alternative) complete[i] = [...alternative.slot, ...ending].join(' + ')
  }
  // The shared words before the slot go to each alternative up to the one that writes the ending.
  let prefix: string[] = []
  return complete.map((text, i) => {
    const alternative = alternatives[i]
    if (alternative?.prefix.length) prefix = alternative.prefix
    const out = [...prefix, text].join(' + ')
    if (!alternative || alternative.ending.length) prefix = []
    return out
  })
}
