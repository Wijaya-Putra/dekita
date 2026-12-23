import type { Choice } from './choices'
import { shuffled } from './choices'
import { formGloss, formPlace } from './formFamilies'
import { wordWithParenReading } from './furigana'
import { MEANING, meaningTransformation } from './transformations'
import type { QuestionSpec, QuizOptions, VerbFormSet, Word, WordsMap } from './types'
import { transformationPassesFilters, wordPassesFilters } from './validQuestion'

// Words of 2 or more syllables in the Word meanings that double the last consonant: "begin" → "beginning", but "open" → "opening".
const DOUBLING = new Set(['allot', 'begin', 'commit', 'compel', 'control', 'equip', 'excel', 'expel', 'forbid', 'forget', 'occur', 'omit', 'overlap', 'permit', 'program', 'rebel', 'recur', 'refer', 'regret', 'submit', 'transfer'])

/** True when an -ing or -ed ending doubles the last letter: one syllable ending in consonant-vowel-consonant ("run", "quit"), or a listed word. */
function doublesLast(verb: string): boolean {
  const oneSyllable = verb.replace(/^qu/, 'q').match(/[aeiouy]+/g)?.length === 1
  return (oneSyllable && /(^|[^aeiou]|qu)[aeiou][^aeiouwxy]$/.test(verb)) || DOUBLING.has(verb)
}

/** The -ing form of an English verb (US spelling). */
export function ingForm(verb: string): string {
  if (verb === 'be') return 'being'
  if (/ie$/.test(verb)) return verb.slice(0, -2) + 'ying'
  if (/[eoy]e$/.test(verb)) return verb + 'ing'
  if (/([^aeiou]|u)e$/.test(verb)) return verb.slice(0, -1) + 'ing'
  if (/[aeiou]c$/.test(verb) && verb.length > 3) return verb + 'king'
  if (doublesLast(verb)) return verb + verb.slice(-1) + 'ing'
  return verb + 'ing'
}

// The irregular English verbs that start a Word meaning in the data, with their simple past (US spelling).
const IRREGULAR_PAST: Record<string, string> = {
  be: 'was', bear: 'bore', beat: 'beat', become: 'became', begin: 'began', bend: 'bent', bind: 'bound', bite: 'bit', bleed: 'bled', blow: 'blew',
  break: 'broke', breed: 'bred', bring: 'brought', broadcast: 'broadcast', build: 'built', burst: 'burst', buy: 'bought', catch: 'caught',
  choose: 'chose', come: 'came', cut: 'cut', deal: 'dealt', dig: 'dug', do: 'did', draw: 'drew', drink: 'drank', drive: 'drove', eat: 'ate',
  fall: 'fell', feel: 'felt', fight: 'fought', find: 'found', fit: 'fit', flee: 'fled', fly: 'flew', forbid: 'forbade', forecast: 'forecast',
  forget: 'forgot', freeze: 'froze', get: 'got', give: 'gave', go: 'went', grow: 'grew', hang: 'hung', have: 'had', hear: 'heard', hide: 'hid',
  hit: 'hit', hold: 'held', hurt: 'hurt', keep: 'kept', know: 'knew', lay: 'laid', lead: 'led', leave: 'left', lend: 'lent', let: 'let',
  lose: 'lost', make: 'made', mean: 'meant', meet: 'met', misunderstand: 'misunderstood', overcome: 'overcame', oversleep: 'overslept',
  pay: 'paid', put: 'put', quit: 'quit', read: 'read', rebuild: 'rebuilt', repay: 'repaid', ring: 'rang', rise: 'rose', run: 'ran', say: 'said',
  see: 'saw', sell: 'sold', send: 'sent', set: 'set', shake: 'shook', shed: 'shed', shine: 'shone', shoot: 'shot', shrink: 'shrank',
  shut: 'shut', sing: 'sang', sink: 'sank', sit: 'sat', sleep: 'slept', slide: 'slid', speak: 'spoke', spend: 'spent', split: 'split',
  spread: 'spread', spring: 'sprang', stand: 'stood', steal: 'stole', stick: 'stuck', strike: 'struck', swear: 'swore', sweep: 'swept',
  swim: 'swam', swing: 'swung', take: 'took', teach: 'taught', tear: 'tore', tell: 'told', think: 'thought', throw: 'threw', thrust: 'thrust',
  understand: 'understood', wake: 'woke', wear: 'wore', weave: 'wove', wet: 'wet', win: 'won', wind: 'wound', withdraw: 'withdrew', wring: 'wrung', write: 'wrote',
}

/** The simple past of an English verb (US spelling). */
export function pastForm(verb: string): string {
  if (IRREGULAR_PAST[verb]) return IRREGULAR_PAST[verb]
  if (/e$/.test(verb)) return verb + 'd'
  if (/[^aeiou]y$/.test(verb)) return verb.slice(0, -1) + 'ied'
  if (/[aeiou]c$/.test(verb) && verb.length > 3) return verb + 'ked'
  if (doublesLast(verb)) return verb + verb.slice(-1) + 'ed'
  return verb + 'ed'
}

/**
 * A Word meaning with its verb changed: "close (one's eyes)" → "closing (one's eyes)". Null when the meaning does not start with its verb
 * ("(finally) arrive at", "officially approve") or joins 2 verbs ("buy and sell"): no simple rule changes the right word.
 */
function changeVerb(base: string, change: (verb: string) => string): string | null {
  const [first, ...rest] = base.split(' ')
  // "exist, inanimate objects": the comma stays after the changed verb.
  const [, verb, comma] = first.match(/^([a-z-]+)(,?)$/) ?? []
  if (!verb || /ly$/.test(verb) || verb === 'both' || verb === 'not' || / (and|or) /.test(base.replace(/\(.*?\)/g, ''))) return null
  return [change(verb) + comma, ...rest].join(' ')
}

/**
 * The English meaning of a Word in a Form, built from the Word's meaning and the Form Gloss: "to drink" + "did not ~" → "did not drink".
 * Null when the Form has no Form Gloss, or the Form Gloss needs a past participle ("is ~ed": English has too many irregular ones)
 * or an -ing form that changeVerb cannot make.
 */
export function glossedMeaning(word: Word, form: string): string | null {
  const gloss = formGloss(form, word.group)
  if (!gloss || gloss.includes('~ed')) return null
  const base = word.meaning.replace(/^to /, '')
  const ing = gloss.includes('~ing') ? changeVerb(base, ingForm) : ''
  if (ing === null) return null
  // The plain past reads "drank", not the emphatic "did drink"; "did buy and sell" stays, as no rule changes 2 verbs.
  if (gloss === 'did ~') return changeVerb(base, pastForm) ?? `did ${base}`
  // A kana hint such as "(〜ば)" would let the learner match the kana, not the meaning. The emphatic "do drink" is not the plain present.
  return gloss.replace(/ \(〜.*?\)/g, '').replace(/^do ~ \//, '~ /').replace(/~ing/g, ing).replace(/~/g, base)
}

/** A Word the Meaning Quiz asks: not the copula (it has no meaning of its own), and not an unverified Word. */
const askable = (word: Word) => word.group !== 'copula' && !word.unverified

/** One Meaning Quiz question for each Word of the Quiz Pool and each enabled Form of it that has an English meaning. */
export function meaningQuizSpecs(words: WordsMap, pool: string[], formsByWord: Record<string, VerbFormSet>, options: QuizOptions): QuestionSpec[] {
  // The question focus is an option of the Conjugation mode only.
  const anyFocus = { ...options, questionFocus: 'none' }
  const specs: QuestionSpec[] = []
  for (const entry of pool) {
    const word = words[entry]
    if (!askable(word) || !wordPassesFilters(word, options)) continue
    for (const form of Object.keys(formsByWord[entry]?.kanji ?? {})) {
      const transformation = meaningTransformation(form)
      if (!formsByWord[entry].kanji[form].length || !transformationPassesFilters(transformation, anyFocus) || !glossedMeaning(word, form)) continue
      specs.push({ entry, transformation, id: `${entry}::${MEANING}::${form}` })
    }
  }
  return specs
}

/**
 * The English meaning of the Word in the asked Form and 3 Distractors, in random order: 2 other Forms of the same Word
 * (from the Form Family of the asked Form first) and the same Form of another Word. All 4 English strings are different.
 */
export function buildMeaningChoices(entry: string, form: string, words: WordsMap, formsOf: (entry: string) => VerbFormSet, rng: () => number = Math.random): Choice[] {
  const choiceOf = (key: string, choiceForm: string, accepted: boolean): Choice => {
    const text = glossedMeaning(words[key], choiceForm)!
    const { furigana, hiragana } = formsOf(key)
    const japanese = wordWithParenReading(furigana[choiceForm][0], hiragana[choiceForm][0] ?? '')
    return { form: choiceForm, text, html: text, accepted, note: key === entry ? japanese : `${japanese}, another Word` }
  }
  const answer = choiceOf(entry, form, true)
  const taken = new Set([answer.text])
  const take = (choice: Choice) => {
    if (taken.has(choice.text)) return false
    taken.add(choice.text)
    return true
  }

  const forms = formsOf(entry)
  const family = formPlace(form).family
  const others = shuffled(
    Object.keys(forms.kanji).filter((f) => f !== form && forms.kanji[f].length && glossedMeaning(words[entry], f)),
    rng,
  )
  const near = [...others.filter((f) => formPlace(f).family === family), ...others.filter((f) => formPlace(f).family !== family)]
  const sameWord = near.map((f) => choiceOf(entry, f, false))
  const distractors: Choice[] = []
  const fill = (count: number) => {
    for (const choice of sameWord) if (distractors.length < count && !distractors.includes(choice) && take(choice)) distractors.push(choice)
  }
  fill(2)

  // shortcut: a random draw from all Words, not only the Quiz Pool; draw from the pool when a learner finds the other Word too far from their level.
  const keys = Object.keys(words)
  for (let draw = 0; draw < 200; draw++) {
    const key = keys[Math.floor(rng() * keys.length)]
    if (key === entry || !askable(words[key]) || !formsOf(key)?.kanji[form]?.length || !glossedMeaning(words[key], form)) continue
    // The given 弾いた is ひいた or はじいた, so the meaning of the other one is not wrong.
    if (formsOf(key).kanji[form][0] === forms.kanji[form][0]) continue
    const choice = choiceOf(key, form, false)
    if (take(choice)) {
      distractors.push(choice)
      break
    }
  }
  // Without another Word, a third Form of the same Word fills the place.
  fill(3)
  return shuffled([answer, ...distractors], rng)
}
