import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ALL_WORDS } from '@/features/dictionary/data'
import { GRAMMAR_PATTERNS } from '@/features/grammar/grammarData'
import { ALL_FORMS } from '@/features/guide/guideData'
import { PARTICLES } from '@/features/particles/particleData'
import { furigana } from '@/test/furigana'
import { LandingPage } from './LandingPage'

afterEach(cleanup)

const region = (name: string) => within(screen.getByRole('region', { name }))

describe('LandingPage (issue #99)', () => {
  it('has one h1, the two hero buttons and the sample question', () => {
    render(<LandingPage />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const start = screen.getAllByRole('link', { name: 'Start practising' })
    expect(start.map((a) => a.getAttribute('href'))).toEqual(['/practice', '/practice'])
    expect(screen.getByRole('link', { name: 'Browse resources' })).toHaveAttribute('href', '/resources')
    const sample = within(screen.getByRole('group', { name: 'Try one' }))
    expect(sample.getByRole('textbox', { name: 'Your answer' })).toBeInTheDocument()
  })

  it('links each of the five modes to Practice in that mode, with its description and a real example (issues #196, #220)', () => {
    render(<LandingPage />)
    const cards = region('Five ways to practise').getAllByRole('link')
    expect(cards.map((card) => card.getAttribute('href'))).toEqual(['/practice?mode=conjugation', '/practice?mode=meaning', '/practice?mode=particles', '/practice?mode=jlpt', '/practice?mode=say-it'])
    const texts: Array<[name: string, description: string, example: string]> = [
      ['Conjugation', 'Change a Word into the Form that the question asks for.', '食べる→食べた'],
      ['Meaning Quiz', 'See a Form such as 食べなかった. Pick its meaning.', '食べなかった→did not eat'],
      ['Particles', 'Fill in the missing Particle in a real sentence.', '晴れると思うよ。'],
      ['JLPT Drill', 'Original questions in the style of the JLPT, from N5 to N1.', 'わかくない→若くない'],
      ['Say It', 'See an English sentence. Build it in Japanese.', 'May I take a rest?→休(やす)んでもいいですか。'],
    ]
    for (const [i, [name, description, example]] of texts.entries()) {
      expect(cards[i]).toHaveAccessibleName(name)
      expect(cards[i]).toHaveAccessibleDescription(description)
      const shown = cards[i].cloneNode(true) as Element
      shown.querySelectorAll('.sr-only').forEach((spoken) => spoken.remove())
      expect(shown).toHaveTextContent(example)
    }
  })

  it('shows the answer screen of Practice after a wrong answer, as a picture with nothing to press (issue #196)', () => {
    render(<LandingPage />)
    const picture = screen.getByRole('figure', { name: 'Example: the screen after a wrong answer' })
    expect(picture).toHaveTextContent('Change to the negative.')
    expect(picture).toHaveTextContent('Your answer: 飲みない')
    expect(picture.querySelector('mark')).toHaveTextContent('み')
    expect(picture).toHaveTextContent('Accepted Answer: 飲(の)まない')
    expect(within(picture).getByRole('heading', { level: 3, name: 'Why' })).toBeInTheDocument()
    expect(within(picture).getAllByRole('listitem').map((step) => step.textContent)).toEqual(['飲(の)むDictionary form, godan verb', '→飲(の)まないPlain negative'])
    expect(picture).toHaveTextContent('godan verb: 〜む → 〜まない')
    expect(furigana(picture)).toContain('飲=の')
    // A picture says nothing by itself and takes no tab stop.
    expect(within(picture).queryByRole('status')).not.toBeInTheDocument()
    expect(picture.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0)
  })

  it('sends the search to the Dictionary in its URL, also before the scripts load (issue #196)', () => {
    render(<LandingPage />)
    const form = screen.getByRole<HTMLFormElement>('search')
    const box = within(form).getByRole<HTMLInputElement>('searchbox', { name: 'Search the Dictionary' })
    expect(within(form).getByRole('button', { name: 'Search' })).toHaveAttribute('type', 'submit')
    expect(form.method).toBe('get')
    expect(form).toHaveAttribute('action', '/dictionary')
    box.value = '行く'
    expect([...new FormData(form)]).toEqual([['q', '行く']])
  })

  it('links Forms, Particles and Grammar with their real counts, and says how many Words there are (issue #196)', () => {
    render(<LandingPage />)
    const look = region('Stuck on a rule? Look it up.')
    const cards = look.getAllByRole('link')
    expect(cards.map((card) => [card.getAttribute('href'), within(card).getByRole('heading', { level: 3 }).textContent])).toEqual([
      ['/forms', `Forms ${ALL_FORMS.length}`],
      ['/particles', `Particles ${PARTICLES.length}`],
      ['/grammar', `Grammar ${GRAMMAR_PATTERNS.length}, N5–N1`],
    ])
    expect(look.getByText(`${Object.keys(ALL_WORDS).length.toLocaleString('en')} Words in the Dictionary, each with every Form.`)).toBeInTheDocument()
    expect(within(cards[1]).getByText('は')).toHaveAttribute('lang', 'ja')
    expect(within(cards[2]).getByText('〜てもいい')).toBeInTheDocument()
  })
})
