import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { useQuizEngine } from '@/features/practice/useQuizEngine'
import { DEFAULT_OPTIONS, type QuestionData } from '@/engine'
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
    questionPhrase: 'Change to the negative.',
    questionHighlight: 'negative',
    givenWordHtml: '成(な)る',
    answerKanji: ['成らない'],
    answerKana: ['ならない'],
    answerPlain: ['成らない'],
    answerReadingHtml: ['成(な)らない'],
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
      hintGroup: 'godan verb',
      steps: [
        { words: ['成(な)る'], caption: 'Dictionary form, godan verb' },
        { words: ['成(な)らない'], caption: 'Plain negative' },
      ],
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
    options: DEFAULT_OPTIONS,
    submitAnswer: vi.fn(),
    proceed: vi.fn(),
    endSession: vi.fn(),
    toggleHint: vi.fn(),
    ...overrides,
  } as unknown as Engine
}

/** The result of the answer: a live region that is there from the start. */
const result = () => screen.getByRole('status')
const why = () => screen.queryByRole('region', { name: 'Why' })
/** The furigana and the text under it, such as 成=な. */
const furigana = (element: Element | null) => [...element!.querySelectorAll('ruby')].map((r) => `${r.firstChild!.textContent}=${r.querySelector('rt')!.textContent}`)

describe('QuizScreen — before answering', () => {
  it.each([
    ['godan verb', 'This Word is a godan verb.'],
    ['ichidan verb', 'This Word is an ichidan verb.'],
    ['honorific godan verb', 'This Word is an honorific godan verb.'],
    ['〜ずる verb', 'This Word is a 〜ずる verb.'],
    ['suru verb', 'This Word is a suru verb.'],
    ['愛する-type suru verb', 'This Word is an 愛する-type suru verb.'],
    ['special verb', 'This Word is a special verb.'],
    ['aru verb', 'This Word is an aru verb.'],
    ['iru verb', 'This Word is an iru verb.'],
    ['irregular verb', 'This Word is an irregular verb.'],
    ['い-adjective', 'This Word is an い-adjective.'],
    ['な-adjective', 'This Word is a な-adjective.'],
    ['copula (だ)', 'This Word is a copula (だ).'],
  ])('the hint names the Verb Group in correct English: %s (issue #192)', (hintGroup, text) => {
    const questionData = makeQuestionData()
    questionData.explanation = { ...questionData.explanation, groupLabel: 'not in the hint', hintGroup }
    render(<QuizScreen {...makeEngine({ questionData, showHint: true })} />)
    expect(screen.getByRole('complementary', { name: 'Hint' }).firstChild).toHaveTextContent(text)
  })

  it('asks the question as the heading, with the Word in furigana: the reading stands over the kanji only (issue #192)', () => {
    const questionData = makeQuestionData({ givenWordHtml: '取(と)り扱(あつか)う' })
    const { container } = render(<QuizScreen {...makeEngine({ questionData })} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Change to the negative.' })).toBeInTheDocument()
    expect(furigana(container)).toEqual(['取=と', '扱=あつか'])
  })

  it.each(['取り扱う', 'とりあつかう'])('shows a Word without furigana as it is: %s (issue #192)', (givenWordHtml) => {
    const { container } = render(<QuizScreen {...makeEngine({ questionData: makeQuestionData({ givenWordHtml }) })} />)
    expect(screen.getByText(givenWordHtml)).toBeInTheDocument()
    expect(container.querySelector('ruby')).toBeNull()
  })

  it('shows the progress and the JLPT Level (issue #192)', () => {
    render(<QuizScreen {...makeEngine()} />)
    expect(screen.getByText('3 of 10 done')).toBeInTheDocument()
    expect(screen.getByText('JLPT N5 (est.)')).toBeInTheDocument()
  })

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
    expect(strong?.parentElement).toHaveTextContent('Change to the negative.')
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

  it('types each kana in the script of the Accepted Answer: サボ in katakana, った in hiragana (issue #192)', () => {
    const engine = makeEngine({ questionData: makeQuestionData({ answerKanji: ['サボった'], answerKana: ['サボった'] }) })
    render(<QuizScreen {...engine} />)
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Your answer' })
    for (const letter of 'sabotta') fireEvent.input(field, { target: { value: field.value + letter } })
    expect(field).toHaveValue('サボった')
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(engine.submitAnswer).toHaveBeenCalledWith('サボった')
  })

  it('shows a Hint button, and no comparison or explanation yet', () => {
    render(<QuizScreen {...makeEngine()} />)
    expect(screen.getByRole('button', { name: 'Hint' })).toBeInTheDocument()
    expect(screen.queryByText('Your answer:')).not.toBeInTheDocument()
    expect(why()).not.toBeInTheDocument()
  })

  it('reveals a hint card on click that explains the group + conversion pattern but never the answer, meaning, or root word', () => {
    render(<QuizScreen {...makeEngine({ showHint: true })} />)
    expect(screen.getByText('godan verb')).toBeInTheDocument()
    expect(screen.getByText('From the plain dictionary form, drop 「る」 and add 「らない」.')).toBeInTheDocument()

    // never the conjugated answer itself
    expect(document.body).not.toHaveTextContent('成(な)らない')
    expect(document.body).not.toHaveTextContent('成らない')
    // meaning is already shown in the question banner (still true with the hint open) -
    // the hint card itself just shouldn't repeat it a second time
    expect(screen.getAllByText('to become')).toHaveLength(1)
    // the root/dictionary word display isn't part of the hint either - only the given word (banner) and this stay
    expect(document.body.textContent!.split('成(な)る')).toHaveLength(2)
  })

  it('does not submit an empty answer', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(engine.submitAnswer).not.toHaveBeenCalled()
  })

  it('does not submit text that never resolved to Japanese characters (romaji-assist failed to convert it)', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    // "z" alone isn't a romaji token the converter recognizes, so it stays as plain "z" -
    // handleSubmit's JAPANESE_TEXT_PATTERN check should block submission.
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'z' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(engine.submitAnswer).not.toHaveBeenCalled()
  })

  it('shows a message when the answer is not Japanese text, and hides it again on the next keystroke', () => {
    render(<QuizScreen {...makeEngine()} />)
    const input = screen.getByRole('textbox', { name: 'Your answer' })
    fireEvent.input(input, { target: { value: 'z' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/japanese/i)

    fireEvent.input(input, { target: { value: 'な' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('turns a final romaji "n" into ん on submit (romaji-assist only converts n once the next letter arrives)', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'なりませn' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(engine.submitAnswer).toHaveBeenCalledWith('なりません')
  })

  it('turns a final romaji "n" of a loanword verb into the ん of its ending (issue #192)', () => {
    const engine = makeEngine({ questionData: makeQuestionData({ answerKanji: ['サボりません'], answerKana: ['サボりません'] }) })
    render(<QuizScreen {...engine} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: 'サボりませn' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(engine.submitAnswer).toHaveBeenCalledWith('サボりません')
  })

  it('submits valid Japanese text, trimmed of surrounding whitespace', () => {
    const engine = makeEngine()
    render(<QuizScreen {...engine} />)
    fireEvent.input(screen.getByRole('textbox', { name: 'Your answer' }), { target: { value: ' 成らない ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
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
  it('on a correct answer, keeps the question and shows a green Correct bar with Next, and no headline (issues #100 and #192)', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Change to the negative.' })).toBeInTheDocument()
    expect(result()).toHaveTextContent(/^Correct$/)
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
    expect(screen.queryByText(/Your answer:/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Accepted Answer/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['Change to the negative.', 'Why'])
  })

  it.each([
    ['in kana', 'ならなかった', ['ならな', 'かった', '']],
    ['with kanji', '成るない', ['成', 'る', 'ない']],
  ])('on a wrong answer %s, marks the wrong part and shows a red bar with the Accepted Answer and Next (issues #100 and #192)', (_case, response, [start, wrong, end]) => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: false, response } })} />)

    const mine = screen.getByText(/^Your answer:/)
    expect(mine).toHaveTextContent(`Your answer: ${start}${wrong}${end}`)
    expect(mine.querySelector('mark')).toHaveTextContent(wrong)
    expect(mine.querySelector('mark')!.previousSibling?.textContent ?? '').toBe(start)
    expect(result()).toHaveTextContent(/^Accepted Answer: 成\(な\)らない$/)
    expect(furigana(result())).toEqual(['成=な'])
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['Change to the negative.', 'Why'])
  })

  it('marks the place of a missing kana, too (issue #192)', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: false, response: 'なない' } })} />)
    const mark = screen.getByText(/^Your answer:/).querySelector('mark')!
    expect(mark).toHaveTextContent('')
    expect(mark.previousSibling).toHaveTextContent('な')
  })

  it('says the result once, in a live region that is there before the answer (issue #192)', () => {
    const engine = makeEngine()
    const { rerender } = render(<QuizScreen {...engine} />)
    const region = result()
    expect(region).toBeEmptyDOMElement()

    rerender(<QuizScreen {...engine} feedback={{ correct: false, response: 'なる' }} />)
    expect(result()).toBe(region)
    expect(region).toHaveTextContent('Accepted Answer: 成(な)らない')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(document.body.textContent!.split('Accepted Answer')).toHaveLength(2)
  })

  it('"Why" shows the given Form, the asked Form, the rule and its link (issue #192)', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: false, response: 'なる' } })} />)
    expect(within(why()!).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['成(な)るDictionary form, godan verb', '→成(な)らないPlain negative'])
    expect(why()).toHaveTextContent('godan verb: 〜る → 〜らない')
    expect(within(why()!).getByRole('link', { name: 'See this Form' })).toHaveAttribute('href', '/forms/negative')
  })

  it('shows the explanation by default, for both correct and incorrect answers, with no separate Explain step', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)
    expect(why()).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Explain' })).not.toBeInTheDocument()

    cleanup()

    render(<QuizScreen {...makeEngine({ feedback: { correct: false, response: 'wrong' } })} />)
    expect(why()).toBeInTheDocument()
  })

  it('does not repeat the meaning inside the explanation - it only appears once, in the question banner', () => {
    render(<QuizScreen {...makeEngine({ feedback: { correct: true, response: '成らない' } })} />)
    expect(why()).toBeInTheDocument()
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
    expect(screen.getByText(/godan verb: 〜る → 〜らない/)).toBeInTheDocument()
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
    render(<QuizScreen {...engine} />)

    expect(result()).toHaveTextContent('成(な)らない')
    expect(result()).not.toHaveTextContent('成(な)らない or なりません')
    expect(result().querySelectorAll('[data-slot="badge"]')).toHaveLength(2)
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

  it('a held Enter key does not skip the result (issue #192)', () => {
    const engine = makeEngine({ feedback: { correct: false, response: 'wrong' } })
    render(<QuizScreen {...engine} />)

    expect(fireEvent.keyDown(window, { key: 'Enter', repeat: true })).toBe(false)
    expect(fireEvent.keyDown(screen.getByRole('button', { name: 'Next' }), { key: 'Enter', repeat: true })).toBe(false)
    expect(engine.proceed).not.toHaveBeenCalled()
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
  { form: 'negative', text: '食べない', html: '食(た)べない', accepted: false, note: 'plain negative' },
  { form: 'past negative', text: '食べなかった', html: '食(た)べなかった', accepted: true, note: 'plain past negative' },
  { form: 'polite past negative', text: '食べませんでした', html: '食(た)べませんでした', accepted: false, note: 'polite past negative' },
  { form: 'past', text: '食べた', html: '食(た)べた', accepted: false, note: 'plain past' },
]
/** The button of a choice; the text starts with its key number. */
const choice = (text: string) => within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button').find((b) => b.textContent!.slice(1).startsWith(text))!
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
    fireEvent.click(choice('食(た)べた'))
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

  it('after a wrong pick, marks the pick and the Accepted Answer in words, and names the Form of every choice (issue #193)', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion(), feedback: { correct: false, response: '食べた' } })} />)
    const rows = within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button')
    expect(rows.map((row) => row.textContent)).toEqual([
      '1食(た)べないplain negative',
      '2食(た)べなかったplain past negativeAccepted Answer',
      '3食(た)べませんでしたpolite past negative',
      '4食(た)べたplain pastYour answer',
    ])
    // A screen reader hears the state, too, and no choice can be pressed now.
    expect(screen.getByRole('button', { name: /plain past negative.*Accepted Answer$/ })).toBe(rows[1])
    expect(screen.getByRole('button', { name: /plain past.*Your answer$/ })).toBe(rows[3])
    for (const row of rows) expect(row).toBeDisabled()
    expect(result()).toHaveTextContent('Accepted Answer: 食(た)べなかった')
    expect(screen.queryByText(/Your answer:/)).not.toBeInTheDocument()
  })

  it('names no Form before the answer: that would give the answer away (issue #193)', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion() })} />)
    expect(screen.queryByText(/plain|polite/)).not.toBeInTheDocument()
  })

  it.each(['1', 'Enter'])('a held %s key does nothing extra (issue #193)', (key) => {
    const engine = makeEngine({ questionData: choiceQuestion() })
    const { rerender } = render(<QuizScreen {...engine} />)
    fireEvent.keyDown(window, { key, repeat: true })
    rerender(<QuizScreen {...engine} feedback={{ correct: false, response: '食べた' }} />)
    fireEvent.keyDown(window, { key, repeat: true })
    expect(engine.submitAnswer).not.toHaveBeenCalled()
    expect(engine.proceed).not.toHaveBeenCalled()
  })

  it.each(['dialog', 'menu', 'listbox'])('the keys 1–4 and Enter do not act while the focus is in a %s (issue #193)', (role) => {
    const engine = makeEngine({ questionData: choiceQuestion() })
    const { rerender } = render(<QuizScreen {...engine} />)
    const menu = document.body.appendChild(document.createElement('div'))
    menu.setAttribute('role', role)
    const item = menu.appendChild(document.createElement('div'))
    fireEvent.keyDown(item, { key: '2' })
    rerender(<QuizScreen {...engine} feedback={{ correct: false, response: '食べた' }} />)
    fireEvent.keyDown(item, { key: 'Enter' })
    menu.remove()
    expect(engine.submitAnswer).not.toHaveBeenCalled()
    expect(engine.proceed).not.toHaveBeenCalled()
  })

  it('a new question gets the focus, so that Tab goes to its first choice and a screen reader reads it (issue #193)', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion() })} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('after a right pick, says Correct, marks the pick and focuses Next', () => {
    render(<QuizScreen {...makeEngine({ questionData: choiceQuestion(), feedback: { correct: true, response: '食べなかった' } })} />)
    expect(result()).toHaveTextContent(/^Correct$/)
    expect(choice('食(た)べなかった')).toHaveTextContent(/Your answer, correct$/)
    expect(screen.queryByText('Accepted Answer')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
  })
})

describe('QuizScreen — Next and the report link (issue #116)', () => {
  it.each([
    ['Typed', makeQuestionData()],
    ['Choice', choiceQuestion()],
  ])('in %s style, "Next" is there after the answer and goes on (issue #192)', (_style, questionData) => {
    const engine = makeEngine({ questionData })
    const { rerender } = render(<QuizScreen {...engine} />)
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()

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
    for (const text of ['なる::dictionary::negative', 'Conjugation, Choice', 'Change to the negative.', '成(な)る', '食(た)べなかった']) expect(body).toContain(text)
  })
})
