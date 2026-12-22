import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import type { Rules, WordsMap } from './types'
import { explainRule, GROUP_HIGHLIGHTS, GROUP_LABELS, REGULAR_GROUPS } from './ruleExplanation'
import { wordRules } from './wordRules'

const rules = rulesData as unknown as Rules
const words = wordsData as unknown as WordsMap

describe('explainRule', () => {
  it('gives the suffix rule of a regular godan verb and links to the Guide page of the Form', () => {
    expect(explainRule('godan', 'te-form', '書く', rules)).toEqual({
      text: 'godan verb: 〜く → 〜いて',
      exception: false,
      guideHref: '/forms/te-form',
    })
  })

  it('shows the お prefix of a regular keigo rule (issue #30)', () => {
    expect(explainRule('godan', 'sonkeigo', '書く', rules)).toEqual({ text: 'godan verb: 〜く → お〜きになる', exception: false, guideHref: '/forms/sonkeigo' })
    expect(explainRule('ichidan', 'polite kenjougo', '教える', rules).text).toBe('ichidan verb: 〜る → お〜します')
  })

  it('marks an irregular keigo Word as an exception and shows its answers (issue #30)', () => {
    expect(explainRule('ichidan', 'sonkeigo', '食べる', rules)).toEqual({
      text: 'ichidan verb: 食べる → 召(め)し上(あ)がる',
      exception: true,
      guideHref: '/forms/sonkeigo',
    })
    expect(explainRule('godan', 'kenjougo', '聞く', rules).text).toBe('godan verb: 聞く → 伺(うかが)う, or お聞(き)きする')
    // 聞く follows the regular rule for sonkeigo.
    expect(explainRule('godan', 'sonkeigo', '聞く', rules).exception).toBe(false)
  })

  it('marks 行く as an exception and shows its fixed result', () => {
    expect(explainRule('iku', 'te-form', '行[い]く', rules)).toEqual({
      text: 'godan verb: 行(い)く → 行(い)って',
      exception: true,
      guideHref: '/forms/te-form',
    })
  })

  it('marks only the Forms that break the regular rule as an exception', () => {
    expect(explainRule('iku', 'negative', '行[い]く', rules).exception).toBe(false) // 行かない, as godan
    expect(explainRule('honorific', 'negative', '下[くだ]さる', rules).exception).toBe(false) // 下さらない, as godan
    expect(explainRule('honorific', 'polite', '下[くだ]さる', rules).exception).toBe(true) // 下さいます, not 下さります
    expect(explainRule('aru', 'negative', 'ある', rules).exception).toBe(true) // ない, not あらない
    expect(explainRule('kuru', 'negative', '来[く]る', rules).exception).toBe(true)
  })

  it('marks a Word that breaks the rule of its Verb Group as an exception: 無い needs さ before そう (issue #178)', () => {
    const nai = { ...words['高い'], dictionary: '無い', sasou: true }
    expect(explainRule('i-adjective', 'sou', '無い', wordRules('無い', nai, rules))).toMatchObject({ text: expect.stringMatching(/: 〜い → 〜さそう$/), exception: true })
    expect(explainRule('i-adjective', 'sou', '高い', wordRules('高い', words['高い'], rules))).toMatchObject({ text: expect.stringMatching(/: 〜い → 〜そう$/), exception: false })
  })

  it('names the Verb Group of 愛する and shows its own rule (issue #178)', () => {
    expect(explainRule('aisuru', 'negative', '愛する', rules)).toEqual({ text: '愛する-type suru verb: 〜する → 〜さない', exception: true, guideHref: '/forms/negative' })
  })

  it('keeps the reading of a fixed result, because the reading change is the exception', () => {
    expect(explainRule('kuru', 'negative', '来[く]る', rules).text).toBe('special verb: 来(く)る → 来(こ)ない')
  })

  it('has a rule for each pair of Verb Group and Form, for every curated Word of the group', () => {
    const missing: string[] = []
    for (const [group, forms] of Object.entries(rules)) {
      const groupWords = Object.values(words).filter((w) => w.group === group)
      expect(groupWords.length, group).toBeGreaterThan(0)
      for (const form of Object.keys(forms)) {
        for (const word of groupWords) {
          const { text } = explainRule(group, form, word.dictionary, rules)
          if (!text.includes('→')) missing.push(`${group} ${form} ${word.dictionary}`)
        }
      }
    }
    expect(missing).toEqual([])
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
