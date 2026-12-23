import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import { explainRule, type Rules } from '@/engine'
import { formDetails, formSlug, ALL_FORMS, GUIDES, parentForm } from './guideData'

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
    const row = godan.rows.find((r) => r.rule === '〜く → お〜きする')!
    expect(row.example!.result).toMatch(/^お.きする$/)
  })

  it('shows the exact spelling that each rule makes, also when two rules end the same way', () => {
    const ichidan = formDetails('potential')!.rules.find((g) => g.group === 'ichidan')!
    const short = ichidan.rows.find((row) => row.rule === '〜る → 〜れる')!
    const long = ichidan.rows.find((row) => row.rule === '〜る → 〜られる')!
    expect(short.example!.result).toMatch(/[^ら]れる$/)
    expect(long.example!.result).toMatch(/られる$/)
  })

  it('puts する with the exceptions, as the Verb Groups page says', () => {
    const { rules, exceptions } = formDetails('negative')!
    expect(rules.map((g) => g.group)).not.toContain('suru')
    expect(exceptions.map((g) => g.group)).toContain('suru')
  })

  it('gives the rule for each regular Verb Group, with an example Word', () => {
    const { rules, exceptions } = formDetails('te-form')!
    const godan = rules.find((g) => g.group === 'godan')!
    const ku = godan.rows.find((row) => row.rule === '〜く → 〜いて')!
    expect(ku.example).toMatchObject({ result: expect.stringMatching(/いて$/) })
    const ichidan = rules.find((g) => g.group === 'ichidan')!
    expect(ichidan.rows[0]).toMatchObject({ rule: '〜る → 〜て' })
    expect(ichidan.rows[0].example?.key).toBeTruthy()
    expect(exceptions.find((g) => g.group === 'iku')!.rows[0]).toMatchObject({ rule: '行く → 行って', example: { key: '行く', result: '行って' } })
    expect(exceptions.find((g) => g.group === 'kuru')!.rows[0].rule).toBe('来る → 来て')
  })

  it('shows a common Word as the example, not 要る, 意味する or 生ずる (issue #178)', () => {
    for (const form of ALL_FORMS) {
      const { rules, exceptions } = formDetails(form)!
      const keys = [...rules, ...exceptions].flatMap((g) => g.rows).map((row) => row.example?.key)
      expect(keys.filter((key) => ['要る', '意味', '生ずる'].includes(key!)), form).toEqual([])
    }
    const { rules, exceptions } = formDetails('negative')!
    expect(rules.find((g) => g.group === 'godan')!.rows.find((r) => r.rule === '〜る → 〜らない')!.example!.result).toBe('取らない')
    expect(exceptions.find((g) => g.group === 'suru')!.rows[0].example!.result).toBe('勉強しない')
  })

  it('leaves out a Verb Group that has no such Form', () => {
    const { rules, exceptions } = formDetails('causative')!
    expect([...rules, ...exceptions].map((g) => g.group)).not.toContain('i-adjective')
    expect([...rules, ...exceptions].map((g) => g.group)).not.toContain('aru')
  })

  it('has no details for a Form the engine lacks', () => {
    expect(formDetails('flying')).toBeNull()
  })
})
