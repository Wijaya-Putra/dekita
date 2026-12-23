import { describe, expect, it } from 'vitest'
import { generateStaticParams } from '../../app/forms/[slug]/page'
import commonData from '@/data/jmdict-common.json'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations } from './conjugate'
import { kanaForm, kanjiForm } from './furigana'
import type { Rules, WordsMap } from './types'
import { explainRule, GROUP_HIGHLIGHTS, GROUP_LABELS, REGULAR_GROUPS, type RuleExplanation } from './ruleExplanation'
import { calculateTransformations } from './transformations'
import { wordRules } from './wordRules'

const rules = rulesData as unknown as Rules
const words = wordsData as unknown as WordsMap

/** The explanation of a question that starts at the dictionary form. */
const explain = (group: string, form: string, dictionary: string, own = rules) => explainRule({ key: kanjiForm(dictionary), group, dictionary, reading: kanaForm(dictionary) }, form, own)

/** The explanation of a question that shows a real Word in a Form and asks for its dictionary form. */
const explainBack = (key: string, form: string, spelling: string) => explainRule({ ...words[key], key }, 'dictionary', wordRules(key, words[key], rules), { form, spelling })

describe('explainRule', () => {
  it('gives the suffix rule of a regular godan verb and links to the Form page', () => {
    expect(explain('godan', 'te-form', '書く')).toEqual({
      text: 'godan verb: 〜く → 〜いて',
      exception: false,
      formHref: '/forms/te-form', pageName: 'Te-form', linkText: 'See this Form',
    })
  })

  it('shows the お prefix of a regular keigo rule (issue #30)', () => {
    expect(explain('godan', 'sonkeigo', '書く')).toEqual({ text: 'godan verb: 〜く → お〜きになる', exception: false, formHref: '/forms/sonkeigo', pageName: 'Sonkeigo', linkText: 'See this Form' })
    expect(explain('ichidan', 'polite kenjougo', '教える').text).toBe('ichidan verb: 〜る → お〜します')
  })

  it('marks an irregular keigo Word as an exception and shows its answers (issue #30)', () => {
    expect(explain('ichidan', 'sonkeigo', '食べる')).toEqual({
      text: 'ichidan verb: 食べる → 召(め)し上(あ)がる',
      exception: true,
      formHref: '/forms/sonkeigo', pageName: 'Sonkeigo', linkText: 'See this Form',
    })
    expect(explain('godan', 'kenjougo', '聞く').text).toBe('godan verb: 聞く → 伺(うかが)う, or お聞(き)きする')
    // 聞く follows the regular rule for sonkeigo.
    expect(explain('godan', 'sonkeigo', '聞く').exception).toBe(false)
  })

  it('finds the irregular keigo answers by Word key, and gives the reading of the dictionary form (issue #191)', () => {
    // もらう has the spelling 貰う.
    expect(explainRule({ ...words['もらう'], key: 'もらう' }, 'kenjougo', rules)).toMatchObject({ text: 'godan verb: 貰(もら)う → いただく', exception: true })
    expect(explainRule({ ...words['来る'], key: '来る' }, 'negative', rules).text).toBe('special verb: 来(く)る → 来(こ)ない')
  })

  it('marks 行く as an exception and shows its fixed result', () => {
    expect(explain('iku', 'te-form', '行[い]く')).toEqual({
      text: 'godan verb: 行(い)く → 行(い)って',
      exception: true,
      formHref: '/forms/te-form', pageName: 'Te-form', linkText: 'See this Form',
    })
  })

  it('marks only the Forms that break the regular rule as an exception', () => {
    expect(explain('iku', 'negative', '行[い]く').exception).toBe(false) // 行かない, as godan
    expect(explain('honorific', 'negative', '下[くだ]さる').exception).toBe(false) // 下さらない, as godan
    expect(explain('honorific', 'polite', '下[くだ]さる').exception).toBe(true) // 下さいます, not 下さります
    expect(explain('aru', 'negative', 'ある').exception).toBe(true) // ない, not あらない
    expect(explain('kuru', 'negative', '来[く]る').exception).toBe(true)
  })

  it('marks a Word that breaks the rule of its Verb Group as an exception: 無い needs さ before そう (issue #178)', () => {
    const nai = { ...words['高い'], dictionary: '無い', sasou: true }
    expect(explain('i-adjective', 'sou', '無い', wordRules('無い', nai, rules))).toMatchObject({ text: expect.stringMatching(/: 〜い → 〜さそう$/), exception: true })
    expect(explain('i-adjective', 'sou', '高い', wordRules('高い', words['高い'], rules))).toMatchObject({ text: expect.stringMatching(/: 〜い → 〜そう$/), exception: false })
  })

  it('shows the rule of the regular Verb Group where an irregular Word follows it (issue #192)', () => {
    expect(explain('iku', 'negative', '行[い]く')).toMatchObject({ text: 'godan verb: 〜く → 〜かない', exception: false })
    expect(explain('iru', 'past', 'いる')).toMatchObject({ text: 'iru verb, like an ichidan verb: 〜る → 〜た', exception: false })
    expect(explain('iru', 'imperative', 'いる')).toMatchObject({ text: 'iru verb, like an ichidan verb: 〜る → 〜ろ, or 〜る → 〜よ', exception: false })
    expect(explain('iru', 'potential', 'いる')).toMatchObject({ text: 'iru verb, like an ichidan verb: 〜る → 〜られる', exception: false })
    expect(explain('aru', 'past', 'ある')).toMatchObject({ text: 'aru verb, like a godan verb: 〜る → 〜った', exception: false })
    expect(explain('ii', 'polite', 'いい')).toMatchObject({ text: 'い-adjective: 〜い → 〜いです', exception: false })
    expect(explain('aru', 'negative', 'ある')).toMatchObject({ text: 'aru verb: ある → ない', exception: true })
  })

  it('names the Verb Group of 愛する and shows its own rule (issue #178)', () => {
    expect(explain('aisuru', 'negative', '愛する')).toEqual({ text: '愛する-type suru verb: 〜する → 〜さない', exception: true, formHref: '/forms/negative', pageName: 'Negative', linkText: 'See this Form' })
  })

  it('keeps the reading of a fixed result, because the reading change is the exception', () => {
    expect(explain('kuru', 'negative', '来[く]る').text).toBe('special verb: 来(く)る → 来(こ)ない')
  })

  it('has a rule for each pair of Verb Group and Form, for every curated Word of the group', () => {
    const missing: string[] = []
    for (const [group, forms] of Object.entries(rules)) {
      const groupWords = Object.values(words).filter((w) => w.group === group)
      expect(groupWords.length, group).toBeGreaterThan(0)
      for (const form of Object.keys(forms)) {
        for (const word of groupWords) {
          const { text } = explain(group, form, word.dictionary)
          if (!text.includes('→')) missing.push(`${group} ${form} ${word.dictionary}`)
        }
      }
    }
    expect(missing).toEqual([])
  })
})

describe('explainRule, back to the dictionary form (issue #191)', () => {
  it('names every ending that the given Form can come from', () => {
    expect(explainBack('上る', 'past', '上った').text).toBe('In godan verbs, 〜った can come from 〜う, 〜つ or 〜る. This verb is 上(のぼ)る, so 〜った goes back to 〜る.')
    expect(explainBack('死ぬ', 'tari', '死んだり').text).toBe('In godan verbs, 〜んだり can come from 〜ぬ, 〜ぶ or 〜む. This verb is 死(し)ぬ, so 〜んだり goes back to 〜ぬ.')
  })

  it.each([
    // [Word key, given Form, given spelling, rule text]
    ['書く', 'past', '書いた', 'godan verb: 〜いた → 〜く'],
    ['泳ぐ', 'te-form', '泳いで', 'godan verb: 〜いで → 〜ぐ'],
    ['書く', 'sonkeigo', 'お書きになる', 'godan verb: お〜きになる → 〜く'],
    ['会う', 'kenjougo', 'お会[あ]いする', 'godan verb: お〜いする → 〜う'],
    ['食べる', 'potential', '食べれる', 'ichidan verb: 〜れる → 〜る'],
    ['勉強', 'negative', '勉強しない', 'suru verb: 〜しない → 〜する'],
    ['愛する', 'negative', '愛さない', '愛する-type suru verb: 〜さない → 〜する'],
    ['信ずる', 'past', '信じた', '〜ずる verb: 〜じた → 〜ずる'],
    ['問う', 'past', '問うた', 'godan verb: 〜うた → 〜う'],
    ['くださる', 'polite', '下さいます', 'honorific godan verb: 〜います → 〜る'],
    ['高い', 'past', '高かった', 'い-adjective: 〜かった → 〜い'],
    ['静かだ', 'negative', '静かじゃない', 'な-adjective: 〜じゃない → 〜だ'],
    ['学生だ', 'past', '学生だった', 'copula (だ): 〜だった → 〜だ'],
  ])('reads the rule of %s, %s, in reverse when one ending is possible', (key, form, spelling, text) => {
    expect(explainBack(key, form, spelling).text).toBe(text)
  })

  it.each([
    ['行く', 'past', '行[い]った', 'godan verb: 行(い)った → 行(い)く', true],
    ['行く', 'negative', '行[い]かない', 'godan verb: 〜かない → 〜く', false],
    ['来る', 'past', '来[き]た', 'special verb: 来(き)た → 来(く)る', true],
    ['ある', 'negative', 'ない', 'aru verb: ない → ある', true],
    ['ある', 'polite past', 'ありました', 'aru verb, like a godan verb: 〜りました → 〜る', false],
    ['ある', 'conditional', 'あったら', 'In godan verbs, 〜ったら can come from 〜う, 〜つ or 〜る. This verb is ある, so 〜ったら goes back to 〜る.', false],
    ['いる', 'imperative', 'いよ', 'iru verb, like an ichidan verb: 〜よ → 〜る', false],
    ['いる', 'sonkeigo', 'おいでになる', 'The honorific おいでになる can come from 行く, 来る or いる. This verb is いる.', true],
    ['いい', 'polite', 'いいです', 'い-adjective: 〜いです → 〜い', false],
    ['いる', 'past', 'いた', 'iru verb, like an ichidan verb: 〜た → 〜る', false],
    ['いい', 'negative', '良[よ]くない', 'い-adjective: 良(よ)くない → いい', true],
    ['見る', 'sonkeigo', 'ご覧[らん]になる', 'ichidan verb: ご覧(らん)になる → 見(み)る', true],
    ['くださる', 'polite', '下さいます', 'honorific godan verb: 〜います → 〜る', true],
    ['くださる', 'negative', '下さらない', 'honorific godan verb: 〜らない → 〜る', false],
    ['する', 'past', 'した', 'suru verb: 〜した → 〜する', true],
  ])('shows the fixed Form of %s, %s, and marks what breaks the regular rule', (key, form, spelling, text, exception) => {
    expect(explainBack(key, form, spelling)).toMatchObject({ text, exception })
  })

  it('names every Word that shares an irregular keigo verb', () => {
    expect(explainBack('食べる', 'sonkeigo', '召[め]し上[あ]がる').text).toBe('The honorific 召(め)し上(あ)がる can come from 食べる or 飲む. This verb is 食(た)べる.')
    expect(explainBack('行く', 'sonkeigo', 'いらっしゃる').text).toBe('The honorific いらっしゃる can come from 行く, 来る or いる. This verb is 行(い)く.')
    expect(explainBack('居る', 'sonkeigo', 'いらっしゃる').text).toBe('The honorific いらっしゃる can come from 行く, 来る or 居る. This verb is 居(い)る.')
    expect(explainBack('もらう', 'kenjougo', 'いただく').text).toBe('The humble いただく can come from 食べる, 飲む or 貰う. This verb is 貰(もら)う.')
    expect(explainBack('聞く', 'kenjougo', '伺[うかが]う')).toMatchObject({ text: 'The humble 伺(うかが)う can come from 行く, 聞く, 訪ねる or 尋ねる. This verb is 聞(き)く.', exception: true })
    // ～きる is another Word key for 着る, not another verb.
    expect(explainBack('～きる', 'sonkeigo', 'お召[め]しになる').text).toBe('ichidan verb: お召(め)しになる → 着(き)る')
  })

  it('says that nothing changes when the Word is in the dictionary form already', () => {
    expect(explainBack('上る', 'dictionary', '上る')).toMatchObject({ text: 'godan verb: 上(のぼ)る is already in the dictionary form, so nothing changes.', exception: false })
    expect(explainBack('来る', 'dictionary', '来る')).toMatchObject({ text: 'special verb: 来(く)る is already in the dictionary form, so nothing changes.', exception: false })
  })

  it('links to the page of the given Form, or to a Guide when there is no other Form', () => {
    expect(explainBack('上る', 'past', '上った')).toMatchObject({ formHref: '/forms/past', linkText: 'See this Form' })
    expect(explain('godan', 'polite negative', '書く')).toMatchObject({ formHref: '/forms/polite-negative', linkText: 'See this Form' })
    expect(explainBack('上る', 'dictionary', '上る')).toMatchObject({ formHref: '/forms/verb-groups', linkText: 'See the Guide' })
    expect(explainBack('静かだ', 'dictionary', '静かだ')).toMatchObject({ formHref: '/forms/adjectives', linkText: 'See the Guide' })
  })
})

describe('explainRule, for every pair of given and asked Forms (issue #191)', () => {
  // An unverified Word is never in a quiz. The uncommon JMdict Words use the same rules, and would add seconds.
  const all = Object.fromEntries(Object.entries({ ...words, ...(commonData as unknown as WordsMap) }).filter(([, word]) => !word.unverified))
  const conjugations = calculateAllConjugations(all, rules)
  const pages = new Set(generateStaticParams().map(({ slug }) => `/forms/${slug}`))
  const spellings = (key: string, form: string) => conjugations[key][form]?.forms ?? []

  /** Every pair that a question can have: the Conjugation mode with its trick questions, and Fill-in-the-Blank, which starts at the dictionary form. */
  const pairs = new Map<string, { from: string; to: string }>()
  for (const { from, to } of calculateTransformations(conjugations)) pairs.set(`${from}::${to}`, { from, to })
  for (const to of ['dictionary', ...new Set(Object.values(rules).flatMap((group) => Object.keys(group)))]) pairs.set(`dictionary::${to}`, { from: 'dictionary', to })

  /** The given Form changes the text only when the question asks for the dictionary form, so the other pairs run once for each Word and asked Form. */
  const asked = [...pairs.values()].filter((pair) => pair.to === 'dictionary')
  const askedForms = [...new Set([...pairs.values()].map((pair) => pair.to))].filter((to) => to !== 'dictionary')

  const problemOf = ({ text, formHref }: RuleExplanation) => {
    if (/by heart/i.test(text)) return 'by heart'
    if (!/→|can come from|already in the dictionary form/.test(text) || /undefined|null|→ 〜?$/.test(text)) return 'no rule'
    return pages.has(formHref) ? null : 'no page'
  }

  it('has a rule and a page for every Word that goes back to the dictionary form', () => {
    expect(asked.length).toBeGreaterThan(20)
    const problems: string[] = []
    let checked = 0
    for (const key of Object.keys(all)) {
      const word = { ...all[key], key }
      const own = wordRules(key, all[key], rules)
      const dictionary = kanjiForm(word.dictionary)
      for (const { from } of asked) {
        for (const spelling of spellings(key, from)) {
          checked++
          const rule = explainRule(word, 'dictionary', own, { form: from, spelling })
          // The ending or the Word that the text goes back to must be the ending of this Word.
          const goal = rule.text.match(/(?:→ |goes back to |This verb is |: )〜?([^→〜:]+?)(?:\.| is already.*)?$/)?.[1].replace(/\([ぁ-ヿ]+\)/g, '') ?? ''
          const problem = problemOf(rule) ?? (goal && dictionary.endsWith(goal) ? null : `goes back to "${goal}"`)
          if (problem) problems.push(`${key}: ${from} ${spelling}: ${rule.text} (${problem})`)
        }
      }
    }
    expect(problems.slice(0, 20)).toEqual([])
    expect(checked).toBeGreaterThan(100_000)
  })

  it('has a rule and a page for every Word and every other asked Form', () => {
    const problems: string[] = []
    for (const key of Object.keys(all)) {
      const word = { ...all[key], key }
      const own = wordRules(key, all[key], rules)
      for (const to of askedForms) {
        if (!spellings(key, to).length) continue
        const rule = explainRule(word, to, own)
        const problem = problemOf(rule)
        if (problem) problems.push(`${key}: ${to}: ${rule.text} (${problem})`)
      }
    }
    expect(problems.slice(0, 20)).toEqual([])
  })
})

describe('GROUP_HIGHLIGHTS', () => {
  it('gives every Verb Group one highlighter color, and all irregular groups the same one (issue #70)', () => {
    expect(Object.keys(GROUP_HIGHLIGHTS).sort()).toEqual(Object.keys(GROUP_LABELS).sort())
    const irregular = Object.keys(GROUP_LABELS).filter((g) => !REGULAR_GROUPS.includes(g))
    expect(new Set(irregular.map((g) => GROUP_HIGHLIGHTS[g])).size).toBe(1)
    expect(new Set(Object.values(GROUP_HIGHLIGHTS)).size).toBe(REGULAR_GROUPS.length + 1)
  })
})
