import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import type { Rules, WordsMap } from './types'
import { getConversionHint } from './conversionHint'
import { kanaForm, kanjiForm } from './furigana'
import { KEIGO_IRREGULARS } from './keigo'
import { wordRules } from './wordRules'

const rules = rulesData as unknown as Rules
const hintFor = (group: string, toForm: string, dictionary: string, key = dictionary) => getConversionHint({ key, group, dictionary, reading: dictionary }, toForm, rules)
const hintBack = (group: string, form: string, spelling: string, dictionary: string) => getConversionHint({ key: dictionary, group, dictionary, reading: dictionary }, 'dictionary', rules, { form, spelling })

describe('getConversionHint', () => {
  it('describes the before/after suffix rule for a regular godan verb', () => {
    const hint = hintFor('godan', 'negative', '成る')
    expect(hint).toContain('drop 「る」')
    expect(hint).toContain('add 「らない」')
    expect(hint).not.toContain('成らない') // never the conjugated answer itself
  })

  it('picks the one matching ending out of the group’s several alternatives', () => {
    // godan.negative has 9 alternative endings (る/つ/う/く/ぐ/す/ぬ/ぶ/む) - only the one
    // matching this word's actual dictionary ending should be selected.
    const hint = hintFor('godan', 'negative', '書く')
    expect(hint).toContain('drop 「く」')
    expect(hint).toContain('add 「かない」')
    expect(hint).not.toContain('「る」')
    expect(hint).not.toContain('「う」')
  })

  it('joins multiple applicable alternatives (e.g. na-adjective negative has two valid endings)', () => {
    const hint = hintFor('na-adjective', 'negative', '静かだ')
    expect(hint).toContain('ではない')
    expect(hint).toContain('じゃない')
    expect(hint).toContain(', or ')
  })

  it('never leaks the literal answer for irregular closed-class groups (kuru)', () => {
    const hint = hintFor('kuru', 'negative', '来る')
    expect(hint.toLowerCase()).toContain('irregular')
    expect(hint).not.toContain('来ない')
    expect(hint).not.toContain('こない')
  })

  it('never leaks the literal answer for irregular closed-class groups (aru)', () => {
    const hint = hintFor('aru', 'negative', 'ある')
    expect(hint.toLowerCase()).toContain('irregular')
    expect(hint).not.toContain('ない')
  })

  it('never leaks the literal answer for irregular closed-class groups (ii)', () => {
    const hint = hintFor('ii', 'negative', 'いい')
    expect(hint.toLowerCase()).toContain('irregular')
    expect(hint).not.toContain('良くない')
    expect(hint).not.toContain('よくない')
  })

  it('falls back gracefully when the group/form combination has no rule at all', () => {
    const hint = hintFor('nonexistent-group', 'negative', 'x')
    expect(hint).toContain("doesn't follow")
  })

  it('finds the irregular keigo answers by Word key: もらう has the spelling 貰う (issue #191)', () => {
    expect(hintFor('godan', 'kenjougo', '貰う', 'もらう')).toContain('has its own keigo verb')
  })

  it('the hint of an irregular keigo Word never holds an answer: 召し上がる is not an example for 食べる (issue #192)', () => {
    const leaks: string[] = []
    let checked = 0
    for (const [key, answers] of Object.entries(KEIGO_IRREGULARS)) {
      for (const [form, spellings] of Object.entries(answers)) {
        for (const answer of spellings) {
          const hint = hintFor('ichidan', form, key)
          checked++
          if (hint.includes(kanjiForm(answer)) || hint.includes(kanaForm(answer))) leaks.push(`${key} ${form} ${answer}`)
        }
      }
    }
    expect(checked).toBeGreaterThan(50)
    expect(leaks).toEqual([])
  })

  it('never leaks the answer for する, whose ending is the whole Word (issue #192)', () => {
    expect(hintFor('suru', 'negative', 'する')).toMatch(/irregular/)
    expect(hintBack('suru', 'past', 'した', 'する')).toMatch(/irregular/)
    expect(hintFor('suru', 'negative', '勉強する')).toContain('add 「しない」')
  })

  describe('back to the dictionary form (issue #191)', () => {
    it('reads the rule of the given Form in reverse when one ending is possible', () => {
      expect(hintBack('godan', 'past', '書いた', '書く')).toBe('To go back to the plain dictionary form, drop 「いた」 and add 「く」.')
      expect(hintBack('godan', 'sonkeigo', 'お書きになる', '書く')).toBe('To go back to the plain dictionary form, take 「お」 off the front, then drop 「きになる」 and add 「く」.')
    })

    it('names every possible ending, and does not say which one is right', () => {
      expect(hintBack('godan', 'past', '上った', '上る')).toBe('In this Verb Group, 「った」 can come from 「う」, 「つ」 or 「る」. Which of these endings does this Word have?')
    })

    it('never leaks the literal answer of an irregular or keigo Word', () => {
      expect(hintBack('kuru', 'past', '来[き]た', '来る')).toMatch(/irregular/)
      expect(hintBack('ichidan', 'sonkeigo', 'ご覧[らん]になる', '見る')).toMatch(/special keigo expression/)
      expect(hintBack('ichidan', 'sonkeigo', 'ご覧[らん]になる', '見る')).not.toContain('見る')
      expect(hintBack('ichidan', 'sonkeigo', '召[め]し上[あ]がる', '食べる')).not.toContain('食べる')
    })

    it('does not give away a trick question', () => {
      expect(hintBack('godan', 'dictionary', '書く', '書く')).toBe(
        'The dictionary form is the form that a dictionary lists. In this Verb Group it ends in 「う」, 「く」, 「ぐ」, 「す」, 「つ」, 「ぬ」, 「ぶ」, 「む」 or 「る」.',
      )
      expect(hintBack('kuru', 'dictionary', '来る', '来る')).toBe('The dictionary form is the form that a dictionary lists.')
      const kureru = { key: 'くれる', ...(wordsData as unknown as WordsMap)['くれる'] }
      expect(getConversionHint(kureru, 'dictionary', wordRules('くれる', kureru, rules))).toMatch(/it ends in 「る」\.$/)
    })
  })

  describe('compound (3+ tag) targets', () => {
    // Regression: a reviewer converting 省略しなかった (past negative) to "desire" form got a hint
    // reading "add 「したくなかった」" - which, since a suru word's stem is already fully visible
    // in the given word, IS the complete answer. Unlike a single tag (a fact learners memorize as
    // one atomic ending), a 3-tag compound like "desire past negative" is *composed* from three
    // separate rules, so revealing the one fully-composed suffix skips the actual challenge.
    it('never leaks the fully-composed suffix for a suru compound target (the exact reported case)', () => {
      const hint = hintFor('suru', 'desire past negative', '省略する')
      expect(hint).not.toContain('したくなかった')
      expect(hint).toContain('desire')
      expect(hint).toContain('past')
      expect(hint).toContain('negative')
    })

    it('applies the same suppression to godan, not just suru (the composed suffix is just as revealing there)', () => {
      const hint = hintFor('godan', 'desire past negative', '成る')
      expect(hint).not.toContain('りたくなかった')
      expect(hint).toContain('desire')
    })

    it('still reveals the suffix for a simple 2-tag target - only 3+ tag compounds are suppressed', () => {
      const hint = hintFor('godan', 'past negative', '成る')
      expect(hint).toContain('drop 「る」')
      expect(hint).toContain('add 「らなかった」')
    })
  })
})
