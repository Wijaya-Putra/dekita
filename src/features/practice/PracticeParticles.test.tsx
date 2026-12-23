import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS, startSession, type ParticleSentence, type QuestionSpec } from '@/engine'
import { PracticeScreen } from './PracticeApp'
import { useQuizEngine } from './useQuizEngine'

/** The Practice page without the Next.js router. */
function Practice() {
  return <PracticeScreen {...useQuizEngine('')} />
}

const sentence = (particle: string, s: ParticleSentence) => ({ ...s, particle })
const WA = sentence('は', { id: 1, ja: '僕は左利きです。', en: "I'm left-handed.", kana: 'ぼくはひだりききです。', blank: [1, 2], kanaBlank: [2, 3], use: 'The topic of the sentence' })
const DE = sentence('で', { id: 2, ja: '家で寝る。', en: 'I sleep at home.', kana: 'いえでねる。', blank: [1, 2], kanaBlank: [2, 3] })
const spec = (slug: string, particle: QuestionSpec['particle']): QuestionSpec => ({
  id: `${slug}::${particle!.id}`,
  entry: slug,
  transformation: { from: 'particle', to: 'particle', phrase: 'particle', type: 'particle', from_tags: [], to_tags: [], tags: [] },
  particle,
})

/** Opens the Practice page on a saved Particles quiz with these questions. */
function openQuiz(specs: QuestionSpec[], answerStyle: 'typed' | 'choice' = 'typed') {
  localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, answerStyle, flags: { ...DEFAULT_OPTIONS.flags, particle_quiz: true } }))
  localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession(specs)))
  render(<Practice />)
}

/** Types romaji as a keyboard does, one letter at a time, so the romaji input turns it into kana. */
function type(text: string) {
  const input = screen.getByRole('textbox', { name: 'Your answer' }) as HTMLInputElement
  for (const letter of text) {
    input.value += letter
    input.setSelectionRange(input.value.length, input.value.length)
    fireEvent.input(input)
  }
  fireEvent.click(screen.getByRole('button', { name: 'Check' }))
}

const result = () => screen.getAllByRole('status').at(-1)!
const sentenceText = () => screen.getByTestId('particle-sentence')
/** The furigana and the text under it, such as 僕=ぼく. */
const furigana = (element: Element) => [...element.querySelectorAll('ruby')].map((r) => `${r.firstChild!.textContent}=${r.querySelector('rt')!.textContent}`)

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('the Particles mode in Typed style (issue #121)', () => {
  it('offers the Particles mode with its options and starts a quiz of Particle Questions', async () => {
    render(<Practice />)
    fireEvent.click(screen.getByRole('button', { name: 'Particles' }))
    // The Particle sentences load lazily; under the full parallel suite that passes the default 1 s.
    const n5 = await screen.findByRole('group', { name: 'N5' }, { timeout: 10_000 })
    const checked = within(n5)
      .getAllByRole('checkbox', { checked: true })
      .map((box) => box.textContent)
    expect(checked).toEqual(['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'から', 'まで'])
    expect(screen.queryByLabelText('Question Focus')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Forms' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Fill in the missing Particle' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 }).querySelector('strong')).toHaveTextContent(/^Particle$/)
    expect(within(sentenceText()).getByRole('img', { name: 'blank' })).toBeInTheDocument()
  })

  it('shows the sentence with a blank, furigana and its translation; after the answer the blank holds the Particle (issue #194)', () => {
    openQuiz([spec('wa', WA)])
    expect(sentenceText()).toHaveAttribute('lang', 'ja')
    expect(within(sentenceText()).getByRole('img', { name: 'blank' })).toHaveTextContent(/^$/)
    expect(furigana(sentenceText())).toEqual(['僕=ぼく', '左利=ひだりき'])
    expect(screen.getByText("I'm left-handed.")).toBeInTheDocument()

    type('wo')
    expect(within(sentenceText()).queryByRole('img')).not.toBeInTheDocument()
    expect(sentenceText()).toHaveTextContent('僕(ぼく)は左利(ひだりき)きです。')
  })

  it('counts "wa" as は', () => {
    openQuiz([spec('wa', WA)])
    type('wa')
    expect(result()).toHaveTextContent(/^Correct$/)
  })

  it('accepts the Particle typed as romaji', () => {
    openQuiz([spec('de', DE)])
    type('de')
    expect(result()).toHaveTextContent(/^Correct$/)
  })

  it('marks a wrong answer and shows the Accepted Answer', () => {
    openQuiz([spec('de', DE), spec('wa', WA)])
    type('ni')
    // The whole Particle is wrong, so no part of it is marked (issue #194).
    expect(screen.getByText(/^Your answer:/)).toHaveTextContent('Your answer: に')
    expect(screen.getByRole('main').querySelector('mark')).toBeNull()
    expect(result()).toHaveTextContent('Accepted Answer: で')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(result()).toBeEmptyDOMElement()
    expect(sentenceText()).toHaveTextContent('左利(ひだりき)きです。')
  })

  it('goes on to the next question with Enter after the answer', () => {
    openQuiz([spec('wa', WA), spec('de', DE)])
    const field = screen.getByRole('textbox', { name: 'Your answer' })
    type('wa')
    expect(screen.queryByRole('button', { name: 'Check' })).not.toBeInTheDocument()
    // The text field keeps the focus, so that a phone keeps its keyboard open.
    expect(field).toHaveFocus()
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(sentenceText()).toHaveTextContent('寝(ね)る。')
    expect(field).toHaveFocus()
    expect(field).toHaveValue('')
  })

  it('asks for Japanese when the answer is not kana', () => {
    openQuiz([spec('wa', WA)])
    type('x')
    expect(screen.getByRole('alert')).toHaveTextContent('Type the Particle in Japanese.')
    expect(screen.getByRole('button', { name: 'Check' })).toBeInTheDocument()
  })
})

describe('the Particles mode in Choice style (issue #122)', () => {
  const choiceButtons = () => within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button')
  const why = () => screen.getByRole('region', { name: 'Why' })
  const pick = (text: string) => fireEvent.click(choiceButtons().find((b) => b.textContent!.includes(text))!)

  it('shows 4 different choices with the Particle among them, and no text field', () => {
    openQuiz([spec('wa', WA)], 'choice')
    const texts = choiceButtons().map((b) => b.textContent!.slice(1))
    expect(new Set(texts).size).toBe(4)
    expect(texts).toContain('は')
    expect(screen.queryByRole('textbox', { name: 'Your answer' })).not.toBeInTheDocument()
  })

  it('marks a pick of the Particle as correct, and a pick of a Distractor as wrong', () => {
    openQuiz([spec('wa', WA)], 'choice')
    pick('は')
    expect(result()).toHaveTextContent(/^Correct$/)

    // Another tab: in this one, the score of the finished quiz comes back.
    cleanup()
    sessionStorage.clear()
    openQuiz([spec('wa', WA)], 'choice')
    const distractor = choiceButtons().map((b) => b.textContent!.slice(1)).find((t) => t !== 'は')!
    pick(distractor)
    expect(result()).toHaveTextContent('Accepted Answer: は')
  })

  it('works with the keyboard: a number key answers, Next has the focus, and then the next question (issue #194)', () => {
    openQuiz([spec('wa', WA), spec('de', DE)], 'choice')
    const ask = screen.getByRole('heading', { level: 1 })
    expect(ask).toHaveFocus()
    // A screen reader reads the sentence with the question.
    expect(ask).toHaveAccessibleDescription(/左利.*left-handed/)
    fireEvent.keyDown(ask, { key: '1' })
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
    fireEvent.click(document.activeElement!)
    expect(sentenceText()).toHaveTextContent('寝(ね)る。')
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it("explains the answer with the use of the Particle and links to the Particle's page", () => {
    openQuiz([spec('wa', WA)], 'choice')
    pick('は')
    expect(why()).toHaveTextContent('は: The topic of the sentence.')
    expect(within(why()).getByRole('link')).toHaveAttribute('href', '/particles/wa')
  })

  it('explains a Typed answer too, also when the sentence has no use', () => {
    openQuiz([spec('de', DE)])
    type('de')
    expect(within(why()).getByRole('link')).toHaveAttribute('href', '/particles/de')
  })
})

describe('automatic next in the Particles mode (issue #194)', () => {
  it('goes on after a right answer and tells a screen reader the result', () => {
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, answerStyle: 'typed', flags: { ...DEFAULT_OPTIONS.flags, particle_quiz: true, go_to_next_question: true } }))
    localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession([spec('wa', WA), spec('de', DE)])))
    render(<Practice />)
    type('wa')
    expect(sentenceText()).toHaveTextContent('寝(ね)る。')
    expect(screen.getByRole('status', { name: 'Last answer' })).toHaveTextContent('Correct. 1 of 2 done.')
  })
})
