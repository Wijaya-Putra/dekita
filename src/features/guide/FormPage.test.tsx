import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import curated from '@/data/words.json'
import { formTable, groupLabel, kanjiForm, REGULAR_GROUPS, type Rules, type WordsMap } from '@/engine'
import { patternsUsingForm } from '@/features/grammar/grammarData'
import { wordPath } from '@/lib/site'
import { loadMdx } from '@/test/mdx'
import { FormPage } from './FormPage'
// The text of the Form pages before the redesign: each heading, paragraph and list item.
import before from './formTextBefore198.json'
import { ALL_FORMS, formDetails, formFromSlug, formSlug, taberuForm, type FormDetails } from './guideData'

const RULES = rulesData as unknown as Rules
const WORDS = curated as unknown as WordsMap
const SLUGS = ALL_FORMS.map(formSlug)

afterEach(cleanup)

/** Opens a Form page with its real text and data. `change` replaces a part of the data. */
async function open(slug: string, change: Partial<FormDetails> = {}, patterns = patternsUsingForm(formFromSlug(slug)!)) {
  const { default: Prose } = await loadMdx(`guide/forms/${slug}.mdx`)
  return render(<FormPage details={{ ...formDetails(formFromSlug(slug)!)!, ...change }} patterns={patterns} Prose={Prose} />)
}

const table = (name: string) => screen.getByRole('table', { name })
const squash = (text: string | null) => text!.replace(/\s+/g, ' ').trim()
/** The text of each row of a table, with each changed part in 【】. */
function rowsOf(name: string): string[][] {
  const [, ...rows] = within(table(name)).getAllByRole('row')
  return rows.map((row) => {
    const copy = row.cloneNode(true) as HTMLElement
    for (const mark of copy.querySelectorAll('mark')) mark.textContent = `【${mark.textContent}】`
    return [...copy.children].map((cell) => squash(cell.textContent))
  })
}
const section = (name: string) => within(screen.getByRole('region', { name }))
const BUILDS_ON = 'What it builds on, and what comes next'
const PATTERNS = 'Grammar Patterns that use it'

describe('Form page (issue #198)', () => {
  it('has the Form of 食べる and the name of the Form as its title, then the Form Gloss and the text', async () => {
    await open('negative')
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => squash(h.textContent))).toEqual(['食べない Negative'])
    expect(screen.getByText('do not ~')).toBeInTheDocument()
    expect(screen.getByText(/The plain negative/)).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getAllByRole('link').map((a) => a.textContent)).toEqual(['Resources', 'Forms'])
  })

  it('shows the rule for each Verb Group with its ending, example and reading, and marks what changes', async () => {
    await open('negative')
    expect(within(table('Rules')).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Verb Group', 'Ending', 'Example', 'Reading'])
    const rows = rowsOf('Rules')
    expect(rows[0]).toEqual(['godan verb', '〜る → 〜【らない】', '取る → 取【らない】', 'とらない'])
    expect(rows.slice(-4)).toEqual([
      ['ichidan verb', '〜る → 〜【ない】', '開ける → 開け【ない】', 'あけない'],
      ['い-adjective', '〜い → 〜【くない】', '大きい → 大き【くない】', 'おおきくない'],
      ['な-adjective', '〜だ → 〜【ではない】', '静かだ → 静か【ではない】', 'しずかではない'],
      ['な-adjective', '〜だ → 〜【じゃない】', '静かだ → 静か【じゃない】', 'しずかじゃない'],
    ])
    expect(screen.getByText('The part that changes')).toBeInTheDocument()
  })

  it('shows the exceptions in a table of their own, and only names the Words that follow the regular rule', async () => {
    await open('negative')
    const rows = rowsOf('Exceptions')
    expect(rows[0]).toEqual(['special verb', '来る → 来【ない】', '来る → 来【ない】', '【こ】ない'])
    expect(rows.map(([group]) => group)).toEqual(['special verb', 'suru verb', '愛する-type suru verb', 'aru verb', 'い-adjective', '〜ずる verb'])
    expect(table('Exceptions')).not.toHaveTextContent('行く')
    const note = screen.getByText(/follow the regular rule in this one/).closest('p')!
    expect(note).toHaveTextContent('行く → 行かない、いる → いない、いらっしゃる → いらっしゃらない、問う → 問わない、学生だ → 学生ではない or 学生じゃない')
    expect(within(note).getByRole('link', { name: '行く' })).toHaveAttribute('href', wordPath('行く'))
  })

  it('names only the first Form of a regular Word that has more than 2', async () => {
    await open('obligation')
    expect(screen.getByText(/follow the regular rule in this one/)).toHaveTextContent('行く → 行かなければならない …、いる → いなければならない …')
  })

  it('marks the お that keigo puts in front, and the whole of a keigo verb of its own', async () => {
    await open('sonkeigo')
    expect(rowsOf('Rules')[0]).toEqual(['godan verb', '〜る → 【お】〜【りになる】', '取る → 【お】取【りになる】', 'おとりになる'])
    expect(rowsOf('Exceptions')[0]).toEqual(['godan verb', '行く → 【いらっしゃる】', '行く → 【いらっしゃる】', 'いらっしゃる'])
  })

  it('shows the Form that it builds on, and links to the Forms that build on it', async () => {
    await open('past-negative')
    const chain = section(BUILDS_ON)
    expect(chain.getAllByRole('link').map((a) => [squash(a.textContent), a.getAttribute('href')])).toEqual([
      ['See the Form map', '/forms/form-map'],
      ['食べない Negative', '/forms/negative'],
      ['食べませんでした Polite past negative', '/forms/polite-past-negative'],
      ['食べなかったら Conditional negative', '/forms/conditional-negative'],
      ['食べなかったり Tari negative', '/forms/tari-negative'],
    ])
    expect(within(chain.getByRole('list', { name: 'Forms that build on it' })).getAllByRole('listitem')).toHaveLength(3)
  })

  it('shows the dictionary form as text, because it has no page', async () => {
    await open('negative')
    const chain = section(BUILDS_ON)
    expect(chain.getByText('Dictionary form')).toBeInTheDocument()
    expect(chain.queryByRole('link', { name: /Dictionary form/ })).toBeNull()
  })

  it('groups the Grammar Patterns by JLPT Level', async () => {
    await open('te-form')
    const patterns = section(PATTERNS)
    const levels = patterns.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(levels[0]).toBe('N5')
    expect(levels).toEqual([...levels].sort().reverse())
    expect(patterns.getAllByRole('link')).toHaveLength(patternsUsingForm('te-form').length)
    expect(within(patterns.getByRole('list', { name: 'JLPT N5' })).getByRole('link', { name: '〜てもいい' })).toHaveAttribute('href', '/grammar/te-mo-ii')
    expect(within(patterns.getByRole('list', { name: 'JLPT N5' })).getByRole('link', { name: '〜てください' })).toHaveAttribute('href', '/grammar/te-kudasai')
  })

  it('leaves out a section that has nothing to show', async () => {
    await open('polite-causative', { exceptions: [], regularWords: [] }, [])
    expect(screen.getAllByRole('region').map((region) => squash(region.querySelector('h2')!.textContent))).toEqual(['The rules', 'What it builds on'])
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.getAllByRole('table')).toHaveLength(1)
  })

  it('puts the extra text about exceptions below their table', async () => {
    await open('kenjougo')
    const exceptions = section('Exceptions to learn')
    expect(exceptions.getByRole('heading', { level: 3, name: 'Irregular Words' })).toBeInTheDocument()
    expect(exceptions.getByText(/拝見する/)).toBeInTheDocument()
    cleanup()
    await open('imperative')
    expect(section('Exceptions to learn').getByText(/The imperative of/)).toHaveTextContent('The imperative of くれる is only くれ')
  })
})

describe('All Form pages (issue #198)', () => {
  it('has the old text of every Form page', () => {
    expect(Object.keys(before).sort()).toEqual([...SLUGS].sort())
  })

  it.each(SLUGS)('%s keeps its text, has right examples, and has no empty section', async (slug) => {
    const { container } = await open(slug)
    const form = formFromSlug(slug)!

    // Every heading, paragraph and list item of the old text is a block of the page.
    const blocks = [...container.querySelectorAll('h2, h3, p, li')].map((block) => squash(block.textContent))
    const isKept = (text: string) => blocks.includes(text) || (text === 'Exceptions' && blocks.includes('Exceptions to learn'))
    expect(before[slug as keyof typeof before].filter((text) => !isKept(text))).toEqual([])

    expect(squash(screen.getByRole('heading', { level: 1 }).textContent)).toMatch(/^[\p{sc=Han}\p{sc=Hiragana}]+ [A-Z]/u)
    for (const region of screen.getAllByRole('region')) {
      expect(region.querySelectorAll('tbody tr, a, li').length, region.textContent!).toBeGreaterThan(0)
    }

    for (const name of ['Rules', 'Exceptions']) {
      const shown = new Map<string, string[]>()
      for (const row of within(table(name)).getAllByRole('row').slice(1)) {
        const [label, ending, example, reading] = [...row.children]
        const link = within(example as HTMLElement).getByRole('link')
        const key = decodeURIComponent(link.getAttribute('href')!.replace('/dictionary/', ''))
        const word = WORDS[key]
        const [dictionary, result] = squash(example.textContent).split(' → ')
        const [from, to] = squash(ending.textContent).split(' → ')
        const forms = formTable(word, RULES, key).find((entry) => entry.form === form)!
        const place = `${name}: ${row.textContent}`
        // The example is a Form that the engine gives, with the reading of that Form.
        expect(forms.kanji, place).toContain(result)
        expect(squash(reading.textContent), place).toBe(forms.kana[forms.kanji.indexOf(result)])
        expect(dictionary, place).toBe(kanjiForm(word.dictionary))
        expect(squash(label.textContent), place).toBe(groupLabel(word.group))
        expect(REGULAR_GROUPS.includes(word.group), place).toBe(name === 'Rules')
        // The ending makes the example, and what is not marked is still the dictionary form.
        const stem = from.startsWith('〜') ? dictionary.slice(0, dictionary.length - from.length + 1) : ''
        expect(from.startsWith('〜') ? to.replace('〜', stem) : to, place).toBe(result)
        const unmarked = example.cloneNode(true) as HTMLElement
        for (const mark of unmarked.querySelectorAll('mark')) mark.remove()
        expect(dictionary.startsWith(unmarked.textContent!.split('→')[1].trim()), place).toBe(true)
        shown.set(word.group, [...(shown.get(word.group) ?? []), result])
      }
      // Each Verb Group shows every rule that the engine has. No Word on the site uses these 6: お〜にになる for 死ぬ is お亡くなりになる.
      for (const [group, results] of shown) {
        const noWord = /sonkeigo|kenjougo/.test(form) && group === 'godan' ? (form.includes('sonkeigo') ? 1 : 2) : 0
        expect(results, `${name}: ${group}`).toHaveLength(RULES[group][form].forms.length - noWord)
      }
    }
  })

  it('marks a changed reading only in the Forms of 来る', async () => {
    const marked = new Set(ALL_FORMS.flatMap((form) => {
      const { rules, exceptions } = formDetails(form)!
      return [...rules, ...exceptions].flatMap((group) => group.rows).filter((row) => row.example.reading.some((part) => part.changed)).map((row) => row.example.key)
    }))
    expect([...marked]).toEqual(['来る'])
  })

  it('has a Form of 食べる for the title of every page', () => {
    expect(ALL_FORMS.filter((form) => !taberuForm(form))).toEqual([])
  })
})
