import { existsSync } from 'node:fs'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import RootLayout, { metadata, viewport } from './layout'
import manifest from './manifest'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))
// The framework replaces the font call at build time.
vi.mock('next/font/google', () => ({ Noto_Sans_JP: () => ({ variable: 'font' }) }))

describe('Root document (issue #188)', () => {
  it('sends the logo, the tabs and the folded credits in the HTML, and never the old name', () => {
    document.documentElement.innerHTML = renderToStaticMarkup(<RootLayout>content</RootLayout>)
    expect(document.querySelector('a[aria-label="Dekita, home"]')).toHaveAttribute('href', '/')
    expect([...document.querySelectorAll('nav a')].map((a) => a.textContent)).toEqual(['Practice', 'Resources', 'Dictionary'])
    expect(document.querySelector('details:not([open])')).toHaveTextContent('Tatoeba')
    expect(document.body.textContent).not.toMatch(/jp-verb-quiz/i)
  })

  it('is named Dekita and declares light mode only', () => {
    expect(metadata.title).toBe('Dekita')
    expect(viewport.colorScheme).toBe('only light')
  })

  it('has a web manifest with the Dekita name and icons that exist', () => {
    const { name, short_name, start_url, icons } = manifest()
    expect([name, short_name, start_url]).toEqual(['Dekita', 'Dekita', '/'])
    expect(icons!.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']))
    for (const icon of icons!) expect(existsSync(path.resolve('public', `.${icon.src}`)), icon.src).toBe(true)
  })
})
