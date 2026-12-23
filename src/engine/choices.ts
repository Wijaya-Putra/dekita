import { formPlace } from './formFamilies'
import { wordWithParenReading } from './furigana'
import { formName } from './questionWording'
import type { DisplayMode, VerbFormSet } from './types'

/** One of the 4 choices of a Choice question: the Accepted Answer or a Distractor. */
export interface Choice {
  /** The Form that the choice is. */
  form: string
  /** The answer that a pick of this choice gives, in the kanji or kana of the display mode. */
  text: string
  /** The choice as the quiz shows it, in the display mode. */
  html: string
  accepted: boolean
  /** What the choice is, shown after the answer: the name of its Form, or in the Meaning Quiz its Japanese with the "kanji(reading)" notation. */
  note: string
}

/** Fisher-Yates with the given random source. */
export function shuffled<T>(items: T[], rng: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * The Accepted Answer of the asked Form and up to 3 Distractors, in random order. A Distractor is a real Form of the same Word:
 * first from the Form Family of the asked Form, then from the other families. Fewer than 4 choices only when the Word has fewer Forms.
 * answerIndex: which spelling of the asked Form the Accepted Answer shows (the blank of a sentence, the given Word of a trick question).
 */
export function buildChoices(answerForm: string, forms: VerbFormSet, mode: DisplayMode, rng: () => number = Math.random, answerIndex = 0): Choice[] {
  // One spelling can be more than one Form: 食べられる is the potential and the passive.
  const noteOf = (form: string, kanji: string) =>
    [form, ...Object.keys(forms.kanji).filter((other) => other !== form && forms.kanji[other].includes(kanji))].map(formName).join(' or ')
  const choiceOf = (form: string, accepted: boolean, i = 0): Choice => {
    const kanji = forms.kanji[form][i]
    const kana = forms.hiragana[form][i] ?? forms.hiragana[form][0] ?? kanji
    const html = mode === 'kana' ? kana : mode === 'kanji-paren' ? wordWithParenReading(forms.furigana[form][i], kana) : kanji
    return { form, text: mode === 'kana' ? kana : kanji, html, accepted, note: noteOf(form, kanji) }
  }

  // A Form with the same spelling or reading as an Accepted Answer (the potential and passive of 食べる) is never a Distractor.
  const taken = new Set([...forms.kanji[answerForm], ...forms.hiragana[answerForm]])
  const family = formPlace(answerForm).family
  const others = shuffled(
    Object.keys(forms.kanji).filter((form) => form !== answerForm && forms.kanji[form].length),
    rng,
  )
  const near = [...others.filter((form) => formPlace(form).family === family), ...others.filter((form) => formPlace(form).family !== family)]

  const distractors: Choice[] = []
  for (const form of near) {
    if (distractors.length === 3) break
    const choice = choiceOf(form, false)
    const kana = forms.hiragana[form][0]
    if (taken.has(forms.kanji[form][0]) || (kana && taken.has(kana))) continue
    taken.add(forms.kanji[form][0])
    if (kana) taken.add(kana)
    distractors.push(choice)
  }
  return shuffled([choiceOf(answerForm, true, answerIndex), ...distractors], rng)
}
