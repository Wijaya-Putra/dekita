import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { existsSync, readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as sfx from '@/lib/sfx'
import { furigana } from '@/test/furigana'
import { SampleQuestion } from './SampleQuestion'
import type { SampleQuestion as Sample } from './sampleQuestions'

vi.mock('@/lib/sfx', () => ({ playTypingSfx: vi.fn(), playCorrectSfx: vi.fn(), playWrongSfx: vi.fn() }))

afterEach(cleanup)

const samples: Sample[] = [
  {
    questionPhrase: 'Change to the past.',
    questionHighlight: 'past',
    givenWordHtml: '食(た)べる',
    answerKanji: ['食べた'],
    answerKana: ['たべた'],
    answerReadingHtml: ['食(た)べた'],
    meaning: 'to eat',
    rule: { text: 'ichidan verb: 〜る → 〜た', exception: false, formHref: '/forms/past', pageName: 'Past', linkText: 'See this Form' },
  },
  {
    questionPhrase: 'Change to the negative.',
    questionHighlight: 'negative',
    givenWordHtml: '飲(の)む',
    answerKanji: ['飲まない'],
    answerKana: ['のまない'],
    answerReadingHtml: ['飲(の)まない'],
    meaning: 'to drink',
    rule: { text: 'godan verb: 〜む → 〜まない', exception: false, formHref: '/forms/negative', pageName: 'Negative', linkText: 'See this Form' },
  },
]

const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Your answer' })
const result = () => screen.getByRole('status')

/** Types one character at a time, as a learner does, so that romaji converts as it is typed. */
function answer(text: string) {
  for (const char of text) fireEvent.input(input(), { target: { value: input().value + char } })
  fireEvent.click(screen.getByRole('button', { name: 'Check' }))
}

describe('SampleQuestion', () => {
  it('asks the question with furigana and the meaning (issue #196)', () => {
    render(<SampleQuestion samples={samples} />)
    expect(screen.getByText('Change to the', { exact: false })).toHaveTextContent('Change to the past.')
    expect(furigana(document.body)).toEqual(['食=た'])
    expect(screen.getByText('to eat')).toBeInTheDocument()
    expect(result()).toBeEmptyDOMElement()
  })

  it.each([['romaji', 'tabeta'], ['kana', 'たべた'], ['kanji', '食べた']])('accepts an answer in %s and says "Correct", as Practice does (issue #196)', (_, text) => {
    render(<SampleQuestion samples={samples} />)
    answer(text)
    expect(result()).toHaveTextContent(/^Correct$/)
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
  })

  it('marks the wrong part of a wrong answer and shows the Accepted Answer and the rule (issue #100, #196)', () => {
    render(<SampleQuestion samples={samples} />)
    answer('tabemasu')
    expect(screen.getByText(/^Your answer:/)).toHaveTextContent('Your answer: たべます')
    expect(document.querySelector('mark')).toHaveTextContent('ます')
    expect(result()).toHaveTextContent('Accepted Answer: 食(た)べた')
    expect(screen.getByText(/ichidan verb: 〜る → 〜た/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See this Form' })).toHaveAttribute('href', '/forms/past')
  })

  it('goes to the next question with an empty text field, and starts again after the last one (issue #196)', () => {
    render(<SampleQuestion samples={samples} />)
    answer('tabeta')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('to drink')).toBeInTheDocument()
    expect(result()).toBeEmptyDOMElement()
    expect(input()).toHaveValue('')
    expect(input()).toHaveFocus()
    answer('nomanai')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('to eat')).toBeInTheDocument()
  })

  it('keeps an answer that was typed before the scripts loaded, as kana (issue #196)', () => {
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(<SampleQuestion samples={samples} />)
    container.querySelector('input')!.value = 'tabeta'
    render(<SampleQuestion samples={samples} />, { container, hydrate: true })
    expect(input()).toHaveValue('たべた')
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(result()).toHaveTextContent(/^Correct$/)
  })

  it('plays no sound, so that a first visit is silent (issue #196)', () => {
    render(<SampleQuestion samples={samples} />)
    answer('tabeta')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    answer('nomu')
    for (const play of [sfx.playTypingSfx, sfx.playCorrectSfx, sfx.playWrongSfx]) expect(play).not.toHaveBeenCalled()
  })

  it('does not take the focus when the page opens (issue #196)', () => {
    render(<SampleQuestion samples={samples} />)
    expect(document.body).toHaveFocus()
  })

  it('goes on with Enter in its own text field, and leaves Enter alone in the rest of the page (issue #196)', () => {
    render(
      <>
        <SampleQuestion samples={samples} />
        <input aria-label="Search the Dictionary" />
      </>,
    )
    answer('tabeta')
    const search = screen.getByRole('textbox', { name: 'Search the Dictionary' })
    const enter = createEvent.keyDown(search, { key: 'Enter' })
    fireEvent(search, enter)
    expect(enter.defaultPrevented).toBe(false)
    expect(result()).toHaveTextContent('Correct')
    fireEvent.keyDown(input(), { key: 'Enter' })
    expect(screen.getByText('to drink')).toBeInTheDocument()
  })
})

describe('The files that the landing page sends to the browser (issue #196)', () => {
  it('import single files of the engine, because the whole engine would add 45 KB of rules', () => {
    const seen = new Set<string>()
    const wholeEngine: string[] = []
    function visit(path: string) {
      if (seen.has(path)) return
      seen.add(path)
      const code = readFileSync(path, 'utf8')
      for (const [, name] of code.matchAll(/^import (?!type )[^']*'([^']+)'/gm)) {
        if (name === '@/engine') wholeEngine.push(path)
        const file = name.startsWith('@/features/') || name.startsWith('@/components/') ? name.replace('@/', 'src/') + '.tsx' : null
        if (file) visit(existsSync(file) ? file : file.replace(/x$/, ''))
      }
    }
    visit('src/features/landing/SampleQuestion.tsx')
    expect(seen).toContain('src/features/practice/TypedAnswer.tsx')
    expect(wholeEngine).toEqual([])
  })
})
