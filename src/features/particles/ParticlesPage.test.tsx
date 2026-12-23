import { readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import ParticleSlugPage, { generateMetadata, generateStaticParams } from '../../../app/particles/[slug]/page'
import ParticlesPage from '../../../app/particles/page'
import GrammarSlugPage from '../../../app/grammar/[slug]/page'
import tatoeba from '@/data/particle-sentences.json'
import { furigana } from '@/test/furigana'
import { PARTICLES, patternsUsingParticle } from './particleData'

afterEach(cleanup)

const params = (slug: string) => ({ params: Promise.resolve({ slug }) })
const open = async (slug: string) => render(await ParticleSlugPage(params(slug)))
const uses = () => screen.getAllByRole('region', { name: /^\d+\. / })
/** The text of an element as a learner reads it: no furigana, and one space between words. */
function textOf(element: Element) {
  const copy = element.cloneNode(true) as Element
  copy.querySelectorAll('rt, rp').forEach((e) => e.remove())
  return copy.textContent!.replace(/\s+/g, ' ')
}

describe('/particles (issues #97 and #199)', () => {
  it('groups all 25 Particles by JLPT Level, each a link with its romaji and meaning', () => {
    render(<ParticlesPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Particles' })).toBeInTheDocument()
    const groups = screen.getAllByRole('region').map((group) => [within(group).getByRole('heading', { level: 2 }).textContent, within(group).getAllByRole('link').length])
    expect(groups).toEqual([['N5 19 Particles', 19], ['N4 4 Particles', 4], ['N3 2 Particles', 2]])
    const links = screen.getAllByRole('region').flatMap((group) => within(group).getAllByRole('link'))
    expect(links.map((a) => a.getAttribute('href'))).toEqual(PARTICLES.map((p) => `/particles/${p.slug}`))
    expect(links[0]).toHaveAccessibleName('は wa marks the topic, what the sentence is about')
  })
})

describe('/particles/[slug] (issues #97 and #199)', () => {
  it('starts with a list of the uses, and each jumps to its use', async () => {
    const { container } = await open('ga')
    expect(screen.getByRole('heading', { level: 1, name: 'The particle が' })).toBeInTheDocument()
    const list = within(screen.getByRole('region', { name: '5 uses' })).getAllByRole('link')
    expect(list.map((a) => a.getAttribute('href'))).toEqual(['#use-1', '#use-2', '#use-3', '#use-4', '#use-5'])
    expect(list[2]).toHaveAccessibleName('3 Something that exists Noun + が + ある / いる')
    expect(container.querySelector('#use-3')).toHaveTextContent('3. Something that exists')
    // The list comes before the first use.
    expect(list[4].compareDocumentPosition(uses()[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows each use with its structure blocks and Example Sentences, the Particle marked', async () => {
    await open('ni')
    const first = within(uses()[0])
    expect(first.getByRole('group', { name: 'Structure' })).toHaveTextContent('Particle に')
    // The に block does not link to the page it is on.
    expect(within(first.getByRole('group', { name: 'Structure' })).queryByRole('link', { name: 'に' })).toBeNull()
    const sentences = first.getAllByRole('listitem')
    expect(sentences).toHaveLength(3)
    for (const sentence of sentences) expect(within(sentence).getByText('に', { selector: 'mark' })).toBeInTheDocument()
  })

  it('gives the sources of the Example Sentences of a use in one line, by number', async () => {
    await open('nado')
    const [list, sayExample] = uses()
    expect(list).toHaveTextContent(/Sentence sources: 1 Tatoeba #\d+ · 2 Tatoeba #\d+ · 3 Tatoeba #\d+$/)
    expect(sayExample).toHaveTextContent(/Sentence sources: 1–2 written for this site · 3 Tatoeba #\d+$/)
    const link = within(sayExample).getByRole('link', { name: /^Tatoeba #/ })
    expect(link).toHaveAttribute('href', `https://tatoeba.org/sentences/show/${link.textContent!.replace(/\D/g, '')}`)
  })

  it('shows furigana from the start, and hides it with the Furigana button', async () => {
    await open('ga')
    const sentence = within(uses()[0]).getAllByRole('listitem')[0]
    const button = within(screen.getByRole('group', { name: 'Reading help' })).getByRole('button', { name: 'Furigana', pressed: true })
    expect(furigana(sentence)).toEqual(['雨=あめ', '降=ふ'])
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(document.querySelectorAll('rt')).toHaveLength(0)
    expect(sentence).toHaveTextContent('雨が降っている。')
    fireEvent.click(button)
    expect(furigana(sentence)).toEqual(['雨=あめ', '降=ふ'])
  })

  it('shows the romaji only after the Romaji button', async () => {
    await open('ga')
    const romaji = screen.getByText('Ame ga futte iru.')
    expect(romaji).not.toBeVisible()
    const button = screen.getByRole('button', { name: 'Romaji', pressed: false })
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(romaji).toBeVisible()
    fireEvent.click(button)
    expect(romaji).not.toBeVisible()
  })

  it('has no buttons and shows the romaji when scripts are off (issue #199)', async () => {
    const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(await ParticleSlugPage(params('ga'))) }} />)
    const [group, romaji] = [screen.getByRole('group', { name: 'Reading help' }), screen.getByText('Ame ga futte iru.')]
    expect(group).toBeVisible()
    expect(romaji).not.toBeVisible()
    // A browser reads what is in <noscript> only when scripts are off.
    container.querySelectorAll('noscript').forEach((element) => (element.outerHTML = element.textContent!))
    expect(group).not.toBeVisible()
    expect(romaji).toBeVisible()
    // jsdom keeps the rules of a style whose parent goes away.
    container.querySelector('style')!.remove()
  })

  it('writes long vowels in romaji as in kana, not with a line above (issue #199)', () => {
    const romaji = PARTICLES.flatMap((p) => p.uses).flatMap((use) => use.examples).map((sentence) => sentence.romaji ?? '')
    expect(romaji.filter((text) => /[^\x20-\x7e]/.test(text))).toEqual([])
  })

  it('does not save the two choices', async () => {
    await open('ga')
    fireEvent.click(screen.getByRole('button', { name: 'Furigana' }))
    fireEvent.click(screen.getByRole('button', { name: 'Romaji' }))
    expect(window.localStorage).toHaveLength(0)
    expect(window.sessionStorage).toHaveLength(0)
    cleanup()
    await open('ni')
    expect(screen.getByRole('button', { name: 'Furigana', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Romaji', pressed: false })).toBeInTheDocument()
  })

  it('shows a choice of Particles as one particle block, each Particle linked', async () => {
    await open('wa')
    const structure = within(uses()[2]).getByRole('group', { name: 'Structure' })
    expect(structure).toHaveTextContent('Particle に / で / と / から')
    expect(within(structure).getByRole('link', { name: 'に' })).toHaveAttribute('href', '/particles/ni')
    cleanup()
    // Each Particle can be left out.
    await open('mo')
    expect(within(uses()[2]).getByRole('group', { name: 'Structure' })).toHaveTextContent('Particle (に) / (で) / (と)')
  })

  it.each(PARTICLES.map((p) => p.slug))('%s keeps the full text of its file, its links and its places', async (slug) => {
    const { container } = await open(slug)
    const [, frontmatter, body] = readFileSync(`content/particles/${slug}.mdx`, 'utf8').split(/^---\r?\n/m)
    const file = parse(frontmatter)
    const page = textOf(container)
    const has = (part: Element | string, text: string) => expect(typeof part === 'string' ? part : textOf(part)).toContain(text.replace(/\s+/g, ' ').trim())

    has(page, file.gloss.slice(1))
    has(page, `${file.level} (est.)`)
    for (const paragraph of body.trim().split(/\r?\n\s*\n/)) has(page, paragraph)
    expect(uses()).toHaveLength(file.uses.length)
    file.uses.forEach((use: { title: string; examples?: Array<{ ja: string; en: string }> }, i: number) => {
      has(uses()[i], `${i + 1}. ${use.title}`)
      expect(uses()[i].querySelector(`#use-${i + 1}`)).not.toBeNull()
      const stored = (tatoeba as Record<string, Array<Array<{ ja: string; en: string; id: number }>>>)[slug][i]
      for (const { ja, en } of [...(use.examples ?? []), ...stored]) {
        has(uses()[i], ja)
        has(uses()[i], en)
      }
      for (const { id } of stored) expect(uses()[i].querySelector(`a[href="https://tatoeba.org/sentences/show/${id}"]`)).toHaveTextContent(`Tatoeba #${id}`)
    })
    const patterns = within(screen.getByRole('region', { name: `Grammar Patterns with ${file.particle}` })).getAllByRole('link')
    expect(patterns.map((a) => a.getAttribute('href'))).toEqual(patternsUsingParticle(file.particle).map((p) => `/grammar/${p.slug}`))
    expect(container.querySelector('#patterns')).not.toBeNull()
  })

  it('shows the English label of a Grammar Pattern as English (issue #199)', async () => {
    await open('ga')
    const link = screen.getByRole('link', { name: '〜が but' })
    expect(within(link).getByText('〜が')).toHaveAttribute('lang', 'ja')
    expect(within(link).getByText('but')).toHaveAttribute('lang', 'en')
    expect(link).not.toHaveAttribute('lang')
  })

  it('knows every page at build time, and gives each its own title', async () => {
    expect(generateStaticParams()).toEqual(PARTICLES.map(({ slug }) => ({ slug })))
    expect((await generateMetadata(params('ni'))).title).toContain('に')
  })
})

describe('a particle block on a Grammar Pattern page (issue #97)', () => {
  it('links to the Particle page', async () => {
    render(await GrammarSlugPage(params('ku-suru-ni-suru')))
    expect(within(screen.getByRole('list', { name: 'Structure' })).getAllByRole('link', { name: 'に' })[0]).toHaveAttribute('href', '/particles/ni')
  })
})
