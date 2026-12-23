import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import { explainRule, type Rules } from '@/engine'
import { formDetails, formSlug, ALL_FORMS, GUIDES, parentForm, type RuleRow } from './guideData'

/** Marked parts as one text. */
const plain = (parts: { text: string }[]) => parts.map(({ text }) => text).join('')
/** The rule of a row, such as "〜く → 〜いて", and the Form of its example Word. */
const ruleOf = ({ from, to }: RuleRow) => `${from} → ${plain(to)}`
const resultOf = ({ example }: RuleRow) => plain(example.result)

const FORMS_DIR = path.resolve(import.meta.dirname, '../../../content/guide/forms')

describe('Form page and Guide data', () => {
  it('has an MDX page for every Form in the engine, and no page for a Form the engine lacks', () => {
    const missing = ALL_FORMS.filter((form) => !existsSync(path.join(FORMS_DIR, `${formSlug(form)}.mdx`)))
    expect(missing).toEqual([])
    const slugs = ALL_FORMS.map(formSlug)
    const orphans = readdirSync(FORMS_DIR).filter((file) => !slugs.includes(file.replace(/\.mdx$/, '')))
    expect(orphans).toEqual([])
  })

  it('has an MDX file for every Guide', () => {
    for (const { slug } of GUIDES) expect(existsSync(path.resolve(FORMS_DIR, `../${slug}.mdx`))).toBe(true)
  })

  it('a rule names the page that it links to as the page names itself (issue #195)', () => {
    const rules = rulesData as unknown as Rules
    const rule = (group: string, dictionary: string, form: string) => explainRule({ key: dictionary, group, dictionary, reading: dictionary }, form, rules)
    for (const form of ALL_FORMS) expect(rule('godan', '書く', form)).toMatchObject({ formHref: `/forms/${formSlug(form)}`, pageName: formDetails(form)!.label })
    // The dictionary form has no page: the rule links to a Guide.
    for (const { formHref, pageName } of [rule('godan', '書く', 'dictionary'), rule('i-adjective', '高い', 'dictionary')]) {
      expect(pageName).toBe(GUIDES.find((guide) => formHref === `/forms/${guide.slug}`)!.title)
    }
  })

  it('knows the Forms that every Verb Group has, and the ones only some have', () => {
    expect(ALL_FORMS).toContain('te-form')
    expect(ALL_FORMS).toContain('polite causative passive past negative')
    expect(new Set(ALL_FORMS).size).toBe(ALL_FORMS.length)
  })

  it('builds each Form on a simpler Form', () => {
    expect(parentForm('negative')).toBe('dictionary')
    expect(parentForm('polite')).toBe('dictionary')
    expect(parentForm('past negative')).toBe('negative') // 食べなかった ← 食べない
    expect(parentForm('polite past negative')).toBe('past negative') // 食べませんでした ← 食べなかった
    expect(parentForm('desire polite past')).toBe('desire past') // 食べたかったです ← 食べたかった
    expect(parentForm('polite sou')).toBe('sou')
    expect(parentForm('causative passive past negative')).toBe('causative passive negative')
    expect(parentForm('causative passive past')).toBe('causative passive')
    expect(parentForm('te-form negative')).toBe('negative') // 食べないで ← 食べない
    expect(parentForm('desire te-form negative')).toBe('desire negative')
    expect(parentForm('conditional')).toBe('past') // 食べたら ← 食べた
    expect(parentForm('progressive')).toBe('te-form') // 食べている ← 食べて
    expect(parentForm('obligation')).toBe('provisional negative') // 食べなければならない ← 食べなければ
    expect(parentForm('imperative negative')).toBe('dictionary') // 食べるな ← 食べる
    expect(parentForm('sonkeigo')).toBe('polite') // お書きになる ← 書き(ます)
    expect(parentForm('polite kenjougo')).toBe('kenjougo')
  })

  it('shows the お prefix of a keigo rule, with a regular Word as its example (issue #30)', () => {
    const godan = formDetails('kenjougo')!.rules.find((g) => g.group === 'godan')!
    const row = godan.rows.find((r) => ruleOf(r) === '〜く → お〜きする')!
    expect(resultOf(row)).toMatch(/^お.きする$/)
    expect(row.example.result.filter((part) => part.changed).map((part) => part.text)).toEqual(['お', 'きする'])
  })

  it('shows the exact spelling that each rule makes, also when two rules end the same way', () => {
    const ichidan = formDetails('potential')!.rules.find((g) => g.group === 'ichidan')!
    const short = ichidan.rows.find((row) => ruleOf(row) === '〜る → 〜れる')!
    const long = ichidan.rows.find((row) => ruleOf(row) === '〜る → 〜られる')!
    expect(resultOf(short)).toMatch(/[^ら]れる$/)
    expect(resultOf(long)).toMatch(/られる$/)
  })

  it('puts する with the exceptions, as the Verb Groups page says', () => {
    const { rules, exceptions } = formDetails('negative')!
    expect(rules.map((g) => g.group)).not.toContain('suru')
    expect(exceptions.map((g) => g.group)).toContain('suru')
  })

  it('gives the rule for each regular Verb Group, with an example Word', () => {
    const { rules, exceptions } = formDetails('te-form')!
    const godan = rules.find((g) => g.group === 'godan')!
    const ku = godan.rows.find((row) => ruleOf(row) === '〜く → 〜いて')!
    expect(resultOf(ku)).toMatch(/いて$/)
    const ichidan = rules.find((g) => g.group === 'ichidan')!
    expect(ruleOf(ichidan.rows[0])).toBe('〜る → 〜て')
    expect(ichidan.rows[0].example.key).toBeTruthy()
    const [iku] = exceptions.find((g) => g.group === 'iku')!.rows
    expect([ruleOf(iku), iku.example.key, resultOf(iku)]).toEqual(['行く → 行って', '行く', '行って'])
    expect(ruleOf(exceptions.find((g) => g.group === 'kuru')!.rows[0])).toBe('来る → 来て')
  })

  it('shows a common Word as the example, not 要る, 意味する or 生ずる (issue #178)', () => {
    for (const form of ALL_FORMS) {
      const { rules, exceptions } = formDetails(form)!
      const keys = [...rules, ...exceptions].flatMap((g) => g.rows).map((row) => row.example.key)
      expect(keys.filter((key) => ['要る', '意味', '生ずる'].includes(key)), form).toEqual([])
    }
    const { rules, exceptions } = formDetails('negative')!
    expect(resultOf(rules.find((g) => g.group === 'godan')!.rows.find((r) => ruleOf(r) === '〜る → 〜らない')!)).toBe('取らない')
    expect(resultOf(exceptions.find((g) => g.group === 'suru')!.rows[0])).toBe('勉強しない')
  })

  it('leaves out a Verb Group that has no such Form', () => {
    const { rules, exceptions } = formDetails('causative')!
    expect([...rules, ...exceptions].map((g) => g.group)).not.toContain('i-adjective')
    expect([...rules, ...exceptions].map((g) => g.group)).not.toContain('aru')
  })

  it('has no details for a Form the engine lacks', () => {
    expect(formDetails('flying')).toBeNull()
  })

  describe('the exceptions of a Form (issue #198)', () => {
    const groups = (form: string) => formDetails(form)!.exceptions.map(({ group }) => group)
    const regular = (form: string) => formDetails(form)!.regularWords.map(({ dictionary, results }) => `${dictionary} → ${results.join(' or ')}`)

    it('has only the Verb Groups that break the regular rule in this Form, and names the special Words that follow it', () => {
      expect(groups('negative')).toEqual(['kuru', 'suru', 'aisuru', 'aru', 'ii', 'zuru'])
      expect(regular('negative')).toEqual(['行く → 行かない', 'いる → いない', 'いらっしゃる → いらっしゃらない', '問う → 問わない', '学生だ → 学生ではない or 学生じゃない'])
      expect(groups('te-form')).toEqual(['iku', 'kuru', 'suru', 'aisuru', 'ii', 'zuru', 'tou'])
      expect(regular('te-form')).toEqual(['ある → あって', 'いる → いて', 'いらっしゃる → いらっしゃって', '学生だ → 学生で'])
      // いらっしゃいます, not いらっしゃります.
      expect(groups('polite')).toContain('honorific')
      // いよ is as regular as 食べよ.
      expect(regular('imperative')).toContain('いる → いろ or いよ')
    })

    it('names 来る and する as regular where every verb has the same rule, and not when only the spelling fits', () => {
      expect(groups('imperative negative')).toEqual(['zuru'])
      expect(regular('imperative negative')).toEqual(expect.arrayContaining(['来る → 来るな', '勉強する → 勉強するな']))
      expect(groups('provisional')).toEqual(['aisuru', 'ii', 'zuru'])
      // 来られる looks like 取られる, but it is こられる.
      expect(groups('passive')).toEqual(['kuru', 'suru', 'aisuru', 'zuru'])
    })

    it('keeps every rule of a Verb Group together when one of them breaks the regular rule', () => {
      // 学生なら is not a Form of the な-adjectives.
      const copula = formDetails('conditional')!.exceptions.find((g) => g.group === 'copula')!
      expect(copula.rows.map(ruleOf)).toEqual(['〜だ → 〜だったら', '〜だ → 〜なら'])
      expect(regular('conditional').join()).not.toContain('学生')
    })

    it('loses no Verb Group: each one that has the Form is in the rules, in the exceptions or in the regular Words', () => {
      for (const form of ALL_FORMS) {
        const { rules, exceptions, regularWords } = formDetails(form)!
        const expected = Object.keys(rulesData).filter((group) => form in rulesData[group as keyof typeof rulesData])
        expect([...rules, ...exceptions, ...regularWords].map(({ group }) => group).sort(), form).toEqual(expected.sort())
      }
    })

    it('keeps the rules of one ending together: 〜る has 4 ways to say "must"', () => {
      const godan = formDetails('obligation')!.rules.find((g) => g.group === 'godan')!
      expect(godan.rows.slice(0, 5).map(ruleOf)).toEqual(['〜る → 〜らなければならない', '〜る → 〜らなければいけない', '〜る → 〜らなくてはならない', '〜る → 〜らなくてはいけない', '〜つ → 〜たなければならない'])
    })

    it('marks a verb of its own as a whole, also when it starts with the same kana', () => {
      const [iru] = formDetails('sonkeigo')!.exceptions.find((g) => g.group === 'iru')!.rows
      expect(iru.to).toEqual([{ text: 'いらっしゃる', changed: true }])
    })
  })
})
