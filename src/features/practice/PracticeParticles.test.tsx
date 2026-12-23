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
    expect(screen.getByText('Fill in the missing particle')).toBeInTheDocument()
    expect(screen.getByTestId('particle-sentence').textContent).toContain('＿')
  })

  it('shows the sentence with a blank, its reading and its translation', () => {
    openQuiz([spec('wa', WA)])
    expect(screen.getByTestId('particle-sentence')).toHaveTextContent('僕＿左利きです。')
    expect(screen.getByTestId('particle-reading')).toHaveTextContent('ぼく＿ひだりききです。')
    expect(screen.getByText("I'm left-handed.")).toBeInTheDocument()
  })

  it('counts "wa" as は', () => {
    openQuiz([spec('wa', WA)])
    type('wa')
    expect(screen.getByRole('alert')).toHaveTextContent('Correct')
    expect(screen.getByTestId('particle-sentence')).toHaveTextContent('僕は左利きです。')
  })

  it('accepts the Particle typed as romaji', () => {
    openQuiz([spec('de', DE)])
    type('de')
    expect(screen.getByRole('alert')).toHaveTextContent('Correct')
  })

  it('marks a wrong answer and shows the Accepted Answer', () => {
    openQuiz([spec('de', DE), spec('wa', WA)])
    type('ni')
    const bar = screen.getByRole('alert')
    expect(bar).not.toHaveTextContent('Correct')
    expect(bar).toHaveTextContent('Accepted Answer: で')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByTestId('particle-sentence')).toHaveTextContent('僕＿左利きです。')
  })

  it('goes on to the next question with Enter after the answer', () => {
    openQuiz([spec('wa', WA), spec('de', DE)])
    type('wa')
    expect(screen.queryByRole('button', { name: 'Check' })).not.toBeInTheDocument()
    fireEvent.submit(screen.getByRole('textbox', { name: 'Your answer' }))
    expect(screen.getByTestId('particle-sentence')).toHaveTextContent('家＿寝る。')
  })

  it('asks for Japanese when the answer is not kana', () => {
    openQuiz([spec('wa', WA)])
    type('x')
    expect(screen.getByRole('alert')).toHaveTextContent('Type the particle in Japanese.')
    expect(screen.getByRole('button', { name: 'Check' })).toBeInTheDocument()
  })
})

describe('the Particles mode in Choice style (issue #122)', () => {
  const choiceButtons = () => within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button')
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
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Correct')

    cleanup()
    openQuiz([spec('wa', WA)], 'choice')
    const distractor = choiceButtons().map((b) => b.textContent!.slice(1)).find((t) => t !== 'は')!
    pick(distractor)
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Accepted Answer: は')
  })

  it("explains the answer with the use of the Particle and links to the Particle's page", () => {
    openQuiz([spec('wa', WA)], 'choice')
    pick('は')
    const explanation = screen.getByRole('complementary', { name: 'Explanation' })
    expect(explanation).toHaveTextContent('The topic of the sentence')
    expect(within(explanation).getByRole('link')).toHaveAttribute('href', '/particles/wa')
  })

  it('explains a Typed answer too, also when the sentence has no use', () => {
    openQuiz([spec('de', DE)])
    type('de')
    expect(within(screen.getByRole('complementary', { name: 'Explanation' })).getByRole('link')).toHaveAttribute('href', '/particles/de')
  })
})
