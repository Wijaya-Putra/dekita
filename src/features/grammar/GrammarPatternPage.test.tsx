import { cleanup, render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import GrammarSlugPage from '../../../app/grammar/[slug]/page'
import { GRAMMAR_PATTERNS } from './grammarData'
import { highlightOf } from './highlight'

afterEach(cleanup)

const page = (slug: string) => GrammarSlugPage({ params: Promise.resolve({ slug }) })
const open = async (slug: string) => render(await page(slug))
const rows = () => within(screen.getByRole('list', { name: 'Structure' })).getAllByRole('listitem').map((row) => row.textContent)
const section = (name: string) => within(screen.getByRole('region', { name }))

describe('a Grammar Pattern page (issue #202)', () => {
  it('starts with the name, the JLPT Level, the romaji and the meaning, the first meaning apart from the others', async () => {
    await open('uchi-ni')
    expect(screen.getByRole('heading', { level: 1, name: '〜うちに' })).toBeInTheDocument()
    expect(screen.getByText('N3 (est.)')).toBeInTheDocument()
    expect(screen.getByText('uchi ni')).toBeInTheDocument()
    expect(screen.getByText('while (before it changes)')).toHaveTextContent(/^while \(before it changes\)$/)
    expect(screen.getByText("; before it's too late; in the course of")).toBeInTheDocument()
  })

  it('shows an English label apart from the Japanese name', async () => {
    await open('eru-rareru-potential')
    const title = screen.getByRole('heading', { level: 1, name: '〜える / 〜られる potential' })
    expect(within(title).getByText('potential')).toHaveAttribute('lang', 'en')
    expect(within(title).getByText('〜られる')).toBeInTheDocument()
    expect(screen.getByText('eru / rareru')).toBeInTheDocument()
  })

  it('joins the rows with the same ending, and reads the choices with "or"', async () => {
    await open('uchi-ni')
    expect(rows()).toEqual([
      'Fill in Verb dictionary form or Fill in Verb nai-form or Fill in i-adjective + Pattern うちに',
      'Fill in Verb te-form + Pattern いる + Pattern うちに',
      'Fill in na-adjective + Pattern な + Pattern うちに',
      'Fill in Noun + Particle の + Pattern うちに',
    ])
  })

  it('keeps the shared ending beside all of its choices, in one box that does not wrap', async () => {
    await open('ni-koshita-koto-wa-nai')
    const ending = section('How to build it').getAllByText('に越したことはない')[0].closest('[data-kind]')!
    const choice = screen.getByRole('link', { name: 'Verb nai-form' }).closest('[data-kind]')!
    let box = ending.parentElement!
    while (!box.contains(choice)) box = box.parentElement!
    expect(box.tagName).toBe('SPAN')
    expect(box).not.toHaveClass('flex-wrap')
  })

  it('links each Verb block to its Form page and each Particle block to its Particle page', async () => {
    await open('uchi-ni')
    const build = section('How to build it')
    expect(build.getByRole('link', { name: 'Verb nai-form' })).toHaveAttribute('href', '/forms/negative')
    expect(build.getByRole('link', { name: 'Verb te-form' })).toHaveAttribute('href', '/forms/te-form')
    expect(build.getByRole('link', { name: 'の' })).toHaveAttribute('href', '/particles/no')
    cleanup()
    // An optional Particle links too.
    await open('yue-ni')
    expect(screen.getByRole('link', { name: '(が)' })).toHaveAttribute('href', '/particles/ga')
  })

  it.each([
    ['uchi-ni', ['You fill this in', 'Particle', 'Stays the same']],
    ['te-kara', ['You fill this in', 'Particle']],
    ['amari-nai', ['You fill this in', 'Stays the same']],
    ['ta', ['You fill this in']],
  ])('has a key for the colours of %s only', async (slug, names) => {
    await open(slug)
    expect([...screen.getByTestId('structure-key').children].map((name) => name.textContent)).toEqual(names)
  })

  it('shows a condition beside its row, not in a block', async () => {
    await open('eru-rareru-potential')
    const row = screen.getByText('Group 2')
    expect(row.closest('[data-kind]')).toBeNull()
    expect(screen.getByText('られる').closest('[data-kind]')).toHaveTextContent(/^Pattern られる$/)
    expect(rows()).toEqual(['Fill in Verb dictionary form + Pattern る Group 1: final u → e', 'Fill in Verb nai stem + Pattern られる Group 2'])
    cleanup()
    // The condition of one choice stands beside that choice.
    await open('mai')
    expect(rows()).toEqual(['Fill in Verb dictionary form or Fill in Verb masu stem ichidan verbs + Pattern まい'])
  })

  it('shows in brackets what the learner can leave out', async () => {
    await open('ikan-de-ikan-ni-yorazu')
    expect(rows()).toEqual(['Fill in Noun (+ の) + Pattern いかんで', 'Fill in Noun (+ の) + Pattern いかんによらず'])
    cleanup()
    await open('sura')
    expect(rows()).toEqual(['Fill in Noun (+ particle) + Pattern すら'])
  })

  it('shows くらい and ぐらい as the same Particle', async () => {
    await open('kurai-gurai')
    expect(rows()).toEqual(['Fill in Noun + Particle くらい', 'Fill in Noun + Particle ぐらい'])
    for (const name of ['くらい', 'ぐらい']) expect(section('How to build it').getByRole('link', { name })).toHaveAttribute('href', '/particles/kurai')
  })

  it('links to the page of a Form that no block links to', async () => {
    await open('eru-rareru-potential')
    expect(screen.getByRole('link', { name: 'Potential' })).toHaveAttribute('href', '/forms/potential')
    expect(screen.getByText(/^Form page:/)).toHaveTextContent('Form page: Potential')
    cleanup()
    await open('te-kara')
    expect(screen.queryByText(/^Form page:/)).toBeNull()
  })

  it('shows a set of words as a table, without a key', async () => {
    await open('sonkeigo')
    const table = within(section('The words').getByRole('table'))
    expect(table.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Honorific verbs', 'Use it in place of'])
    expect(table.getAllByRole('row')).toHaveLength(7)
    expect(table.getByRole('row', { name: '召し上がる 食べる・飲む' })).toBeInTheDocument()
    expect(table.getByRole('rowheader', { name: 'くださる' })).toBeInTheDocument()
    expect(screen.queryByTestId('structure-key')).toBeNull()
    expect(screen.queryByRole('heading', { name: 'How to build it' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Sonkeigo' })).toHaveAttribute('href', '/forms/sonkeigo')
  })

  it('shows the Example Sentences with the marked pattern, the translation and one line with all sources', async () => {
    await open('ba-hodo')
    const examples = section('Example Sentences')
    const sentence = examples.getByText((_, el) => el?.tagName === 'P' && el.textContent === '早ければ早いほどいい。')
    expect([...sentence.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['ければ', 'ほど'])
    expect(examples.getAllByText(/^Sentence sources:/)).toHaveLength(1)
    cleanup()
    await open('katawara')
    expect(screen.getByText(/^Sentence sources:/)).toHaveTextContent('written for this site')
  })

  it('lists the related Grammar Patterns with their meaning, and leaves the section out when there is none', async () => {
    await open('to-mieru-to-miete')
    const links = section('Compare with').getAllByRole('link')
    expect(links.map((a) => [a.getAttribute('href'), a.textContent])).toEqual([
      ['/grammar/rashii', '〜らしい hearsay/conjecture apparently; it seems; I hear'],
      ['/grammar/you-da', '〜ようだ it seems; it appears (judging from evidence)'],
    ])
    cleanup()
    await open('ba-hodo')
    expect(screen.queryByRole('heading', { name: 'Compare with' })).toBeNull()
  })
})

describe('every Grammar Pattern page (issue #202)', () => {
  it('has all the text, links, places and sources of its Grammar Pattern', async () => {
    const words = (text: string) => text.replace(/\s+/g, '')
    for (const p of GRAMMAR_PATTERNS) {
      const root = document.createElement('div')
      root.innerHTML = renderToStaticMarkup(await page(p.slug))
      const text = (selector: string) => words(root.querySelector(selector)?.textContent ?? '')
      const say = (what: string) => `${p.slug}: ${what}`

      // The romaji may leave out the label that the name already has.
      for (const part of p.romaji.split(/[()]/)) expect(text('header'), say('romaji')).toContain(words(part))
      expect(text('header'), say('meaning')).toContain(words(p.meaning))
      expect(text('header'), say('level')).toContain(`${p.level}(est.)`)
      expect(text('[aria-labelledby="note"]'), say('note')).toBe(words(`Good to know${p.body}`))
      for (const id of ['pattern', 'examples', ...(p.related.length ? ['related'] : [])]) expect(root.querySelectorAll(`#${id}`), say(`#${id}`)).toHaveLength(1)

      const hrefs = [...root.querySelectorAll('a')].map((a) => a.getAttribute('href'))
      for (const form of p.forms.filter((form) => form !== 'dictionary')) expect(hrefs, say(form)).toContain(`/forms/${form.replace(/ /g, '-')}`)
      expect(
        [...root.querySelectorAll('[aria-labelledby="related"] a')].map((a) => a.getAttribute('href')),
        say('related'),
      ).toEqual(p.related.map((slug) => `/grammar/${slug}`))

      const items = [...root.querySelectorAll('[aria-labelledby="examples"] li')]
      expect(items, say('sentences')).toHaveLength(p.examples.length)
      for (const [i, { ja, en }] of p.examples.entries()) {
        expect(words(items[i].textContent!), say(ja)).toBe(words(`${i + 1}${ja}${en}`))
        expect([...items[i].querySelectorAll('mark')].map((mark) => mark.textContent), say(ja)).toEqual(highlightOf(p, ja).map(([start, end]) => ja.slice(start, end)))
      }
      const ids = p.examples.flatMap(({ source, id }) => (source === 'tatoeba' ? [`https://tatoeba.org/sentences/show/${id}`] : []))
      expect(hrefs.filter((href) => href?.includes('tatoeba.org')), say('sources')).toEqual(ids)
      for (const [source, name] of [['openjlpt', 'OpenJLPT'], ['site', 'writtenforthissite']] as const)
        expect(text('[aria-labelledby="examples"] > p').includes(name), say(name)).toBe(p.examples.some((s) => s.source === source))
    }
  })
})
