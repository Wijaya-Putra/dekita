import { describe, expect, it } from 'vitest'
import uncommonData from '@/data/jmdict-uncommon.json'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import type { Rules, WordsMap } from './types'
import { calculateAllConjugations } from './conjugate'
import { getConversionHint, hintGroup } from './conversionHint'
import { kanaForm, kanjiForm } from './furigana'
import { KEIGO_IRREGULARS } from './keigo'
import { explainRule, REGULAR_GROUPS } from './ruleExplanation'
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

  it('gives the rule where 行く, いる and ある follow the rule of their regular Verb Group (issue #192)', () => {
    expect(hintFor('iku', 'negative', '行く')).toBe('From the plain dictionary form, drop 「く」 and add 「かない」.')
    expect(hintFor('iru', 'past', 'いる')).toBe('From the plain dictionary form, drop 「る」 and add 「た」.')
    expect(hintFor('aru', 'past', 'ある')).toBe('From the plain dictionary form, drop 「る」 and add 「った」.')
    expect(hintFor('iku', 'progressive', '行く')).toMatch(/irregular/)
  })

  it('shows an ending without the notation of its reading (issue #192)', () => {
    const ii = { ...(wordsData as unknown as WordsMap)['いい'], dictionary: '食いつきがいい', reading: 'くいつきがいい' }
    expect(getConversionHint({ ...ii, key: ii.dictionary }, 'negative', wordRules(ii.dictionary, ii, rules))).toBe('From the plain dictionary form, drop 「いい」 and add 「良くない」.')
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

    it('gives the rule in reverse where 行く, いる and ある follow the rule of their regular Verb Group (issue #192)', () => {
      expect(hintBack('iku', 'negative', '行[い]かない', '行く')).toBe('To go back to the plain dictionary form, drop 「かない」 and add 「く」.')
      expect(hintBack('iru', 'conditional', 'いたら', 'いる')).toBe('To go back to the plain dictionary form, drop 「たら」 and add 「る」.')
      expect(hintBack('aru', 'conditional', 'あったら', 'ある')).toBe('In this Verb Group, 「ったら」 can come from 「う」, 「つ」 or 「る」. Which of these endings does this Word have?')
      for (const [group, form, spelling, dictionary] of [['iku', 'past', '行[い]った', '行く'], ['iku', 'te-form', '行[い]って', '行く'], ['aru', 'negative', 'ない', 'ある']]) {
        expect(hintBack(group, form, spelling, dictionary)).toMatch(/irregular/)
      }
    })

    it('does not name the Word that the question asks for (issue #192)', () => {
      const label = (key: string, form = 'dictionary') => hintGroup({ ...(wordsData as unknown as WordsMap)[key], key }, form)
      expect(['いる', 'ある', 'する', '愛する', '行く', '勉強'].map((key) => label(key))).toEqual(['ichidan verb', 'godan verb', 'irregular verb', 'irregular verb', 'godan verb', 'suru verb'])
      expect(label('いる', 'past')).toBe('iru verb')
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

describe('the hint and "Why" agree, in both directions (issue #192)', () => {
  const curated = wordsData as unknown as WordsMap
  const all = { ...(uncommonData as unknown as WordsMap), ...curated }
  // Every Word of an irregular Verb Group, and one Word for each ending of the regular ones.
  const samples = Object.entries(all).filter(([, w]) => !REGULAR_GROUPS.includes(w.group) && (w.group !== 'suru' || curated[w.dictionary]) && !w.unverified).map(([key]) => key)
  const keys = [...samples, 'する', '勉強', '買う', '書く', '泳ぐ', '話す', '待つ', '死ぬ', '遊ぶ', '飲む', '取る', '食べる', 'くれる', '高い', '静かだ']
  const conjugations = calculateAllConjugations(Object.fromEntries(keys.map((key) => [key, all[key]])), rules)

  const questions = keys.flatMap((key) => {
    const word = { ...all[key], key }
    const own = wordRules(key, all[key], rules)
    return Object.entries(conjugations[key])
      .filter(([form, { forms }]) => form !== 'dictionary' && forms.length > 0)
      .flatMap(([form, { forms }]) => [
        { key, form, back: false, answers: forms, hint: getConversionHint(word, form, own), group: hintGroup(word, form), why: explainRule(word, form, own) },
        ...forms.map((spelling) => {
          const given = { form, spelling }
          return { key, form, back: true, answers: [word.dictionary], hint: getConversionHint(word, 'dictionary', own, given), group: hintGroup(word, 'dictionary'), why: explainRule(word, 'dictionary', own, given) }
        }),
      ])
  })
  const byHeart = (hint: string) => /memorized/.test(hint)
  const name = ({ key, form, back }: (typeof questions)[number]) => `${key} ${back ? '<-' : '->'} ${form}`

  it('the hint says "memorize" only when "Why" has no rule', () => {
    expect(new Set(questions.map((q) => all[q.key].group)).size).toBe(15)
    // The rule of する is 〜した → 〜する: its ending is the whole Word, so the hint cannot give it.
    const wrong = questions.filter((q) => all[q.key].dictionary !== 'する' && byHeart(q.hint) !== !/〜/.test(q.why.text))
    expect(wrong.map(name)).toEqual([])
    expect(questions.filter((q) => byHeart(q.hint) && !q.why.exception).map(name)).toEqual([])
  })

  it('a hint never holds the answer', () => {
    const leaks = questions.filter((q) => q.answers.some((a) => `${q.group} ${q.hint}`.includes(kanjiForm(a)) || q.hint.includes(kanaForm(a))))
    expect(leaks.map(name)).toEqual([])
  })

  it.each([
    ['行く', /^(past|te-form|conditional|tari)$|^(polite )?prohibition$|progressive|sonkeigo|kenjougo/],
    ['いる', /sonkeigo|kenjougo/],
    ['ある', /^(past|te-form|conditional|provisional|tari) negative$|^negative$/],
    ['いい', /^(?!polite$)/],
    ['来る', /^/],
  ])('%s has irregular Forms only where Japanese has them', (key, irregular) => {
    const own = questions.filter((q) => q.key === key)
    expect(own.length).toBeGreaterThan(20)
    expect(own.filter((q) => byHeart(q.hint) !== irregular.test(q.form) || q.why.exception !== irregular.test(q.form)).map(name)).toEqual([])
  })
})
