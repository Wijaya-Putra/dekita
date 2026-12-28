import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { JsonLd } from '@/components/seo/JsonLd'
import { ALL_WORDS, MOVED } from '@/features/dictionary/data'
import { FormPage } from '@/features/guide/FormPage'
import { formDetails } from '@/features/guide/guideData'
import { GuidePage } from '@/features/guide/GuidePage'
import DictionaryWordPage, { generateMetadata as wordMetadata } from './dictionary/[word]/page'
import FormsPage from './forms/page'
import GrammarSlugPage from './grammar/[slug]/page'
import GrammarPage from './grammar/page'
import { metadata as fallback } from './layout'
import HowDoISayPage from './how-do-i-say/page'
import HomePage from './page'
import ParticleSlugPage from './particles/[slug]/page'
import ParticlesPage from './particles/page'
import robots from './robots'
import sitemap from './sitemap'

vi.mock('next/navigation', () => ({ usePathname: () => '/', useSearchParams: () => new URLSearchParams() }))
// The framework replaces the font call at build time.
vi.mock('next/font/google', () => ({ Noto_Sans_JP: () => ({ variable: 'font' }) }))
vi.mock('next/font/local', () => ({ default: () => ({ variable: 'font' }) }))

const ADDRESS = 'https://dekita-verb-conjugation.vercel.app'

interface PageModule {
  metadata?: Metadata
  generateStaticParams?: () => Array<Record<string, string>>
  generateMetadata?: (props: { params: Promise<Record<string, string>> }) => Promise<Metadata>
}
interface Page {
  /** The URL path that Next.js serves the page on. */
  path: string
  metadata: Metadata
}

/** Every page that the build makes, found from the route files themselves, so that a new page cannot be forgotten. */
async function builtPages(): Promise<Page[]> {
  const files = readdirSync('app', { recursive: true, encoding: 'utf8' }).filter((file) => path.basename(file) === 'page.tsx')
  const pages = await Promise.all(
    files.map(async (file) => {
      const route = path.dirname(file).replaceAll('\\', '/')
      const page: PageModule = await import(/* @vite-ignore */ path.resolve('app', file))
      if (!page.generateStaticParams) return [{ path: route === '.' ? '/' : `/${route}`, metadata: page.metadata ?? {} }]
      return Promise.all(
        page.generateStaticParams().map(async (params) => ({
          path: '/' + route.replace(/\[(\w+)\]/, (_, name: string) => encodeURIComponent(params[name])),
          metadata: await page.generateMetadata!({ params: Promise.resolve(params) }),
        })),
      )
    }),
  )
  return pages.flat()
}

let built: Page[]
/** The built pages and the rare Words, which render on their first visit. */
let all: Page[]
beforeAll(async () => {
  built = await builtPages()
  const known = new Set(built.map((page) => page.path))
  const rare = Object.keys(ALL_WORDS).map((word) => ({ word, path: `/dictionary/${encodeURIComponent(word)}` })).filter((page) => !known.has(page.path))
  all = [...built, ...(await Promise.all(rare.map(async ({ word, path }) => ({ path, metadata: await wordMetadata({ params: Promise.resolve({ word }) }) }))))]
}, 120_000)

const metadataOf = (path: string) => all.find((page) => page.path === path)!.metadata
const canonicalOf = ({ metadata }: Page) => String(metadata.alternates?.canonical)

/** The values that more than one page has, with the pages. */
function shared(valueOf: (page: Page) => string): Array<[string, string[]]> {
  const pages = new Map<string, string[]>()
  for (const page of all) pages.set(valueOf(page), [...(pages.get(valueOf(page)) ?? []), decodeURIComponent(page.path)])
  return [...pages].filter(([, paths]) => paths.length > 1).slice(0, 20)
}

describe('Metadata of every page (issue #189)', () => {
  it('covers every page: the fixed pages, the Guides, Forms, Particles, Grammar Patterns and all Words', () => {
    expect(built.length).toBeGreaterThan(8_500)
    expect(all.length).toBeGreaterThan(34_000)
  })

  it('names the content and the site in the title', () => {
    expect(metadataOf('/grammar/uchi-ni').title).toBe('〜うちに (uchi ni): JLPT N3 grammar | Dekita')
    expect(metadataOf('/particles/wa').title).toBe('は (wa): JLPT N5 particle | Dekita')
    expect(metadataOf('/forms/te-form').title).toBe('Te-form (食べて): Japanese conjugation rules | Dekita')
    expect(metadataOf(`/dictionary/${encodeURIComponent('食べる')}`).title).toBe('食べる (たべる) conjugation: to eat | Dekita')
    expect(all.filter(({ metadata }) => !String(metadata.title).includes('Dekita')).map((page) => page.path).slice(0, 20)).toEqual([])
  })

  it('has a title and a description that no other page has, also for Words with the same spelling and reading', () => {
    expect(all.filter(({ metadata }) => !metadata.title || !metadata.description).map((page) => page.path).slice(0, 20)).toEqual([])
    expect(shared((page) => String(page.metadata.title))).toEqual([])
    expect(shared((page) => String(page.metadata.description))).toEqual([])
  })

  it('has its own address as the canonical URL, without query text', () => {
    const wrong = all.filter((page) => canonicalOf(page) !== (page.path === '/' ? ADDRESS : ADDRESS + page.path))
    expect(wrong.map((page) => [page.path, canonicalOf(page)]).slice(0, 20)).toEqual([])
  })
})

describe('Sitemap and robots file (issue #189)', () => {
  it('lists the canonical URL of each page that the build makes, once, and nothing else', () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(new Set(urls).size).toBe(urls.length)
    expect(new Set(urls)).toEqual(new Set(built.map(canonicalOf)))
  })

  it('leaves out the rare Words, which can still be indexed, and the old addresses that redirect', () => {
    const urls = new Set(sitemap().map((entry) => entry.url))
    const rare = `/dictionary/${encodeURIComponent('あどけない')}`
    expect(urls.has(ADDRESS + rare)).toBe(false)
    expect(all.filter(({ metadata }) => metadata.robots)).toEqual([])
    const old = ['/guide', '/study', '/progress', ...Object.keys(MOVED).map((word) => `/dictionary/${encodeURIComponent(word)}`)]
    expect(old.filter((path) => urls.has(ADDRESS + path))).toEqual([])
  })

  it('has a robots file that lets search engines read every page and names the sitemap', () => {
    expect(robots()).toEqual({ rules: { userAgent: '*', allow: '/' }, sitemap: `${ADDRESS}/sitemap.xml` })
  })
})

/** The structured data in the HTML of a page. */
function structuredData(page: ReactElement) {
  const html = document.createElement('div')
  html.innerHTML = renderToStaticMarkup(page)
  return [...html.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent))
}
const slug = (slug: string) => ({ params: Promise.resolve({ slug }) })

describe('Structured data (issue #189)', () => {
  it('names the site on the landing page', () => {
    expect(structuredData(<HomePage />)).toEqual([{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Dekita', url: ADDRESS }])
  })

  it('gives each page below a list page its breadcrumb: links to the pages above it, and the same trail as structured data', async () => {
    const word = await DictionaryWordPage({ params: Promise.resolve({ word: encodeURIComponent('食べる') }) })
    const pages: Array<[ReactElement, Array<[name: string, path: string]>]> = [
      [<FormsPage key="forms" />, [['Resources', '/resources'], ['Forms', '/forms']]],
      [<ParticlesPage key="particles" />, [['Resources', '/resources'], ['Particles', '/particles']]],
      [<GrammarPage key="grammar" />, [['Resources', '/resources'], ['Grammar', '/grammar']]],
      [<HowDoISayPage key="how" />, [['Resources', '/resources'], ['How do I say…?', '/how-do-i-say']]],
      [<FormPage key="form" details={formDetails('te-form')!} patterns={[]} Prose={() => null} />, [['Resources', '/resources'], ['Forms', '/forms'], ['Te-form', '/forms/te-form']]],
      [<GuidePage key="guide" slug="verb-groups" title="Verb Groups">{null}</GuidePage>, [['Resources', '/resources'], ['Forms', '/forms'], ['Verb Groups', '/forms/verb-groups']]],
      [await ParticleSlugPage(slug('wa')), [['Resources', '/resources'], ['Particles', '/particles'], ['は', '/particles/wa']]],
      [await GrammarSlugPage(slug('uchi-ni')), [['Resources', '/resources'], ['Grammar', '/grammar'], ['〜うちに', '/grammar/uchi-ni']]],
      [word, [['Dictionary', '/dictionary'], ['食べる', '/dictionary/%E9%A3%9F%E3%81%B9%E3%82%8B']]],
    ]
    for (const [page, trail] of pages) {
      const itemListElement = trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ADDRESS + path }))
      expect(structuredData(page)).toEqual([{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement }])
      const html = document.createElement('div')
      html.innerHTML = renderToStaticMarkup(page)
      const links = [...html.querySelectorAll('nav[aria-label="Breadcrumb"] a')].map((a) => [a.textContent, a.getAttribute('href')])
      expect(links).toEqual(trail.slice(0, -1))
    }
  })

  it('cannot end its script tag early, whatever the text is', () => {
    const data = { name: '</script><script>alert(1)</script><!--' }
    expect(renderToStaticMarkup(<JsonLd data={data} />).match(/<[/!]?\w*/g)).toEqual(['<script', '</script'])
    expect(structuredData(<JsonLd data={data} />)).toEqual([data])
  })
})

describe('Shared link (issue #189)', () => {
  it('shows the Dekita name, the title of the page and one share image, also for a page with no metadata of its own', () => {
    const wrong = all.filter(({ metadata: { openGraph, title, description } }) => openGraph?.siteName !== 'Dekita' || openGraph.title !== title || openGraph.description !== description)
    expect(wrong.map((page) => page.path).slice(0, 20)).toEqual([])
    const images = new Set([fallback, ...all.map((page) => page.metadata)].map((metadata) => JSON.stringify(metadata.openGraph?.images)))
    expect(images.size).toBe(1)
    const [image] = JSON.parse([...images][0])
    expect(image).toMatchObject({ url: `${ADDRESS}/share-image.png`, width: 1200, height: 630, alt: expect.stringContaining('Dekita') })
    // A PNG file has its width and height at bytes 16 and 20.
    const file = readFileSync('public/share-image.png')
    expect([file.toString('latin1', 1, 4), file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual(['PNG', 1200, 630])
  })
})
