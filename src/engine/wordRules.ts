// What one Word does differently from the rules of its Verb Group (issue #178). keigo.ts holds the irregular keigo answers.
import { kanjiForm } from './furigana'
import type { GroupRules, Rules, Word } from './types'

/** Verbs that already mean "can ~", or that name something no one decides to do (Japan Foundation, 可能形 活-06), also at the end of a phrase: 話がわかる. Not 計り知る: 計り知れない is right. */
const NO_POTENTIAL = /(分か|わか|判|でき|出来|見え|視え|聞こえ)る$|^(要|知|かか|掛か|罹|架か|係)る$|が(かか|掛か)る$/

/** Words that are the potential of another verb already: 読める is "can read", so 読められる is wrong. */
export const POTENTIAL_WORDS = [
  '言える', '話せる', '使える', '飲める', '食える', '読める', '眠れる', '貰える', '頂ける', '釣れる', '見抜ける', '言い表せる', '頷ける', '彷徨える', 'もてる',
  '食べられる', '居られる', '見られる', '切り捨てられる', '見れる', '寝れる', '着れる', '撮れる', '採れる', '捕れる', '穫れる', '獲れる',
]

/** One-kanji する verbs (JMdict: vs-s). They are one word, so 〜できる, 〜なさる and 〜いたす do not fit: 達できる and 達なさる are wrong. */
export const ONE_KANJI_SURU = ['関する', '対する', '達する', '罰する', '接する', '熱する', '察する', '制する', '題する', '脱する', '徹する', '面する', '有する', '要する', '反する']

/** These say 属しない as well as 属さない, in at least 1 of 5 cases (Tanomura 2009, table 1). 愛する and the others say 愛さない. */
export const BOTH_NEGATIVES = ['属する', '害する', '称する']

/** The Forms that a Word does not have. A name stands for every Form with that name in it: "potential" is also "polite potential negative". */
function missingForms(key: string, word: Word): string[] {
  const dictionary = kanjiForm(word.dictionary)
  if (ONE_KANJI_SURU.includes(key)) return ['potential', 'sonkeigo', 'kenjougo']
  // 居ている is wrong: 居る is already "is there", as いる is.
  if (dictionary === '居る') return ['progressive']
  // Of the 愛する Verb Group, only 愛する has a potential in use: 愛せる.
  if (word.group === 'aisuru' && key !== '愛する') return ['potential']
  return NO_POTENTIAL.test(dictionary) || POTENTIAL_WORDS.includes(key) ? ['potential'] : []
}

/** The rules for one Word: the rules of its Verb Group with the Word's own changes. A Word with no change gets the same object back. */
export function wordRules(key: string, word: Word, rules: Rules): Rules {
  const missing = missingForms(key, word)
  // お世話になる has its お already: おお世話になりになる is wrong.
  const hasPrefix = /^[おご御]/.test(word.dictionary)
  const bothNegatives = BOTH_NEGATIVES.includes(key)
  if (!missing.length && !hasPrefix && !bothNegatives && !word.sasou) return rules

  const own: GroupRules = {}
  for (const [form, rule] of Object.entries(rules[word.group] ?? {})) {
    if (missing.some((name) => form.split(' ').includes(name))) continue
    const forms = rule.forms.flatMap((r) => {
      if (hasPrefix && r.prefix) return []
      if (word.sasou && r.after?.startsWith('そう')) return [{ ...r, after: `さ${r.after}`, exception: true }]
      if (bothNegatives && r.after?.startsWith('さな')) return [r, { ...r, after: r.after.replace('さな', 'しな') }]
      return [r]
    })
    if (forms.length) own[form] = { ...rule, forms }
  }
  return { ...rules, [word.group]: own }
}
