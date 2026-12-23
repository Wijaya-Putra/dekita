import { kanjiForm } from './furigana'
import { KEIGO_FORMS, keigoIrregular } from './keigo'
import { formRules, groupLabel, readInReverse, REGULAR_PARENT, type GivenForm, type RuleWord } from './ruleExplanation'
import { arrayUnique, commaList } from './transformations'
import type { Rules } from './types'

const IRREGULAR = "This is an irregular form — it doesn't follow a suffix rule, so it needs to be memorized rather than derived."
const quoteList = (endings: string[]) => commaList(endings.map((ending) => `「${ending}」`), 'or')

/** The hint for a question that asks for the dictionary form: the rule of the given Form, read in reverse. */
function reverseHint(word: RuleWord, given: GivenForm, rules: Rules): string {
  if (given.form === 'dictionary') {
    // The same text for every Word of the group, so that it does not give away a trick question.
    const endings = arrayUnique(Object.values(rules[word.group] ?? {}).flatMap(({ forms }) => forms.flatMap((r) => r.before ?? []))).sort()
    // れる of くれる → くれ is only a longer る.
    const shortest = endings.filter((ending) => !endings.some((other) => other !== ending && ending.endsWith(other)))
    return `The dictionary form is the form that a dictionary lists.${shortest.length ? ` In this Verb Group it ends in ${quoteList(shortest)}.` : ''}`
  }
  const reverse = readInReverse(word, given, rules)
  // The ending of する is the whole Word, so the rule would be the answer.
  if (!reverse || reverse.before === word.dictionary) {
    return (KEIGO_FORMS as readonly string[]).includes(given.form) ? 'This is a special keigo expression with no suffix rule, so the plain verb that it stands for needs to be memorized.' : IRREGULAR
  }
  const { prefix, ending, before, allBefore } = reverse
  if (allBefore.length > 1) return `In this Verb Group, 「${ending}」 can come from ${quoteList(allBefore)}. Which of these endings does this Word have?`
  return `To go back to the plain dictionary form, ${prefix && `take 「${prefix}」 off the front, then `}drop 「${ending}」 and add 「${before}」.`
}

/** The Verb Group as the hint names it. "iru verb" and "suru verb" would give away いる and する when the question asks for the dictionary form. */
export function hintGroup({ group, dictionary }: RuleWord, toForm: string): string {
  if (toForm !== 'dictionary') return groupLabel(group)
  if (['する', '愛する'].includes(kanjiForm(dictionary))) return 'irregular verb'
  return groupLabel(group === 'iru' || group === 'aru' ? REGULAR_PARENT[group] : group)
}

/**
 * Describes the suffix rule that produces `toForm` from the word's plain
 * dictionary form, without ever revealing the conjugated word itself.
 *
 * Every conjugation rule in rules.json is applied to the dictionary form
 * (see conjugate.ts), so this is accurate regardless of which form the
 * question actually displays as "given". Only a question that asks for the
 * dictionary form itself needs the given Form (see reverseHint). For regular groups (godan,
 * ichidan, suru, adjectives) the rule is a before/after suffix swap, safe to
 * show directly. For the irregular Words (来る, ある, いる, 行く, いい)
 * rules.json stores a fixed literal `result` instead — that IS the answer. Where
 * it follows the rule of a regular group the hint gives that rule (see formRules);
 * the others are called out as irregular rather than ever displayed.
 *
 * A compound target like "desire past negative" stacks 3+ grammatical tags on
 * top of each other (たい, then negate it, then make it past). Unlike a single
 * tag, that combination isn't something learners have memorized as one atomic
 * ending — rules.json still stores it as one fully-composed before/after pair
 * (e.g. する -> したくなかった), so showing it verbatim would just hand over the
 * whole answer instead of the pattern. Those get a generic "combine these"
 * hint that names the tags without spelling out the composed result.
 */
export function getConversionHint(word: RuleWord, toForm: string, rules: Rules, given: GivenForm = { form: 'dictionary', spelling: word.dictionary }): string {
  if (toForm === 'dictionary') return reverseHint(word, given, rules)

  if (!rules[word.group]?.[toForm]) return "This form doesn't follow a simple suffix rule for this word type."

  if (keigoIrregular(word.key, toForm)) {
    return 'This Word has its own keigo verb instead of the お〜 pattern, so it needs to be memorized.'
  }

  const matches = formRules(word, toForm, rules).filter((rule) => rule.before && rule.after && rule.before !== word.dictionary)
  if (matches.length === 0) {
    return IRREGULAR
  }

  const tags = toForm.split(' ')
  if (tags.length > 2) {
    return `This combines multiple forms — ${tags.join(', ')} — stacked on top of each other. Build them up one at a time rather than guessing the whole ending at once.`
  }

  const rulesText = matches
    .map((rule) => `drop 「${rule.before}」 and add 「${kanjiForm(rule.after!)}」${rule.prefix ? `, then put 「${rule.prefix}」 in front` : ''}`)
    .join(', or ')
  return `From the plain dictionary form, ${rulesText}.`
}
