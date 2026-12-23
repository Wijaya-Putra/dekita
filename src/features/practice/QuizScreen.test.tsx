import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import type { QuestionData } from '@/engine'
import { QuizScreen } from './QuizScreen'

type Engine = ReturnType<typeof useQuizEngine>

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

/** A browser with a Japanese voice of the Web Speech API. */
function stubJapaneseVoice() {
  const voice = { lang: 'ja-JP', name: 'Kyoko' }
  const synth = Object.assign(new EventTarget(), { getVoices: () => [voice], speak: vi.fn(), cancel: vi.fn() })
  vi.stubGlobal('speechSynthesis', synth)
  vi.stubGlobal('SpeechSynthesisUtterance', class { voice = null; lang = ''; text: string; constructor(text: string) { this.text = text } })
  return synth
}

function makeQuestionData(overrides: Partial<QuestionData> = {}): QuestionData {
  return {
    spec: { id: 'なる::dictionary::negative', entry: 'なる', transformation: { from: 'dictionary', to: 'negative', phrase: 'negative', type: 'negative', from_tags: [], to_tags: ['negative'], tags: [] } },
    questionPhrase: 'make the following negative',
    questionHighlight: 'negative',
    givenWordHtml: '成(な)る',
    answerKanji: ['成らない'],
    answerKana: ['ならない'],
    answerPlain: ['成らない'],
    answerReadingHtml: ['成(な)らない'],
    isKatakana: false,
    isTrick: false,
    levelLabels: ['N5 (est.)'],
    givenReading: null,
    choices: null,
    sentence: null,
    explanation: {
      dictionaryHtml: '成(な)る',
      meaning: 'to become',
      sentenceJp: '',
      sentenceEn: '',
      notes: '',
      groupLabel: 'godan verb',
      group: 'godan',
      givenTags: [],
      answerTags: ['negative'],
      transformPhrase: 'negative',
      conversionHint: 'From the plain dictionary form, drop 「る」 and add 「らない」.',
      rule: { text: 'godan verb: 〜る → 〜らない', exception: false, formHref: '/forms/negative', linkText: 'See this Form' },
      reading: 'なる',
    },
    ...overrides,
  }
}

function makeEngine(overrides: Partial<Engine> = {}): Engine {
  return {
    session: { queue: [], masteredCount: 3, totalQuestions: 10, log: [] },
    questionData: makeQuestionData(),
    feedback: null,
    showHint: false,
    submitAnswer: vi.fn(),
    proceed: vi.fn(),
    endSession: vi.fn(),
    toggleHint: vi.fn(),
    ...overrides,
  } as unknown as Engine
}

describe('QuizScreen — before answering', () => {
  it('shows the word meaning up front, before the player answers, with no "meaning:" label', () => {
    render(<QuizScreen {...makeEngine()} />)
    expect(screen.getByText('to become')).toBeInTheDocument()
    expect(screen.queryByText(/meaning:/i)).not.toBeInTheDocument()
  })

  it('bolds only the transformation-specific part of the question phrase', () => {
    const { container } = render(<QuizScreen {...makeEngine()} />)
    const strong = container.querySelector('strong')
    expect(strong).not.toBeNull()
    expect(strong).toHaveTextContent('negative')
    // the surrounding words stay outside the <strong>, i.e. aren't bolded too
    expect(strong?.parentElement).toHaveTextContent('make the following negative')
  })

  it('falls back to the plain phrase with no bolding when the highlight cannot be found in it', () => {
    const questionData = makeQuestionData({ questionPhrase: 'some unusual phrase', questionHighlight: 'not present anywhere' })
    const { container } = render(<QuizScreen {...makeEngine({ questionData })} />)
    expect(container.querySelector('strong')).toBeNull()
    expect(screen.getByText('some unusual phrase')).toBeInTheDocument()
  })

  it('also renders unbolded when there is no highlight at all (empty string)', () => {
    const questionData = makeQuestionData({ questionPhrase: 'some unmapped phrase', questionHighlight: '' })
    const { container } = render(<QuizScreen {...makeEngine({ questionData })} />)
    expect(container.querySelector('strong')).toBeNull()
    expect(screen.getByText('some unmapped phrase')).toBeInTheDocument()
  })

  it('romaji-assist types katakana for a loanword verb, and hiragana otherwise', () => {
    const { rerender } = render(<QuizScreen {...makeEngine({ questionData: makeQuestionData({ isKatakana: false }) })} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'ka' } })
    expect(screen.getByRole('textbox', { name: 'Your answer' })).toHaveValue('か')

    rerender(<QuizScreen {...makeEngine({ questionData: makeQuestionData({ isKatakana: true }) })} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'ka' } })
    expect(screen.getByRole('textbox', { name: 'Your answer' })).toHaveValue('カ')
  })

  it('shows a Hint button, and no comparison or explanation yet', () => {
    render(<QuizScreen {...makeEngine()} />)
    expect(screen.getByRole('button', { name: 'Hint' })).toBeInTheDocument()
    expect(screen.queryByText('Your answer:')).not.toBeInTheDocument()
    expect(screen.queryByText('Root Word')).not.toBeInTheDocument()
  })

  it('reveals a hint card on click that explains the group + conversion pattern but never the answer, meaning, or root word', () => {
    render(<QuizScreen {...makeEngine({ showHint: true })} />)
    expect(screen.getByText('godan verb')).toBeInTheDocument()
    expect(screen.getByText('From the plain dictionary form, drop 「る」 and add 「らない」.')).toBeInTheDocument()

    // never the conjugated answer itself
    expect(screen.queryByText('成(な)らない')).not.toBeInTheDocument()
    expect(screen.queryByText('成らない')).not.toBeInTheDocument()
    // meaning is already shown in the question banner (still true with the hint open) -
    // the hint card itself just shouldn't repeat it a second time
    expect(screen.getAllByText('to become')).toHaveLength(1)
    // the root/dictionary word display isn't part of the hint either - only the given word (banner) and this stay
    expect(screen.getAllByText('成(な)る')).toHaveLength(1)
  })

  it('does not submit an empty answer', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(engine.submitAnswer).not.toHaveBeenCalled()
  })

  it('does not submit text that never resolved to Japanese characters (romaji-assist failed to convert it)', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    // "z" alone isn't a romaji token the converter recognizes, so it stays as plain "z" -
    // handleSubmit's JAPANESE_TEXT_PATTERN check should block submission.
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'z' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(engine.submitAnswer).not.toHaveBeenCalled()
  })

  it('shows a message when the answer is not Japanese text, and hides it again on the next keystroke', () => {
    render(<QuizScreen {...makeEngine()} />)
    const input = screen.getByRole('textbox', { name: 'Your answer' })
    fireEvent.input(input, { target: { value: 'z' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/japanese/i)

    fireEvent.input(input, { target: { value: 'な' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('turns a final romaji "n" into ん on submit (romaji-assist only converts n once the next letter arrives)', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'なりませn' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(engine.submitAnswer).toHaveBeenCalledWith('なりません')
  })

  it('turns a final romaji "n" into ン for a katakana word', () => {
    const engine = makeEngine({ questionData: makeQuestionData({ isKatakana: true }) })
    render(<QuizScreen {...engine} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'サボリマセn' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(engine.submitAnswer).toHaveBeenCalledWith('サボリマセン')
  })

  it('submits valid Japanese text, trimmed of surrounding whitespace', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: ' 成らない ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(engine.submitAnswer).toHaveBeenCalledWith('成らない')
  })

  it('calls toggleHint when the Hint button is clicked', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    fireEvent.click(screen.getByRole('button', { name: 'Hint' }))
    expect(engine.toggleHint).toHaveBeenCalledTimes(1)
  })
})

describe('QuizScreen — after answering', () => {
  it('on a correct answer, keeps the question and shows a green Correct bar (issue #100)', () => {
    const engine = makeEngine({ feedback: { correct: true, response: '成らない' } })
    const { container } = render(<QuizScreen {...engine} />)

    // question stays visible (the bolded highlight splits it across elements, so check the full text)
    expect(container.textContent).toContain('make the following negative')
    expect(screen.getByText('Your answer:')).toBeInTheDocument()
    expect(screen.getByText('成らない')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Correct')
    expect(screen.queryByText(/Accepted Answer/)).not.toBeInTheDocument()
  })

  it('on an incorrect answer, shows a red bar with the Accepted Answer (issue #100)', () => {
    const engine = makeEngine({ feedback: { correct: false, response: 'ならなかった' } })
    render(<QuizScreen {...engine} />)

    expect(screen.getByText('Your answer:')).toBeInTheDocument()
    expect(screen.getByText('ならなかった')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Accepted Answer: 成(な)らない')
  })

  it('shows the explanation by default, for both correct and incorrect answers, with no separate Explain step', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)
    expect(screen.getByText('Root Word')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Explain' })).not.toBeInTheDocument()

    cleanup()

    render(<QuizScreen {...makeEngine({ feedback: { correct: false, response: 'wrong' } })} />)
    expect(screen.getByText('Root Word')).toBeInTheDocument()
  })

  it('does not repeat the meaning inside the explanation - it only appears once, in the question banner', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)
    expect(screen.getByText('Root Word')).toBeInTheDocument() // explanation is showing
    expect(screen.getAllByText('to become')).toHaveLength(1)
    expect(screen.queryByText(/meaning:/i)).not.toBeInTheDocument()
  })

  it('shows the example sentence in the explanation when the word has one', () => {
    const questionData = makeQuestionData({
      explanation: { ...makeQuestionData().explanation, sentenceJp: '彼はよく成る。', sentenceEn: 'He often becomes (it).' },
    })
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' }, questionData })} />)
    expect(screen.getByText('彼はよく成る。')).toBeInTheDocument()
    expect(screen.getByText('He often becomes (it).')).toBeInTheDocument()
  })

  it('shows no example sentence when the word has none (the default fixture)', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)
    expect(screen.queryByText('He often becomes (it).')).not.toBeInTheDocument()
  })

  it('shows a note about the word when the word data includes one', () => {
    const questionData = makeQuestionData({ explanation: { ...makeQuestionData().explanation, notes: '成る is a godan verb.' } })
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' }, questionData })} />)
    expect(screen.getByText('成る is a godan verb.')).toBeInTheDocument()
  })

  it('after a wrong answer, shows the rule that makes the Accepted Answer and links to the Form page', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: false, response: '成るない' } })} />)
    expect(screen.getByText('godan verb: 〜る → 〜らない')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See this Form' })).toHaveAttribute('href', '/forms/negative')
    expect(screen.queryByText(/exception/i)).not.toBeInTheDocument()
  })

  it('says that the rule is an exception for a Verb Group outside the regular rules', () => {
    const questionData = makeQuestionData({
      explanation: { ...makeQuestionData().explanation, rule: { text: 'godan verb: 行く → 行って', exception: true, formHref: '/forms/te-form', linkText: 'See this Form' } },
    })
    render(<QuizScreen {...makeEngine({ feedback: { correct: false, response: '行いて' }, questionData })} />)
    expect(screen.getByText(/exception/i)).toBeInTheDocument()
  })

  it('notes that a trick question was already in the correct form', () => {
    const questionData = makeQuestionData({ isTrick: true })
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' }, questionData })} />)
    expect(screen.getByText(/This was a trick question/)).toBeInTheDocument()
  })

  it('shows multiple accepted answers as separate chips, not one run-on "X or Y" line', () => {
    const engine = makeEngine({
      feedback: { correct: false, response: 'なる' },
      questionData: makeQuestionData({ answerReadingHtml: ['成(な)らない', 'なりません'] }),
    })
    const { container } = render(<QuizScreen {...engine} />)

    expect(screen.getAllByText('成(な)らない').length).toBeGreaterThan(0)
    expect(screen.getAllByText('なりません').length).toBeGreaterThan(0)
    expect(screen.queryByText('成(な)らない or なりません')).not.toBeInTheDocument()
    // after a wrong answer: one chip per answer beside the mark and again in the explanation
    expect(container.querySelectorAll('[data-slot="badge"]').length).toBeGreaterThanOrEqual(4)
  })

  it('hides the pronunciation button when the browser has no Japanese voice', () => {
    vi.stubGlobal('speechSynthesis', Object.assign(new EventTarget(), { getVoices: () => [{ lang: 'en-US' }] }))
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)
    expect(screen.queryByRole('button', { name: 'Play pronunciation' })).not.toBeInTheDocument()
  })

  it('speaks the reading of the Word with the Japanese voice', () => {
    const synth = stubJapaneseVoice()
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)

    fireEvent.click(screen.getByRole('button', { name: 'Play pronunciation' }))
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ text: 'なる', lang: 'ja-JP' }))
  })

  it('keeps the answer input focused during feedback, so that the phone keyboard stays open and Enter goes on', () => {
    const engine = makeEngine({ feedback: { correct: true, response: '成らない' } })
    render(<QuizScreen {...engine} />)
    const input = screen.getByRole('textbox', { name: 'Your answer' })
    expect(input).toHaveFocus()

    fireEvent.submit(input)
    expect(engine.proceed).toHaveBeenCalledTimes(1)
  })

  it('hides the Hint button/card once feedback is showing', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' }, showHint: true })} />)
    expect(screen.queryByRole('button', { name: 'Hint' })).not.toBeInTheDocument()
  })

  it('pressing Tab does not advance, so keyboard users can reach the audio and End-session buttons', () => {
    const engine = makeEngine({ feedback: { correct: true, response: '成らない' } })
    render(<QuizScreen {...engine} />)

    fireEvent.keyDown(window, { key: 'Tab' })
    expect(engine.proceed).not.toHaveBeenCalled()
  })

  it('pressing Enter also advances to the next question, without requiring a mouse click', () => {
    const engine = makeEngine({ feedback: { correct: false, response: 'wrong' } })
    render(<QuizScreen {...engine} />)

    fireEvent.keyDown(window, { key: 'Enter' })
    expect(engine.proceed).toHaveBeenCalledTimes(1)
  })

  it('ignores an unrelated key while feedback is showing (only Tab/Enter advance)', () => {
    const engine = makeEngine({ feedback: { correct: true, response: '成らない' } })
    render(<QuizScreen {...engine} />)

    fireEvent.keyDown(window, { key: 'a' })
    expect(engine.proceed).not.toHaveBeenCalled()
  })

  it('does not intercept Tab or Enter before an answer has been submitted (Enter still submits the form natively)', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)

    fireEvent.keyDown(window, { key: 'Tab' })
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(engine.proceed).not.toHaveBeenCalled()
  })

  it('leaves Enter on a focused button to that button (e.g. Play pronunciation), instead of advancing', () => {
    // The browser turns Enter on a focused button into a native click, so the handler
    // must not also advance - otherwise "Next" would skip two questions,
    // and the audio button could never be used from the keyboard.
    stubJapaneseVoice()
    const engine = makeEngine({ feedback: { correct: true, response: '成らない' } })
    render(<QuizScreen {...engine} />)

    fireEvent.keyDown(screen.getByRole('button', { name: 'Play pronunciation' }), { key: 'Enter' })
    fireEvent.keyDown(screen.getByRole('button', { name: 'Next' }), { key: 'Enter' })
    expect(engine.proceed).not.toHaveBeenCalled()
  })
})

describe('QuizScreen — accessibility', () => {
  it('gives the answer input an accessible name beyond just its placeholder', () => {
    render(<QuizScreen {...makeEngine()} />)
    expect(screen.getByRole('textbox', { name: 'Your answer' })).toBeInTheDocument()
  })
})

const CHOICES = [
  { form: 'negative', text: '食べない', html: '食(た)べない', accepted: false },
  { form: 'past negative', text: '食べなかった', html: '食(た)べなかった', accepted: true },
  { form: 'polite past negative', text: '食べませんでした', html: '食(た)べませんでした', accepted: false },
  { form: 'past', text: '食べた', html: '食(た)べた', accepted: false },
]
const choiceQuestion = () => makeQuestionData({ choices: CHOICES, answerKanji: ['食べなかった'], answerReadingHtml: ['食(た)べなかった'] })

describe('QuizScreen — Choice style (issue #116)', () => {
  it('shows the 4 choices as numbered buttons, and no text box', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion() })} />)
    const group = within(screen.getByRole('group', { name: 'Choices' }))
    expect(group.getAllByRole('button').map((b) => b.textContent)).toEqual(['1食(た)べない', '2食(た)べなかった', '3食(た)べませんでした', '4食(た)べた'])
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('a click on a choice answers with that choice', () => {
    const engine = makeEngine({ questionData: choiceQuestion() })
    render(<QuizScreen {...engine} />)
    fireEvent.click(screen.getByRole('button', { name: /食\(た\)べた$/ }))
    expect(engine.submitAnswer).toHaveBeenCalledWith('食べた')
  })

  it('the keys 1–4 answer, but not while focus is in a text field or after the answer', () => {
    const engine = makeEngine({ questionData: choiceQuestion() })
    const { rerender } = render(<QuizScreen {...engine} />)
    fireEvent.keyDown(window, { key: '2' })
    expect(engine.submitAnswer).toHaveBeenCalledWith('食べなかった')

    const field = document.body.appendChild(document.createElement('input'))
    fireEvent.keyDown(field, { key: '3' })
    field.remove()
    fireEvent.keyDown(window, { key: '5' })
    fireEvent.keyDown(window, { key: '1', ctrlKey: true })
    expect(engine.submitAnswer).toHaveBeenCalledTimes(1)

    rerender(<QuizScreen {...engine} feedback={{ correct: true, response: '食べなかった' }} />)
    fireEvent.keyDown(window, { key: '1' })
    expect(engine.submitAnswer).toHaveBeenCalledTimes(1)
  })

  it('after a wrong pick, marks the pick and the Accepted Answer, and names the Form of every choice', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion(), feedback: { correct: false, response: '食べた' } })} />)
    expect(screen.getByRole('button', { name: /食\(た\)べた/ })).toHaveTextContent('Your answer')
    expect(screen.getByRole('button', { name: /食\(た\)べなかった/ })).toHaveTextContent('Accepted Answer')
    expect(screen.getByRole('alert')).toHaveTextContent(
      '食(た)べなかった is the past negative. 食(た)べない is the negative, 食(た)べませんでした is the polite past negative and 食(た)べた is the past.',
    )
    expect(screen.queryByText('Your answer:')).not.toBeInTheDocument()
  })

  it('after a right pick, says Correct, marks the pick and focuses Next', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion(), feedback: { correct: true, response: '食べなかった' } })} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/^Correct/)
    expect(screen.getByRole('button', { name: /食\(た\)べなかった/ })).toHaveTextContent('Your answer')
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
  })
})

describe('QuizScreen — bottom bar (issue #116)', () => {
  it.each([
    ['Typed', makeQuestionData()],
    ['Choice', choiceQuestion()],
  ])('in %s style, "Next" is always shown and goes on only after the answer', (_style, questionData) => {
    const engine = makeEngine({ questionData })
    const { rerender } = render(<QuizScreen {...engine} />)
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()

    rerender(<QuizScreen {...engine} feedback={{ correct: true, response: '成らない' }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(engine.proceed).toHaveBeenCalledTimes(1)
  })

  it('"Report a problem" opens a new GitHub issue with the question ID, the mode and the shown text', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion() })} />)
    const link = screen.getByRole('link', { name: 'Report a problem' })
    expect(link).toHaveAttribute('target', '_blank')
    const url = new URL(link.getAttribute('href')!)
    expect(url.origin + url.pathname).toBe('https://github.com/Wijaya-Putra/jp-verb-quiz/issues/new')
    const body = url.searchParams.get('body')!
    for (const text of ['なる::dictionary::negative', 'Conjugation, Choice', 'make the following negative', '成(な)る', '食(た)べなかった']) expect(body).toContain(text)
  })
})
