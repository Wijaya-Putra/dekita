import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PracticeRoute from '../../../app/practice/page'
import { DEFAULT_OPTIONS, startSession, type QuestionSpec } from '@/engine'

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }))

const open = (search = '') => {
  window.history.replaceState(null, '', `/practice${search}`)
  return render(<PracticeRoute />)
}
const mode = (name: string) => screen.getByRole('button', { name })
/** The quiz code loads after the page. */
const setupLoaded = () => screen.findByRole('region', { name: 'Your session' }, { timeout: 60_000 })

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('/practice (issue #190)', () => {
  it('has its heading, the 5 modes and their descriptions in the HTML before scripts run, and no Words', () => {
    const page = document.createElement('div')
    page.innerHTML = renderToString(<PracticeRoute />)
    expect(page.querySelector('h1')).toHaveTextContent('Practice')
    expect([...page.querySelectorAll('button')].map((b) => b.textContent)).toEqual([
      'ConjugationChange a Word into the Form that the question asks for.',
      'Meaning QuizSee a Form such as 食べなかった. Pick its meaning.',
      'ParticlesFill in the missing Particle in a real sentence.',
      'JLPT DrillOriginal questions in the style of the JLPT, from N5 to N1.',
      'Say ItSee an English sentence. Build it in Japanese.',
    ])
    expect(page.innerHTML.length).toBeLessThan(6000)
  })

  it('shows the modes at once and then the options, in the mode of the link', async () => {
    open('?mode=particles')
    expect(screen.queryByRole('region', { name: 'Your session' })).not.toBeInTheDocument()
    expect(mode('Particles')).toHaveAttribute('aria-pressed', 'true')
    await setupLoaded()
    expect(mode('Particles')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('opens the saved mode, and an old link with a removed mode opens the setup', async () => {
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, jlpt_drill: true } }))
    open('?mode=scenes')
    expect(mode('JLPT Drill')).toHaveAttribute('aria-pressed', 'true')
    await setupLoaded()
    expect(mode('JLPT Drill')).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens an unfinished saved quiz', async () => {
    const particle = { id: 2, ja: '家で寝る。', en: 'I sleep at home.', kana: 'いえでねる。', blank: [1, 2], kanaBlank: [2, 3], particle: 'で' }
    const placeholder = { from: 'particle', to: 'particle', phrase: 'particle', type: 'particle', from_tags: [], to_tags: [], tags: [] }
    localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession([{ id: 'de::2', entry: 'de', transformation: placeholder, particle } as unknown as QuestionSpec])))
    open()
    expect(await screen.findByTestId('particle-sentence', undefined, { timeout: 60_000 })).toHaveTextContent('家')
  })
})

describe('a mode picked while the quiz code loads (issue #190)', () => {
  it('is the mode of the setup, and keeps the focus', async () => {
    // A fresh copy of the page, so that the quiz code is not loaded yet.
    vi.resetModules()
    const { default: FreshRoute } = await import('../../../app/practice/page')
    window.history.replaceState(null, '', '/practice?mode=particles')
    render(<FreshRoute />)
    expect(screen.queryByRole('region', { name: 'Your session' })).not.toBeInTheDocument()
    mode('Meaning Quiz').focus()
    fireEvent.click(mode('Meaning Quiz'))
    expect(mode('Meaning Quiz')).toHaveAttribute('aria-pressed', 'true')
    await setupLoaded()
    await waitFor(() => expect(mode('Meaning Quiz')).toHaveAttribute('aria-pressed', 'true'))
    expect(mode('Meaning Quiz')).toHaveFocus()
  })
})
