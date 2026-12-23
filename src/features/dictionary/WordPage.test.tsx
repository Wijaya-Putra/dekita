import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import moved from '@/data/moved-words.json'
import { FORM_FAMILIES, formGloss, formPlace, toHiragana, type FormRow } from '@/engine'
import DictionaryWordPage, { generateMetadata, generateStaticParams } from '../../../app/dictionary/[word]/page'
import { formFromSlug, guideFromSlug } from '../guide/guideData'
import { ALL_WORDS, MEANINGS, PRERENDERED_KEYS } from './data'
import { wordPageProps } from './wordPageData'

afterEach(cleanup)

const params = (word: string) => ({ params: Promise.resolve({ word }) })

const open = async (word: string) => render(await DictionaryWordPage(params(encodeURIComponent(word))))

/** The meanings after the first one. */
const meanings = () => [...(screen.queryByRole('list', { name: 'More meanings' })?.children ?? [])].map((li) => li.textContent)
const facts = () => [...screen.getByRole('region', { name: 'Key Forms' }).querySelectorAll('dt')].map((dt) => `${dt.textContent}: ${dt.nextElementSibling!.textContent}`)

/** The spellings in a cell, each with its reading in hiragana: "来ない こない". */
const spellings = (cell: HTMLElement) =>
  (cell.querySelector('p') ? [...cell.querySelectorAll('p')] : [cell])
    .map((spelling) => {
      const [kanji, kana] = ['rt, rp, .sr-only', 'rp, .sr-only'].map((hidden) => {
        const copy = spelling.cloneNode(true) as HTMLElement
        copy.querySelectorAll(hidden).forEach((e) => e.remove())
        return copy
      })
      kana.querySelectorAll('ruby').forEach((ruby) => ruby.replaceWith(ruby.querySelector('rt')!.textContent!))
      return kanji.textContent && `${kanji.textContent} ${toHiragana(kana.textContent!)}`
    })
    .filter(Boolean)

describe('/dictionary/[word]', () => {
  it('shows the spelling, reading, JLPT Level, Common Word mark, every meaning and the Verb Group at the top (issue #205)', async () => {
    await open('食べる')
    expect(screen.getByRole('heading', { level: 1, name: '食べる' })).toBeInTheDocument()
    const top = within(screen.getByRole('banner'))
    expect(top.getByText('たべる')).toBeInTheDocument()
    expect(top.getByText('N5 (est.)')).toBeInTheDocument()
    expect(top.getByText('Common Word')).toBeInTheDocument()
    expect(top.getByRole('heading', { level: 2, name: 'Meanings' })).toBeInTheDocument()
    expect(top.getByText('to eat')).toBeInTheDocument()
    expect(meanings()).toEqual(['to live on (e.g. a salary); to live off; to subsist on'])
    expect(screen.getByRole('list', { name: 'More meanings' })).toHaveAttribute('start', '2')
    expect(facts()).toEqual(['Verb Group: ichidan verb', 'Stem: 食(た)べ', 'Te-form: 食(た)べて'])
  })

  it('shows a Word with one meaning, no JLPT Level, no Example Sentences and a kana spelling without empty parts (issue #205)', async () => {
    await open('あどけない') // an uncommon Word
    expect(screen.getByText('No JLPT Level')).toBeInTheDocument()
    expect(screen.queryByText('Common Word')).not.toBeInTheDocument()
    expect(meanings()).toEqual([])
    expect(screen.queryByRole('heading', { name: 'Example Sentences' })).not.toBeInTheDocument()
    // The reading is the spelling, so it does not show twice.
    expect(screen.getAllByText('あどけない')).toHaveLength(2) // the heading and the plain non-past
  })

  it('keeps "Practise this Word" near the top when a Word has very many meanings (issue #205)', async () => {
    await open('立てる')
    expect(meanings()).toHaveLength(26)
    const button = screen.getByRole('link', { name: 'Practise this Word' })
    expect(button.compareDocumentPosition(screen.getByRole('list', { name: 'More meanings' }))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it.each([
    ['信ずる', '信ずる is a 〜ずる verb. It conjugates like the ichidan verb 〜じる (信ずる → 信じない).'],
    ['行く', '行く is a godan verb with irregular て and た forms (行って, 行った).'],
    ['問う', '問う is a godan verb with irregular て and た forms (問うて, 問うた).'],
    ['愛する', '愛する is a suru verb, but its negative is 愛さない.'],
  ])('shows what the data says about %s beyond the name of its Verb Group (issue #205)', async (key, note) => {
    await open(key)
    expect(screen.getByText((_, element) => element!.tagName === 'P' && element!.textContent === note)).toBeInTheDocument()
  })

  it.each(['食べる', '来る', 'いる'])('shows no note that only names the kind of %s (issue #205)', async (key) => {
    await open(key)
    expect(screen.queryByText(/ is an? /)).not.toBeInTheDocument()
  })

  it.each([
    ['いる', 'to be (of animate objects); to exist', 'to shoot (arrow, bolt, dart)'],
    ['あげる', 'to give', 'to raise; to elevate'],
    ['差す', 'to hold up (an umbrella, etc.); to put up; to raise', 'to shine'],
    // The noun "sign" is not the verb "to sign", so nothing changes.
    ['サイン', 'autograph; signature', 'sign; signal; indication'],
    ['低い', 'low (rank, degree, value, content, quality, etc.)', 'low (position); close to the ground'],
  ])('opens %s with its usual meaning and keeps the order of the others, also in the meta description (issue #205)', async (key, first, second) => {
    await open(key)
    expect(screen.getByRole('heading', { name: 'Meanings' }).nextElementSibling).toHaveTextContent(first)
    expect(meanings()[0]).toBe(second)
    expect(new Set([first, ...meanings()])).toEqual(new Set(MEANINGS[key]))
    expect((await generateMetadata(params(key))).description).toContain(`means "${first.split(/[;(]/)[0].trim()}`)
  })

  it.each(['constructor', 'toString', 'valueOf', '__proto__', 'hasOwnProperty'])('gives the Not found page for /dictionary/%s, a name that every object has (issue #205)', async (word) => {
    await expect(DictionaryWordPage(params(word))).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
    expect((await generateMetadata(params(word))).title).toBe('Page not found | Dekita')
  })

  it('shows at most 10 Example Sentences with their sources (issue #205)', async () => {
    await open('食べる')
    const list = within(screen.getByRole('region', { name: 'Example Sentences' }))
    expect(list.getAllByRole('listitem')).toHaveLength(10)
    expect(list.getByText('猫は魚を食べる。')).toBeInTheDocument()
    expect(list.getByText(/written for this site/)).toBeInTheDocument()
    expect(list.getByRole('link', { name: 'Tatoeba #5160' })).toHaveAttribute('href', 'https://tatoeba.org/sentences/show/5160')
  })

  // One Word of every Verb Group, the Words with blocked Forms, and one whose kanji do not have the reading (ネ申だ is かみだ).
  it.each(['書く', '食べる', '勉強', '来る', '行く', 'ある', 'いる', 'おる', '知る', 'いらっしゃる', '愛する', '演ずる', '問う', '大きい', 'いい', '静かだ', '学生だ', '夏バテ', '禁ず', 'ウザイ', 'ネ申だ'])(
    'has every Form of %s in the table of its Form Family, with its Form Gloss, furigana and every alternative (issue #205)',
    async (key) => {
      await open(key)
      const { word, forms } = wordPageProps(key)!
      const spellingsOf = (row: FormRow) => row.kanji.map((kanji, i) => `${kanji} ${toHiragana(row.kana[i])}`)
      for (const row of forms) {
        const { family, cell } = formPlace(row.form)
        const { label } = FORM_FAMILIES.find((f) => f.key === family)!
        const table = within(screen.getByRole('table', { name: cell ? label : `${label}: list` }))
        const name = cell ? `${cell.polite ? 'Polite' : 'Plain'} ${cell.past ? 'past' : 'non-past'}` : row.label
        const header = table.getAllByRole('rowheader').find((th) => th.firstElementChild!.textContent === name)!
        const cells = within(header.closest('tr')!).getAllByRole('cell')
        expect(spellings(cells[cell?.negative ? 1 : 0]), row.form).toEqual(spellingsOf(row))
        if (!cell?.negative) expect(header, row.form).toHaveTextContent(formGloss(row.form, word.group))
      }
      // Nothing more than these Forms.
      const shown = screen.getAllByRole('table').flatMap((table) => within(table).getAllByRole('cell').flatMap(spellings))
      expect(shown).toHaveLength(forms.flatMap((row) => row.kanji).length)
    },
  )

  it('puts the furigana of a changed reading above the kanji (issue #205)', async () => {
    await open('来る')
    const row = (name: RegExp) => within(screen.getByRole('table', { name: 'Plain and polite' })).getByRole('row', { name })
    expect(row(/^Plain non-past/)).toHaveTextContent('来(く)る来(こ)ない')
    expect(row(/^Polite non-past/)).toHaveTextContent('来(き)ます来(き)ません')
    cleanup()
    await open('ネ申だ')
    expect(row(/^Plain non-past/)).toHaveTextContent('ネ申(かみ)だネ申(かみ)ではないor ネ申(かみ)じゃない')
    // The stem has no ending that the spelling and the reading share.
    expect(facts()).toContain('Stem: ネ申(かみ)')
  })

  it('names the columns, and links each Form name to its Form page (issue #205)', async () => {
    await open('食べる')
    const plain = within(screen.getByRole('table', { name: 'Plain and polite' }))
    expect(plain.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Form', 'Positive', 'Negative'])
    expect(plain.queryByRole('link', { name: 'Plain non-past' })).not.toBeInTheDocument() // the dictionary form has no page
    expect(plain.getByRole('link', { name: 'Polite past' })).toHaveAttribute('href', '/forms/polite-past')
    const other = within(screen.getByRole('table', { name: 'Connective and other: list' }))
    expect(other.getByRole('link', { name: 'Te-form negative' })).toHaveAttribute('href', '/forms/te-form-negative')
    for (const link of screen.getAllByRole<HTMLAnchorElement>('link').filter((a) => a.pathname.startsWith('/forms/'))) {
      const slug = link.pathname.replace('/forms/', '')
      expect(formFromSlug(slug) ?? guideFromSlug(slug), slug).toBeTruthy()
    }
  })

  it('jumps to each Form Family that the Word has, and "How it works" opens the page that explains it (issue #205)', async () => {
    await open('静かだ')
    const links = within(screen.getByRole('navigation', { name: 'Form Families' })).getAllByRole<HTMLAnchorElement>('link')
    expect(links.map((a) => [a.textContent, document.querySelector(a.hash)?.textContent])).toEqual([
      ['Plain and polite', 'Plain and polite'],
      ['Connective and other', 'Connective and other'],
    ])
    expect(screen.getByRole('link', { name: 'How it works: Plain and polite' })).toHaveAttribute('href', '/forms/adjectives#na-adjectives')
    expect(screen.getByRole('link', { name: 'How it works: Connective and other' })).toHaveAttribute('href', '/forms/adjectives#endings')
    cleanup()
    await open('食べる')
    expect(within(screen.getByRole('navigation', { name: 'Form Families' })).getAllByRole('link')).toHaveLength(9)
    expect(screen.getByRole('link', { name: 'How it works: Desire (〜たい)' })).toHaveAttribute('href', '/forms/desire')
    cleanup()
    // One Form Family needs no links to it.
    await open('禁ず')
    expect(screen.queryByRole('navigation', { name: 'Form Families' })).not.toBeInTheDocument()
  })

  it('links "Practise this Word" to a quiz with only this Word', async () => {
    await open('爽快だ')
    expect(screen.getByRole('link', { name: 'Practise this Word' })).toHaveAttribute('href', '/practice?word=' + encodeURIComponent('爽快だ'))
  })

  it.each(['禁ず', 'ウザイ'])('has no "Practise this Word" for %s, because no question can ask it (issue #205)', async (key) => {
    await open(key)
    expect(screen.queryByRole('link', { name: 'Practise this Word' })).not.toBeInTheDocument()
  })

  it('gives each Word its own title and meta description', async () => {
    const taberu = await generateMetadata(params('食べる'))
    const kaku = await generateMetadata(params('書く'))
    expect(taberu.title).toContain('食べる')
    expect(taberu.description).toContain('to eat')
    expect(kaku.title).not.toBe(taberu.title)
    expect(kaku.description).not.toBe(taberu.description)
  })

  it('prerenders the curated and Common Words only; the other Words render on demand', () => {
    const keys = generateStaticParams().map((p) => p.word)
    expect(keys).toContain('食べる')
    expect(keys).toContain('爽快だ')
    expect(keys).not.toContain('あどけない') // an uncommon Word
    expect(keys.length).toBe(PRERENDERED_KEYS.length)
    expect(ALL_WORDS['あどけない']).toBeDefined()
  })

  it('sends the old link of a Word that has a new key to its page (issue #180)', async () => {
    // Next.js redirects by an error with the kind of redirect and the URL in its digest.
    await expect(DictionaryWordPage(params(encodeURIComponent('直る(なおる)')))).rejects.toMatchObject({
      digest: `NEXT_REDIRECT;replace;/dictionary/${encodeURIComponent('直る')};308;`,
    })
    await expect(DictionaryWordPage(params('no such Word'))).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
    expect(Object.entries(moved).filter(([from, to]) => ALL_WORDS[from] || !ALL_WORDS[to])).toEqual([])
  })
})
