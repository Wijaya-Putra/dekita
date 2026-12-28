import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { GET as patternsFile } from '../../../app/practice/say-it-patterns.json/route'
import { DEFAULT_OPTIONS, startSession, type JlptLevel, type LogEntry, type QuestionSpec, type SayItOptions, type SayItQuestion } from '@/engine'
import { furigana } from '@/test/furigana'
import { PracticeScreen } from './PracticeApp'
import * as content from './sayItContent'
import { useQuizEngine } from './useQuizEngine'

/** The Practice page without the Next.js router. */
function Practice({ search = '' }: { search?: string }) {
  return <PracticeScreen {...useQuizEngine(search)} />
}

const BIKE: SayItQuestion = {
  tatoeba: 221549,
  pattern: 'te-mo-ii',
  patternName: '〜てもいい',
  patternMeaning: "may; it's okay to",
  level: 'N5',
  style: 'polite',
  en: 'Can I use this bike?',
  ja: 'この自転車(じてんしゃ)を【使(つか)ってもいい】ですか。',
  others: ['この自転車(じてんしゃ)、借(か)りられますか。', 'このチャリ使(つか)っていい？'],
  words: [['自転車(じてんしゃ)', 'bike'], ['使(つか)う', 'to use']],
}
const COFFEE: SayItQuestion = {
  tatoeba: 2,
  pattern: 'ta',
  patternName: '〜た',
  patternMeaning: 'did',
  level: 'N5',
  style: 'casual',
  en: 'I drank coffee at a shop yesterday.',
  ja: '昨日(きのう)は(わ)店(みせ)でコーヒーを【飲(の)んだ】。',
  others: [],
  words: [['店(みせ)', 'shop']],
}
const placeholder = { from: 'say-it', to: 'say-it', phrase: 'say-it', type: 'say-it', from_tags: [], to_tags: [], tags: [] }
const spec = (q: SayItQuestion, i: number): QuestionSpec => ({ id: `say-it-${i}`, entry: q.pattern, transformation: placeholder, sayIt: q })

/** Opens the Practice page on a saved Say It session with these questions. */
function openSession(questions: SayItQuestion[], flags: Record<string, boolean> = {}, sayIt: Partial<SayItOptions> = {}) {
  localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, sayIt: { ...DEFAULT_OPTIONS.sayIt, ...sayIt }, flags: { ...DEFAULT_OPTIONS.flags, say_it: true, ...flags } }))
  localStorage.setItem('conjugationDrillSession', JSON.stringify(startSession(questions.map(spec))))
  render(<Practice />)
}

const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Your sentence' })
const result = () => screen.getAllByRole('status').at(-1)!
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

/** Types as a keyboard does, one letter at a time, so that romaji turns into kana. */
function type(text: string) {
  for (const letter of text) {
    input().value += letter
    input().setSelectionRange(input().value.length, input().value.length)
    fireEvent.input(input())
  }
}
/** Enter in the element with the focus. As in a browser, it submits the form unless the page handled the key. */
function pressEnter() {
  const target = document.activeElement!
  const form = target.closest('form')
  if (fireEvent.keyDown(target, { key: 'Enter' }) && form) fireEvent.submit(form)
}
function reply(text: string) {
  type(text)
  pressEnter()
}

/** The result of each reply, in one session that asks a question for each of them: to open the page takes most of the time of a test. */
function resultsOf(cases: ReadonlyArray<readonly [SayItQuestion, string]>) {
  openSession(cases.map(([question]) => question))
  return cases.map(([, text]) => {
    reply(text)
    const said = result().textContent
    if (cases.length > 1) pressEnter()
    return said
  })
}

const REAL = 'Correct It matches the real sentence.'
const GRAMMAR = 'Correct The grammar is correct. The other words differ from the real sentence.'
const UNKNOWN = "We can't check this one The site does not know this way to say it. It can still be correct, so it does not count as a mistake. Compare it with the real sentence below."

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('a Say It question (issue #213)', () => {
  it('shows the English and the style, and takes the whole sentence', () => {
    openSession([BIKE])
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Say this in polite Japanese.')
    expect(input()).toHaveAccessibleDescription('Say this in polite Japanese. Can I use this bike?')
    expect(input()).toHaveFocus()
    expect(screen.queryByText(/自転車/)).not.toBeInTheDocument()
  })

  it('the real sentence is Correct in romaji, kana and kanji, with any spaces, punctuation and width', () => {
    const replies = [
      'konojitenshaotsukattemoiidesuka',
      'Kono jitensha wo tsukatte mo ii desu ka?',
      'このじてんしゃをつかってもいいですか',
      'この自転車を使ってもいいですか。',
      'この自転車を つかっても良いですか？',
      'この自転車をｔｓｕｋａｔｔｅｍｏｉｉｄｅｓｕｋａ',
    ]
    expect(resultsOf(replies.map((text) => [BIKE, text]))).toEqual(replies.map(() => REAL))
  })

  it('reads Hepburn romaji: は as wa, long vowels, and n before a space, a consonant and another n', () => {
    const book = { ...COFFEE, ja: 'あんな本(ほん)は(わ)【読(よ)まなかった】。' }
    expect(
      resultsOf([
        [COFFEE, 'kinou wa mise de ko-hi- wo nonda'],
        [COFFEE, 'Kinou wa mise de koohii o nonda.'],
        [COFFEE, '昨日は店でｺｰﾋｰを飲んだ'],
        [book, 'anna hon wa yomanakatta'],
      ]),
    ).toEqual([REAL, REAL, REAL, REAL])
  })

  it('another known translation is Correct, and the note names another style', () => {
    expect(resultsOf([[BIKE, 'この自転車、借りられますか'], [BIKE, 'このチャリ使っていい']])).toEqual([
      'Correct It matches another translation of the same English.',
      'Correct It matches another translation of the same English. It is casual; the real sentence is polite.',
    ])
  })

  it('the Target Pattern in the right Form with other words is Correct, with a note', () => {
    const replies = ['使ってもいいですか', 'kono baiku wo tsukattemo iidesuka', 'この自転車、使ってもいいですかね']
    expect(resultsOf(replies.map((text) => [BIKE, text]))).toEqual(replies.map(() => GRAMMAR))
  })

  it('any other reply is one that the site cannot check, and never a mistake', () => {
    expect(
      resultsOf([
        // No Target Pattern.
        [BIKE, 'この自転車いいですか'],
        // A short Target Pattern in a sentence that says something else.
        [{ ...COFFEE, ja: '彼(かれ)も【それ】を見(み)た。' }, 'それは私の本だ'],
      ]),
    ).toEqual(Array(2).fill(UNKNOWN))
  })

  it('every result shows the real sentence with furigana, its Target Pattern, its translation and its source', () => {
    openSession([BIKE])
    reply('わからない')
    const real = screen.getByRole('region', { name: 'The real sentence' })
    expect(furigana(real)).toEqual(['自転車=じてんしゃ', '使=つか'])
    expect(real.querySelector('mark')).toHaveTextContent('使(つか)ってもいい')
    expect(real).toHaveTextContent('Can I use this bike?')
    expect(within(real).getByRole('link', { name: 'Tatoeba 221549' })).toHaveAttribute('href', 'https://tatoeba.org/sentences/show/221549')
    expect(screen.getByRole('link', { name: 'See this pattern' })).toHaveAttribute('href', '/grammar/te-mo-ii')
  })

  it('a sentence that AI wrote says so, never calls itself real or from Tatoeba, and can be reported (issue #227)', () => {
    openSession([{ ...BIKE, tatoeba: undefined, source: 'ai', id: 'ai-12345678', others: [] }])
    reply('この車を使ってもいいですか')
    expect(result()).toHaveTextContent('Correct')
    const sentence = screen.getByRole('region', { name: 'The example sentence' })
    expect(sentence).toHaveTextContent('Written by AI')
    expect(sentence).toHaveTextContent('Can I use this bike?')
    expect(document.body).not.toHaveTextContent(/real sentence|Tatoeba/i)
    const report = new URL(screen.getByRole('link', { name: 'Report a problem' }).getAttribute('href')!)
    const text = [...report.searchParams.values()].join('\n')
    expect(text).toContain('ai-12345678')
    expect(text).toContain('この自転車を使ってもいいですか。')
    expect(text).not.toMatch(/tatoeba|undefined/i)
  })

  it('takes a number in digits or in kanji (issue #227)', () => {
    const bus = (number: string, text: string): SayItQuestion => ({ ...COFFEE, pattern: 'oki-ni', patternName: '〜おきに', ja: `バスは(わ)${number}(${text})分(ふん)【おきに】来(く)る。` })
    expect(resultsOf([[bus('15', 'じゅうご'), 'バスは十五分おきに来る'], [bus('二十五', 'にじゅうご'), 'バスは25分おきに来る']])).toEqual([REAL, REAL])
  })

  it('asks again for a typing mistake that is no Japanese, and keeps the text', () => {
    openSession([BIKE])
    reply('konojitensmha')
    expect(screen.getByRole('alert')).toHaveTextContent('Type the sentence in Japanese')
    expect(input()).toHaveValue('このじてんsmは')
    expect(screen.getByText('0 of 1 done')).toBeInTheDocument()
  })

  it('stays on the result also when the learner chose automatic next in another mode', () => {
    openSession([BIKE, COFFEE], { go_to_next_question: true })
    reply('この自転車を使ってもいいですか')
    expect(screen.getByRole('region', { name: 'The real sentence' })).toBeInTheDocument()
  })
})

describe('the hint of a Say It question (issue #216)', () => {
  const pattern = (slug: string, name: string, meaning: string) => ({ slug, name, meaning })
  const MAY = { ...BIKE, hint: [pattern('te-wa-ikenai', '〜てはいけない', 'must not'), pattern('te-mo-ii', '〜てもいい', "may; it's okay to"), pattern('te-kudasai', '〜てください', 'please (do)'), pattern('tai', '〜たい', 'want to (do)')] }
  const DRINK = { ...COFFEE, hint: [pattern('ta', '〜た', 'did'), pattern('tai', '〜たい', 'want to (do)'), pattern('nagara', '〜ながら（while）', 'while'), pattern('ni-iku', '〜に行く', 'go to do')] }
  const patterns = () => screen.queryByRole('group', { name: 'Patterns' })
  const choices = () => within(patterns()!).getAllByRole('button').map((b) => b.textContent)

  it('shows 4 patterns without their meanings, until the learner picks one', () => {
    openSession([MAY])
    expect(patterns()).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hint: 4 patterns' })).toHaveAttribute('aria-expanded', 'false')
    press('Hint: 4 patterns')
    expect(screen.getByRole('button', { name: 'Hide hint' })).toHaveAttribute('aria-expanded', 'true')
    expect(choices()).toEqual(['1〜てはいけない', '2〜てもいい', '3〜てください', '4〜たい'])
    fireEvent.click(within(patterns()!).getByRole('button', { name: /〜たい/ }))
    expect(choices()).toEqual(['1〜てはいけないmust not', "2〜てもいいmay; it's okay toThis one", '3〜てくださいplease (do)', '4〜たいwant to (do)Your pick'])
  })

  it('says so when the pick is the Target Pattern', () => {
    openSession([MAY])
    press('Hint: 4 patterns')
    fireEvent.click(within(patterns()!).getByRole('button', { name: /〜てもいい/ }))
    expect(choices()[1]).toBe("2〜てもいいmay; it's okay toYour pick, correct")
    expect(within(patterns()!).getByRole('button', { name: /〜てもいい/ })).toBeEnabled()
    expect(screen.getByText('0 of 1 done')).toBeInTheDocument()
  })

  it('a number key picks a pattern, but not while the learner types', () => {
    openSession([MAY])
    press('Hint: 4 patterns')
    fireEvent.keyDown(input(), { key: '2' })
    expect(choices()[1]).toBe('2〜てもいい')
    fireEvent.keyDown(screen.getByRole('button', { name: 'Hide hint' }), { key: '2' })
    expect(choices()[1]).toContain('Your pick, correct')
  })

  it('keeps the typed text and the pick when it closes and opens, and is no answer', () => {
    openSession([MAY])
    type('konojitensha')
    press('Hint: 4 patterns')
    expect(input()).toHaveValue('このじてんしゃ')
    fireEvent.click(within(patterns()!).getByRole('button', { name: /〜たい/ }))
    press('Hide hint')
    expect(patterns()).not.toBeInTheDocument()
    press('Hint: 4 patterns')
    expect(choices()[3]).toContain('Your pick')
    expect(input()).toHaveValue('このじてんしゃ')
    input().focus()
    reply('wotsukattemoiidesuka')
    expect(result()).toHaveTextContent(REAL)
    expect(patterns()).not.toBeInTheDocument()
  })

  it('starts closed and without a pick on the next question, also when the same one comes back', () => {
    openSession([MAY, DRINK])
    press('Hint: 4 patterns')
    fireEvent.click(within(patterns()!).getByRole('button', { name: /〜たい/ }))
    press('Show answer')
    pressEnter()
    fireEvent.click(document.activeElement!)
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    expect(patterns()).not.toBeInTheDocument()
    reply('昨日は店でコーヒーを飲んだ')
    pressEnter()
    press('Hint: 4 patterns')
    expect(choices()).toEqual(['1〜てはいけない', '2〜てもいい', '3〜てください', '4〜たい'])
  })

  it('a session from before the hint has no hint button', () => {
    openSession([BIKE])
    expect(screen.queryByRole('button', { name: /Hint/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show answer' })).toBeInTheDocument()
  })

  it('comes with the sentences of the site', async () => {
    const questions = await content.loadSayItLevel('N1')
    expect(questions.filter((q) => q.hint?.length !== 4 || !q.hint.some(({ slug }) => slug === q.pattern))).toEqual([])
    expect(questions[0].hint!.every(({ name, meaning }) => name && meaning)).toBe(true)
  })
})

describe('Show answer (issue #216)', () => {
  it('shows the real sentence and its explanation in a neutral box, not as a wrong answer', () => {
    openSession([BIKE])
    type('konojitensha')
    press('Show answer')
    expect(result()).toHaveTextContent('Answer: 使(つか)ってもいい This question comes back later in the session.')
    expect(result()).not.toHaveTextContent('Accepted Answer')
    expect(result().parentElement).toHaveClass('bg-panel')
    expect(screen.queryByText('Your sentence:')).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'The real sentence' })).toHaveTextContent('ですか')
    expect(screen.getByRole('region', { name: 'Why' })).toHaveTextContent('〜てもいい means “may; it\'s okay to”')
    expect(within(screen.getByRole('region', { name: 'Why' })).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
  })

  it('counts as missed: the question comes back with an empty text field, and the score says that the answer was shown', () => {
    openSession([BIKE, COFFEE])
    type('konojitensha')
    press('Show answer')
    expect(screen.getByText('0 of 2 done')).toBeInTheDocument()
    press('Next')
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    expect(input()).toHaveFocus()
    reply('昨日は店でコーヒーを飲んだ')
    pressEnter()
    expect(screen.getByText(BIKE.en)).toBeInTheDocument()
    expect(input()).toHaveValue('')
    press('Show answer')
    expect(JSON.parse(localStorage.getItem('conjugationDrillSession')!).log.map((entry: LogEntry) => [entry.outcome, entry.response])).toEqual([['shown', ''], ['correct', '昨日は店でコーヒーを飲んだ'], ['shown', '']])
    press('End session')
    expect(screen.getByRole('main')).toHaveTextContent('1 of 2 completed, in 3 attempts')
    expect(within(screen.getByRole('table', { name: 'To review' })).getByText('Answer shown')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Practise this one again' })).toBeInTheDocument()
  })
})

describe('the main words of a Say It question (issue #215)', () => {
  const words = () => screen.queryByRole('list', { name: 'Words' })
  const toggle = (name: string) => screen.getByRole('button', { name })

  it('are hidden at the start; the learner shows and hides them, and the typed text stays', () => {
    openSession([BIKE])
    expect(words()).not.toBeInTheDocument()
    type('konojitensha')
    expect(toggle('Show words')).toHaveAttribute('aria-expanded', 'false')
    press('Show words')
    expect(within(words()!).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['自転車(じてんしゃ) bike', '使(つか)う to use'])
    expect(furigana(words()!)).toEqual(['自転車=じてんしゃ', '使=つか'])
    expect(toggle('Hide words')).toHaveAttribute('aria-expanded', 'true')
    expect(input()).toHaveValue('このじてんしゃ')
    press('Hide words')
    expect(words()).not.toBeInTheDocument()
    expect(input()).toHaveValue('このじてんしゃ')
  })

  it('are on every result, and the next question starts with them hidden again', () => {
    openSession([BIKE, COFFEE])
    expect(words()).not.toBeInTheDocument()
    reply('わからない')
    expect(words()).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /words$/ })).not.toBeInTheDocument()
    pressEnter()
    expect(words()).not.toBeInTheDocument()
    expect(toggle('Show words')).toBeInTheDocument()
  })

  it('are open on every question when the learner chose Shown', () => {
    openSession([BIKE, COFFEE], {}, { words: 'shown' })
    expect(words()).toHaveTextContent('bike')
    press('Hide words')
    expect(words()).not.toBeInTheDocument()
    reply('わからない')
    pressEnter()
    expect(words()).toHaveTextContent('shop')
  })

  it('a question without words says so, and a session from before the words has no button', () => {
    openSession([{ ...BIKE, words: [] }, { ...COFFEE, words: undefined }])
    expect(screen.getByText('No words to show for this sentence.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /words$/ })).not.toBeInTheDocument()
    reply('わからない')
    pressEnter()
    expect(screen.queryByText(/words/)).not.toBeInTheDocument()
  })
})

describe('a Say It session (issue #213)', () => {
  it('goes on after a reply that the site cannot check: it does not come back, and the score does not count it', () => {
    openSession([BIKE, COFFEE])
    reply('わからない')
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()
    pressEnter()
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    reply('昨日は店でコーヒーを飲んだ')
    expect(screen.getByText('2 of 2 done')).toBeInTheDocument()
    pressEnter()
    expect(screen.getByRole('main')).toHaveTextContent('1 of 1 completed, in 1 attempt')
    expect(screen.getByRole('main')).toHaveTextContent('The site could not check 1 other sentence. It does not count.')
    expect(screen.queryByRole('table', { name: 'To review' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Practise/ })).not.toBeInTheDocument()
  })

  it('with no reply that the site can check, the score says so', () => {
    openSession([BIKE])
    reply('わからない')
    pressEnter()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Session complete')
    expect(screen.getByRole('main')).toHaveTextContent('The site could not check 1 sentence. It does not count.')
  })

  it('goes on after a reload', () => {
    openSession([BIKE, COFFEE])
    reply('わからない')
    cleanup()
    render(<Practice />)
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()
  })
})

const NEUTRAL = 'It can also be correct, so it does not count as a mistake.'
const STOLEN: SayItQuestion = { ...BIKE, tatoeba: 3, pattern: 'reru-rareru-passive', patternName: '〜れる / 〜られる（passive）', patternMeaning: 'is done to', en: 'My bicycle was stolen.', ja: '自転車(じてんしゃ)を【盗(ぬす)まれました】。', others: [] }
const marked = () => screen.getByText('Your sentence:', { selector: 'p' }).querySelector('mark')

describe('the grammar of a Say It reply (issue #214)', () => {
  it('the rest of the Target Pattern after the wrong Form is Wrong: it marks the Word and names both Forms', () => {
    openSession([BIKE])
    reply('この自転車を使うもいいですか')
    expect(result()).toHaveTextContent('Wrong. Correct grammar: 使(つか)ってもいい')
    expect(result()).toHaveTextContent('You used the dictionary form 使う. 〜てもいい needs the te-form 使って.')
    expect(marked()).toHaveTextContent(/^使う$/)
    expect(screen.getByText('0 of 1 done')).toBeInTheDocument()
  })

  it('names the Form of a reply in romaji too, and marks it as the learner typed it', () => {
    openSession([BIKE])
    reply('kono jitensha wo tsukau mo ii desu ka')
    expect(result()).toHaveTextContent('You used the dictionary form 使う. 〜てもいい needs the te-form 使って.')
    expect(marked()).toHaveTextContent(/^つかう$/)
  })

  it('an ending on the wrong stem is Wrong', () => {
    const want = { ...BIKE, pattern: 'tai', patternName: '〜たい', en: 'I want to drink some water.', ja: '水(みず)が【飲(の)みたい】です。' }
    const said = resultsOf([
      [want, '水が飲むたいです'],
      [BIKE, 'この自転車を使いてもいいですか'],
    ])
    expect(said[0]).toContain('You put たい after the dictionary form 飲む. 〜たい needs the desire form 飲みたい.')
    expect(said[1]).toContain('You put て after the ます stem 使い. 〜てもいい needs the te-form 使って.')
  })

  it('the Word of the Target Pattern without the pattern is Wrong, with what the reply says', () => {
    openSession([STOLEN])
    reply('自転車を盗みました')
    expect(result()).toHaveTextContent('You used the polite past 盗みました, “stole”.')
    expect(result()).toHaveTextContent('the polite passive past 盗まれました.')
    expect(marked()).toHaveTextContent(/^盗みました$/)
  })

  it('a reply in the wrong style is Wrong, and says so', () => {
    const said = resultsOf([
      [BIKE, 'この自転車を使ってもいい？'],
      [STOLEN, '自転車を盗まれた'],
      [COFFEE, '昨日は店でコーヒーを飲みました'],
    ])
    expect(said[0]).toContain('The pattern is right, but your sentence ends in casual Japanese. The question asks for polite.')
    expect(said[1]).toContain('The pattern is right, but this is casual Japanese. You used the passive past 盗まれた. The question asks for polite, so it needs the polite passive past 盗まれました.')
    expect(said[2]).toContain('The pattern is right, but this is polite Japanese. You used the polite past 飲みました. The question asks for casual, so it needs the past 飲んだ.')
  })

  it('a mistake in the style only has a heading about the style, not about the grammar (issue #217)', () => {
    const said = resultsOf([
      [BIKE, 'この自転車を使ってもいい？'],
      [STOLEN, '自転車を盗まれた'],
      [COFFEE, '昨日は店でコーヒーを飲みました'],
      [STOLEN, '自転車を盗みました'],
    ])
    expect(said[0]).toMatch(/^Wrong style: use polite Japanese/)
    expect(said[1]).toMatch(/^Wrong style: use polite Japanese/)
    expect(said[2]).toMatch(/^Wrong style: use casual Japanese/)
    expect(said[3]).toMatch(/^Wrong\. Correct grammar: 盗/)
  })

  it('a spelling that is two Forms counts as the one that the pattern needs (issue #214)', () => {
    const dream: SayItQuestion = { ...BIKE, pattern: 'zaru-o-enai', patternName: '〜ざるを得ない', patternMeaning: 'cannot help but', en: 'He had to give up his dream after his accident.', ja: '事故(じこ)の後(あと)、彼(かれ)は(わ)夢(ゆめ)を【諦(あきら)めざるを得(え)なかった】んです。', others: [] }
    const said = resultsOf([
      [dream, '事故の後、彼は夢を諦めざるを得ませんでした'],
      [dream, 'じこのあと、かれはゆめをあきらめざるをえませんでした'],
      [dream, '事故の後、彼は夢を諦めるざるを得ませんでした'],
    ])
    expect(said[0]).toBe(GRAMMAR)
    expect(said[1]).toBe(GRAMMAR)
    expect(said[2]).toMatch(/^Wrong\. .*You used the dictionary form 諦める\. 〜ざるを得ない needs the ない stem 諦め\./)
  })

  it('かったですか is not the か after the Target Pattern (issue #214)', () => {
    const [said] = resultsOf([[{ ...BIKE, pattern: 'mashita', patternName: '〜ました', patternMeaning: 'did', en: 'Who came?', ja: '誰(だれ)が【来(き)ました】か？' }, '誰が来たかったですか']])
    expect(said).toMatch(/^Different grammar /)
  })

  it('the words after the Target Pattern tell where its Form ends, and the last Word takes the Form that the pattern has (issue #214)', () => {
    const said = resultsOf([
      [{ ...BIKE, pattern: 'zu-ni-wa-irarenai', patternName: '〜ずにはいられない', style: 'casual', en: 'I could not refrain from smoking.', ja: '私(わたし)は(わ)煙草(たばこ)を【吸(す)わずには(わ)いられなかった】。' }, '私は煙草を吸わずにはいられませんでした'],
      [{ ...BIKE, pattern: 'ijou-wa', patternName: '〜以上', en: 'Now that I have taken it on, I will do it to the end.', ja: '【引(ひ)き受(う)けた以上(いじょう)】、最後(さいご)までやります。' }, 'ひきうけたいじょう、さいごまでやる'],
      [{ ...BIKE, pattern: 'ni-kanshite-ni-kansuru', patternName: '〜に関して', en: 'He complains about everything.', ja: '彼(かれ)は(わ)【何(なに)に関(かん)して】も文句(もんく)を言(い)います。' }, '彼は何に関しても文句を言う'],
    ])
    for (const text of said) expect(text).toMatch(/^Wrong style: .*The pattern is right/)
  })

  it('the other negation is Wrong only when no other word can turn the meaning round (issue #214)', () => {
    const age: SayItQuestion = { ...BIKE, pattern: 'nai', patternName: '〜ない', style: 'casual', en: "He doesn't look his age.", ja: '彼(かれ)は(わ)年(とし)に【見(み)えない】。', others: ['彼(かれ)は(わ)若(わか)く見(み)える。'] }
    const forgive: SayItQuestion = { ...BIKE, pattern: 'te-ageru', patternName: '〜てあげる', style: 'casual', en: "I'll forgive you just this once.", ja: '今回(こんかい)だけは(わ)【許(ゆる)してあげる】。', others: [] }
    const said = resultsOf([
      [age, '彼は年より若く見える'],
      [forgive, '今回しか許してあげない'],
      [age, '彼は年に見える'],
      [age, '年に見えるよ'],
      [age, 'かれがとしにみえる'],
      [forgive, '今回だけは許してあげない'],
    ])
    expect(said.map((text) => text!.split(/[ .]/)[0])).toEqual(['Different', 'Different', 'Wrong', 'Wrong', 'Wrong', 'Wrong'])
    expect(said[2]).toContain('You used the dictionary form 見える. This sentence needs the negative form 見えない.')
    // あげる after a te-form is not "to raise".
    expect(said[5]).toContain('You used the negative form あげない. This sentence needs the dictionary form あげる.')
  })

  it('another way to say the same is no lost pattern: an invitation, an active verb with its subject, a question and a spoken command (issue #214)', () => {
    const movie: SayItQuestion = { ...BIKE, pattern: 'ni-iku', patternName: '〜に行く', style: 'casual', en: "Let's go to a movie.", ja: '映画(えいが)を【見(み)に行(い)こう】よ。', others: [] }
    const bitten: SayItQuestion = { ...STOLEN, en: 'I was bitten by a dog.', ja: '犬(いぬ)に手(て)を【噛(か)まれました】。' }
    const dinner: SayItQuestion = { ...STOLEN, en: 'Dinner has already been made.', ja: '夕食(ゆうしょく)は(わ)もう【作(つく)られました】。' }
    const station: SayItQuestion = { ...BIKE, pattern: 'eru-rareru-potential', patternName: '〜える / 〜られる（potential）', en: 'How can I get to the station?', ja: 'どうやって駅(えき)に【行(い)けます】か。', others: [] }
    const run: SayItQuestion = { ...BIKE, pattern: 'naide-kudasai', patternName: '〜ないでください', patternMeaning: "please don't (do)", en: "Please don't run here.", ja: 'ここで【走(はし)らないでください】。', others: [] }
    const eat: SayItQuestion = { ...BIKE, pattern: 'sugiru', patternName: '〜すぎる', patternMeaning: 'too much', en: 'I ate too much.', ja: '私(わたし)は(わ)【食(た)べすぎました】。', others: [] }
    const said = resultsOf([
      [movie, '映画を見に行きませんか'],
      [bitten, '犬が手を噛みました'],
      [dinner, '夕食はもう作りました'],
      [station, 'どうやって駅に行きますか'],
      [run, 'ここで走らない'],
      [eat, '私はあまりにもたくさん食べました'],
      [movie, '映画を見に行くよ'],
      [bitten, '犬に手を噛みました'],
      [eat, '私は食べました'],
    ])
    expect(said.map((text) => text!.split(/[ .]/)[0])).toEqual(['Different', 'Different', 'Different', 'Different', 'Different', 'Different', 'Wrong', 'Wrong', 'Wrong'])
  })

  it('different grammar is not a mistake, and the note names it', () => {
    const said = resultsOf([
      [BIKE, 'この自転車を使えますか'],
      [BIKE, 'この自転車を使いたいです'],
      [{ ...COFFEE, ja: '昨日(きのう)は(わ)たくさん【食(た)べた】。' }, '昨日はたくさん食べたかった'],
      [{ ...COFFEE, pattern: 'o', patternName: '〜を', ja: '私(わたし)は(わ)【野菜(やさい)を】食(た)べる。' }, '私は野菜も食べる'],
    ])
    expect(said[0]).toMatch(/^Different grammar You used the polite potential form 使えます/)
    expect(said[1]).toMatch(/^Different grammar You used the polite desire form 使いたいです/)
    expect(said[2]).toMatch(/^Different grammar /)
    expect(said[3]).toMatch(/^Different grammar You used も after 野菜\./)
    for (const text of said) expect(text).toContain(NEUTRAL)
  })

  it('another Word in the Target Pattern is different grammar too', () => {
    const said = resultsOf([
      [BIKE, 'この自転車を借りてもいいですか'],
      [STOLEN, '自転車を取られました'],
    ])
    expect(said[0]).toMatch(/^Different grammar You used another Word with 〜てもいい: 借りて\./)
    expect(said[1]).toMatch(/^Different grammar You used another Word with 〜れる \/ 〜られる: 取られました\./)
  })

  it('every result explains the Target Pattern step by step, and links to its page', () => {
    openSession([BIKE, BIKE, BIKE, BIKE])
    for (const text of ['この自転車を使ってもいいですか', 'この自転車を使うもいいですか', 'この自転車を使えますか', 'わからない']) {
      reply(text)
      const why = screen.getByRole('region', { name: 'Why' })
      expect(within(why).getAllByRole('listitem').map((step) => step.textContent)).toEqual(['使(つか)うDictionary form', '→使(つか)ってTe-form', '→使(つか)ってもいいTe-form + もいい'])
      expect(within(why).getByRole('link', { name: 'See this pattern' })).toHaveAttribute('href', '/grammar/te-mo-ii')
      pressEnter()
    }
  })

  it('explains a sentence in the same way when another mode has more Words (issue #220)', async () => {
    const steps = () => screen.queryAllByRole('listitem').filter((item) => item.closest('ol')).map((step) => step.textContent)
    openSession(
      [
        { ...BIKE, pattern: 'nakanaka-nai', patternName: 'なかなか〜ない', style: 'casual', en: "I can't get rid of my cough.", ja: '咳(せき)が【なかなか治(なお)らない】んだ。', words: [] },
        { ...BIKE, pattern: 'ki-ga-suru', patternName: '〜気がする', style: 'casual', en: 'I think so, too.', ja: '私(わたし)も【そんな気(き)がする】。', words: [] },
      ],
      { nolevel: true },
    )
    // The Words of JMdict load after the page. They have 中々だ and 損だ.
    await act(async () => void (await import('@/data/jmdict-common.json')))
    press('Show answer')
    expect(steps()).toEqual(['治(なお)るDictionary form', '→治(なお)らないNegative'])
    press('Next')
    press('Show answer')
    expect(steps()).toEqual([])
  })

  it('takes the error of an unreadable reply away with Show answer, also on the next question (issue #220)', () => {
    openSession([BIKE, BIKE])
    const box = screen.getByRole('textbox', { name: 'Your sentence' })
    fireEvent.change(box, { target: { value: 'zzz' } })
    fireEvent.submit(box.closest('form')!)
    expect(screen.getByText(/^Type the sentence in Japanese/)).toBeInTheDocument()
    press('Show answer')
    expect(screen.queryByText(/^Type the sentence in Japanese/)).not.toBeInTheDocument()
    expect(box).not.toBeInvalid()
    press('Next')
    expect(screen.queryByText(/^Type the sentence in Japanese/)).not.toBeInTheDocument()
  })

  it('explains a Word by itself and not as a Form of another Word, and the passive where the English has it (issue #220)', () => {
    const cases: Array<[question: SayItQuestion, steps: string[]]> = [
      [{ ...BIKE, pattern: 'naide-kudasai', patternName: '〜ないでください', style: 'polite', en: "Don't make noise.", ja: '音(おと)を【立(た)てないでください】。', words: [] }, ['立(た)てるDictionary form', '→立(た)てないでTe-form negative', '→立(た)てないでくださいTe-form negative + ください']],
      [{ ...BIKE, pattern: 'koto-ga-aru', patternName: '〜ことがある', style: 'casual', en: 'The world sometimes seems meaningless.', ja: 'ときどき世界(せかい)が無意味(むいみ)に【見(み)えることがある】んだ。', words: [] }, ['見(み)えるDictionary form', '→見(み)えることがあるDictionary form + ことがある']],
      [{ ...BIKE, pattern: 'to', patternName: '〜と（conditional）', style: 'casual', en: 'When water is heated, it turns into gas.', ja: '水(みず)は(わ)【温(あたた)められると】、気体(きたい)になる。', words: [] }, ['温(あたた)めるDictionary form', '→温(あたた)められるPassive', '→温(あたた)められるとPassive + と']],
      [{ ...BIKE, pattern: 'te-hajimete', patternName: '〜て初めて', style: 'casual', en: 'We never know the worth of water till the well is dry.', ja: '水(みず)の価値(かち)は(わ)井戸(いど)が【かれて初(はじ)めて】分(わ)かる。', words: [] }, ['かれるDictionary form', '→かれてTe-form', '→かれて初(はじ)めてTe-form + 初めて']],
      [{ ...BIKE, pattern: 'nakanaka-nai', patternName: 'なかなか〜ない', style: 'casual', en: 'English is not easy for him to learn.', ja: '彼(かれ)は(わ)英語(えいご)が【なかなか覚(おぼ)えられない】。', words: [] }, ['覚(おぼ)えるDictionary form', '→覚(おぼ)えられるPotential', '→覚(おぼ)えられないPotential negative']],
      [{ ...BIKE, pattern: 'kedo-keredomo', patternName: '〜けど', style: 'casual', en: 'I have some strawberries. Do you want some?', ja: 'いちご【あるけど】食(た)べる？', words: [] }, ['ある', '→あるけど']],
    ]
    openSession(cases.map(([question]) => question))
    for (const [, steps] of cases) {
      press('Show answer')
      const shown = screen.getAllByRole('listitem').filter((item) => item.closest('ol')).map((step) => step.textContent)
      expect(shown).toHaveLength(steps.length)
      shown.forEach((step, i) => expect(step).toContain(steps[i]))
      press('Next')
    }
  })

  it('names the words that a reply leaves out after the right Form, and does not speak of other words when there are none (issue #220)', () => {
    const swim: SayItQuestion = { ...BIKE, pattern: 'koto-ga-dekiru', patternName: '〜ことができる', style: 'casual', en: 'He is able to swim like a fish.', ja: '彼(かれ)は(わ)魚(さかな)のように【泳(およ)ぐことができる】。', words: [] }
    const said = resultsOf([
      [swim, '彼は魚のように泳ぐよ'],
      [swim, '彼は魚のように泳ぐのが上手だ'],
    ])
    expect(said[0]).toMatch(/^Different grammar You used the dictionary form 泳ぐ without ことができる\. It can also be correct/)
    expect(said[1]).toMatch(/^Different grammar You used the dictionary form 泳ぐ with other words after it\. It can also be correct/)
  })

  it('a wrong reply comes back later in the session, and different grammar does not', () => {
    openSession([BIKE, COFFEE])
    reply('この自転車を使うもいいですか')
    pressEnter()
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    reply('昨日は店でコーヒーを飲みたかった')
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()
    pressEnter()
    expect(screen.getByText(BIKE.en)).toBeInTheDocument()
    reply('この自転車を使ってもいいですか')
    pressEnter()
    expect(screen.getByRole('main')).toHaveTextContent('1 of 1 completed, in 2 attempts')
    expect(screen.getByRole('main')).toHaveTextContent('1 other sentence had different grammar. It does not count.')
    expect(screen.queryByRole('table', { name: 'To review' })).not.toBeInTheDocument()
  })

  it('the session keeps what was wrong with each reply', () => {
    openSession([BIKE])
    reply('この自転車を使うもいいですか')
    const { log } = JSON.parse(localStorage.getItem('conjugationDrillSession')!)
    expect(log[0].grade).toMatchObject({ result: 'wrong', marked: { start: 'この自転車を', wrong: '使う', end: 'もいいですか' } })
    expect(log[0].grade.note).toContain('dictionary form')
  })
})

/** The cells of each row of a list on the score screen, without its header row. */
const rows = (name: string) =>
  within(screen.getByRole('table', { name }))
    .getAllByRole('row')
    .slice(1)
    .map((row) => [within(row).getByRole('rowheader'), ...within(row).getAllByRole('cell')])
const headers = (name: string) => within(screen.getByRole('table', { name })).getAllByRole('columnheader').map((h) => h.textContent)

describe('the score of a Say It session (issue #217)', () => {
  it('says which sentence AI wrote, and calls none of that list real (issue #227)', () => {
    openSession([{ ...BIKE, tatoeba: undefined, source: 'ai', id: 'ai-12345678', others: [] }, COFFEE])
    reply('この自転車を使うもいいですか')
    pressEnter()
    press('Show answer')
    press('End session')
    expect(headers('To review')).toEqual(['Question', 'Your answer', 'The example sentence', 'Learn the pattern'])
    expect(rows('To review').map(([question, , sentence]) => [question.textContent!.includes(BIKE.en), sentence.textContent!.includes('Written by AI')])).toEqual([[true, true], [false, false]])
    expect(screen.getByRole('main')).not.toHaveTextContent(/real sentence/i)
  })

  it('lists each missed sentence with the replies, what was wrong, the real sentence and its pattern', () => {
    openSession([BIKE])
    reply('この自転車を使うもいいですか')
    pressEnter()
    press('Show answer')
    press('End session')
    expect(headers('To review')).toEqual(['Question', 'Your answer', 'The real sentence', 'Learn the pattern'])
    expect(screen.getByRole('main')).not.toHaveTextContent('Written by AI')
    const [[question, mine, real, learn]] = rows('To review')
    expect(question).toHaveTextContent('Can I use this bike? in polite Japanese')
    expect(question).not.toHaveTextContent('自転車')
    const replies = within(mine).getAllByRole('listitem')
    expect(replies).toHaveLength(2)
    expect(replies[0]).toHaveTextContent('この自転車を使うもいいですか You used the dictionary form 使う. 〜てもいい needs the te-form 使って.')
    expect(replies[0].querySelector('mark')).toHaveTextContent(/^使う$/)
    expect(replies[1]).toHaveTextContent(/^Answer shown$/)
    expect(furigana(real)).toEqual(['自転車=じてんしゃ', '使=つか'])
    expect(real.querySelector('mark')).toHaveTextContent('使(つか)ってもいい')
    expect(within(learn).getByRole('link', { name: '〜てもいい' })).toHaveAttribute('href', '/grammar/te-mo-ii')
  })

  it('shows the neutral results apart from the correct and the missed ones, and they do not change the score', () => {
    openSession([BIKE, STOLEN, COFFEE])
    reply('この自転車を使えますか')
    pressEnter()
    reply('わからない')
    pressEnter()
    reply('昨日は店でコーヒーを飲む')
    press('End session')
    expect(screen.getByRole('main')).toHaveTextContent('0 of 1 completed, in 1 attempt')
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['To review 1', 'Not counted 2'])
    expect(rows('To review')).toHaveLength(1)
    expect(headers('Not counted')).toEqual(['Question', 'Your answer', 'The real sentence', 'Learn the pattern'])
    const [[bike, different, , learn], [stolen, unknown, real]] = rows('Not counted')
    expect(bike).toHaveTextContent('Can I use this bike?')
    expect(different).toHaveTextContent('この自転車を使えますか Different grammar. You used the polite potential form 使えます')
    expect(different.querySelector('mark')).toBeNull()
    expect(within(learn).getByRole('link')).toHaveAttribute('href', '/grammar/te-mo-ii')
    expect(stolen).toHaveTextContent('My bicycle was stolen.')
    expect(unknown).toHaveTextContent("わからない We can't check this one. The site does not know this way to say it. It can still be correct.")
    expect(unknown).not.toHaveTextContent('below')
    expect(real.querySelector('mark')).toHaveTextContent('盗(ぬす)まれました')
  })

  it('a question that was wrong and then neutral stays missed, and Practise again asks it (issue #225)', () => {
    openSession([BIKE, COFFEE, STOLEN])
    reply('この自転車を使うもいいですか')
    pressEnter()
    reply('昨日は店でコーヒーを飲んだ')
    pressEnter()
    reply('わからない')
    pressEnter()
    reply('この自転車を使えますか')
    // It does not come back in this session.
    expect(screen.getByText('3 of 3 done')).toBeInTheDocument()
    pressEnter()
    expect(screen.getByRole('main')).toHaveTextContent('1 of 2 completed, in 2 attempts')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Session complete$/)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['To review 1', 'Not counted 1', 'Completed 1'])
    const [[question, mine]] = rows('To review')
    expect(question).toHaveTextContent(BIKE.en)
    const [wrong, neutral] = within(mine).getAllByRole('listitem')
    expect(wrong).toHaveTextContent('You used the dictionary form 使う.')
    expect(neutral).toHaveTextContent('この自転車を使えますか Different grammar.')
    expect(rows('Not counted')[0][0]).toHaveTextContent(STOLEN.en)
    // Also after a reload of the score.
    cleanup()
    render(<Practice />)
    press('Practise this one again')
    expect(screen.getByText(BIKE.en)).toBeInTheDocument()
    expect(screen.getByText('0 of 1 done')).toBeInTheDocument()
  })

  it('a question whose answer was shown and that was then neutral stays missed too (issue #225)', () => {
    openSession([BIKE])
    press('Show answer')
    press('Next')
    reply('わからない')
    pressEnter()
    expect(screen.getByRole('main')).toHaveTextContent('0 of 1 completed, in 1 attempt')
    expect(rows('To review')).toHaveLength(1)
    expect(screen.queryByRole('table', { name: 'Not counted' })).not.toBeInTheDocument()
  })

  it('a session with neutral results is no "Perfect run"', () => {
    openSession([BIKE, COFFEE])
    reply('この自転車を使えますか')
    pressEnter()
    reply('昨日は店でコーヒーを飲んだ')
    pressEnter()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Session complete$/)
    cleanup()
    sessionStorage.clear()
    openSession([COFFEE])
    reply('昨日は店でコーヒーを飲んだ')
    pressEnter()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Perfect run')
  })

  it('lists each completed sentence with its replies, the real sentence and the number of attempts', () => {
    openSession([BIKE])
    reply('この自転車を使うもいいですか')
    pressEnter()
    reply('バイクを使ってもいいですか')
    pressEnter()
    expect(headers('Completed')).toEqual(['Question', 'Your answer', 'The real sentence', 'Attempts'])
    const [[question, mine, real, attempts]] = rows('Completed')
    expect(question).toHaveTextContent('Can I use this bike? in polite Japanese')
    const [wrong, right] = within(mine).getAllByRole('listitem')
    expect(wrong).toHaveTextContent('You used the dictionary form 使う.')
    expect(right).toHaveTextContent('バイクを使ってもいいですか The grammar is correct. The other words differ from the real sentence.')
    expect(right.querySelector('mark')).toBeNull()
    expect(real.querySelector('mark')).toHaveTextContent('使(つか)ってもいい')
    expect(attempts).toHaveTextContent('2 attempts')
  })

  it('is a tidy page for a session from before the notes, the furigana and the one outcome of an entry', () => {
    const old = (id: number, q: SayItQuestion, response: string, extra: { correct?: boolean; neutral?: boolean; shown?: boolean }) => ({ id: `say-it-${id}`, question: q.en, givenWordHtml: 'x', response, answer: ['本物の文'], correct: false, page: { href: `/grammar/${q.pattern}`, name: q.patternName }, ...extra })
    sessionStorage.setItem('conjugationDrillScore', JSON.stringify({ ...startSession([BIKE].map(spec)), masteredCount: 1, totalQuestions: 3, log: [old(0, BIKE, 'まちがい', {}), old(0, BIKE, '', { shown: true }), old(1, STOLEN, 'わからない', { neutral: true }), old(2, COFFEE, 'のんだ', { correct: true })] }))
    render(<Practice />)
    expect(rows('To review')[0][1]).toHaveTextContent(/^Your answer まちがい ?Answer shown$/)
    expect(rows('Not counted')[0][1]).toHaveTextContent("わからない We can't check this one.")
    expect(rows('Completed')[0][2]).toHaveTextContent('本物の文')
    expect(screen.getByRole('main').textContent).not.toMatch(/undefined|null/)
  })

  it('stays after a reload, with all its lists', () => {
    openSession([BIKE, STOLEN])
    reply('この自転車を使えますか')
    pressEnter()
    reply('自転車を盗みました')
    press('End session')
    const before = screen.getByRole('main').textContent
    cleanup()
    render(<Practice />)
    expect(screen.getByRole('main').textContent).toBe(before)
  })
})

describe('an unfinished Say It session, and practising again (issue #217)', () => {
  const stored = () => JSON.parse(localStorage.getItem('conjugationDrillSession')!)
  const words = () => screen.queryByRole('list', { name: 'Words' })
  const sayIt: SayItOptions = { off: ['N1', 'N2'], words: 'shown' }

  it('goes on after a reload with its own options, whatever the setup says now', () => {
    openSession([BIKE, STOLEN, COFFEE], {}, sayIt)
    reply('この自転車を使うもいいですか')
    pressEnter()
    reply('わからない')
    cleanup()
    // Another tab changed the setup.
    localStorage.setItem('conjugationDrillOptions', JSON.stringify(DEFAULT_OPTIONS))
    render(<Practice />)
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    expect(screen.getByText('1 of 3 done')).toBeInTheDocument()
    expect(words()).toHaveTextContent('shop')
    expect(stored().options.sayIt).toEqual(sayIt)
    reply('昨日は店でコーヒーを飲んだ')
    pressEnter()
    // The wrong one comes back also after the reload.
    expect(screen.getByText(BIKE.en)).toBeInTheDocument()
    reply('この自転車を使ってもいいですか')
    pressEnter()
    expect(screen.getByRole('main')).toHaveTextContent('2 of 2 completed, in 3 attempts')
    press('New session')
    expect(screen.getByRole('checkbox', { name: 'N1' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Shown' })).toBeChecked()
  })

  it('the setup offers to continue it, with the same options', () => {
    openSession([BIKE, COFFEE], {}, sayIt)
    reply('わからない')
    cleanup()
    render(<Practice search="mode=meaning" />)
    press('Continue your quiz')
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    expect(words()).toHaveTextContent('shop')
    expect(stored().options.sayIt).toEqual(sayIt)
  })

  it('Practise again asks only the missed questions, with the same options', () => {
    openSession([BIKE, STOLEN, COFFEE, { ...COFFEE, en: 'Never reached.' }], {}, sayIt)
    reply('この自転車を使うもいいですか')
    pressEnter()
    reply('自転車を取られました')
    pressEnter()
    press('Show answer')
    press('End session')
    expect(rows('Not counted')).toHaveLength(1)
    press('Practise these 2 again')
    expect(screen.getByText('0 of 2 done')).toBeInTheDocument()
    expect(screen.getByText(BIKE.en)).toBeInTheDocument()
    expect(words()).toHaveTextContent('bike')
    expect(stored().options.sayIt).toEqual(sayIt)
    reply('この自転車を使ってもいいですか')
    pressEnter()
    expect(screen.getByText(COFFEE.en)).toBeInTheDocument()
    reply('昨日は店でコーヒーを飲んだ')
    pressEnter()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Perfect run')
    expect(rows('Completed')).toHaveLength(2)
  })
})

const PILL: SayItQuestion = {
  ...BIKE,
  tatoeba: 4,
  pattern: 'nakereba-naranai-nakute-wa-ikenai',
  patternName: '〜なければならない / 〜なくてはいけない',
  patternMeaning: 'must; have to',
  level: 'N4',
  en: 'You must take this medicine.',
  ja: 'この薬(くすり)を【飲(の)まなければなりません】。',
  others: [],
  same: {
    name: '〜なければならない',
    ways: [
      { pattern: 'nai-to-ikenai-nakucha', name: '〜ないといけない', ja: 'この薬(くすり)を【飲(の)まないといけません】。' },
      { pattern: 'nakereba-naranai-nakute-wa-ikenai', name: '〜なくてはいけない', ja: 'この薬(くすり)を【飲(の)まなくては(わ)いけません】。' },
    ],
  },
}

describe('Interchangeable Patterns in a Say It reply (issue #218)', () => {
  it('another pattern that says the same is Correct, and the note names both', () => {
    const note = (name: string, more = '') => `Correct You used ${name}. In this sentence it says the same as 〜なければならない.${more}`
    expect(
      resultsOf([
        [PILL, 'この薬を飲まないといけません'],
        [PILL, 'konokusuriwonomanakutehaikemasen'],
        [PILL, 'その薬を飲まないといけません'],
      ]),
    ).toEqual([note('〜ないといけない'), note('〜なくてはいけない'), note('〜ないといけない', ' The other words differ from the real sentence.')])
  })

  it('in the wrong Form or the wrong style it is Wrong, as the Target Pattern is', () => {
    const said = resultsOf([
      [PILL, 'この薬を飲むないといけません'],
      [PILL, 'この薬を飲まないといけない'],
    ])
    expect(said[0]).toMatch(/^Wrong.*〜ないといけない needs/)
    expect(said[1]).toMatch(/^Wrong style: use polite Japanese.*this is casual Japanese/)
  })

  it('does not change what the site says of other replies', () => {
    const { same: _, ...alone } = PILL
    const replies = ['この薬を飲みます', 'この薬を飲みたいです', 'この薬を飲むなければなりません', '薬は嫌いです']
    const said = resultsOf(replies.map((text) => [alone, text]))
    cleanup()
    localStorage.clear()
    expect(resultsOf(replies.map((text) => [PILL, text]))).toEqual(said)
  })
})

describe('the Say It setup (issue #213)', () => {
  const level = (name: string) => screen.getByRole('checkbox', { name })
  const session = () => within(screen.getByRole('region', { name: 'Your session' }))
  const row = (label: string) => session().getByText(label, { selector: 'dt' }).nextElementSibling!.textContent

  it('is the fifth mode, with all levels on and no list of Grammar Patterns', () => {
    render(<Practice search="mode=say-it" />)
    expect(within(screen.getByRole('group', { name: 'Mode' })).getAllByRole('button').at(-1)).toHaveTextContent(/^Say It/)
    expect(row('Mode')).toBe('Say It')
    expect(row('Levels')).toBe('All')
    expect(within(screen.getByRole('group', { name: 'JLPT Level' })).getAllByRole('checkbox').map((b) => b.textContent)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1'])
    expect(screen.getAllByRole('checkbox')).toHaveLength(5)
    expect(screen.queryByRole('radiogroup', { name: 'Answer Style' })).not.toBeInTheDocument()
  })

  it('links to "How do I say…?" for a sentence of your own, and no other mode does (issue #226)', () => {
    render(<Practice search="mode=say-it" />)
    const link = () => screen.queryByRole('link', { name: 'How do I say…?' })
    expect(link()).toHaveAttribute('href', '/how-do-i-say')
    expect(link()!.parentElement).toHaveTextContent('Do you have your own sentence? How do I say…?')
    press('Particles')
    expect(link()).not.toBeInTheDocument()
  })

  it('hides the words by default, and remembers the choice (issue #215)', () => {
    const open = () => {
      cleanup()
      render(<Practice search="mode=say-it" />)
    }
    // Options from before the words.
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, sayIt: { off: ['N1'] } }))
    open()
    const choice = (name: string) => within(screen.getByRole('radiogroup', { name: 'Words' })).getByRole('radio', { name })
    expect(choice('Hidden')).toBeChecked()
    expect(row('Words')).toBe('Hidden')
    fireEvent.click(choice('Shown'))
    expect(row('Words')).toBe('Shown')
    open()
    expect(choice('Shown')).toBeChecked()
    expect(row('Levels')).toBe('N5, N4, N3, N2')
  })

  it('with no level on, says why the session cannot start', () => {
    render(<Practice search="mode=say-it" />)
    for (const name of ['N5', 'N4', 'N3', 'N2', 'N1']) fireEvent.click(level(name))
    expect(row('Levels')).toBe('None')
    expect(session().getByRole('alert')).toHaveTextContent('Choose at least one level.')
    press('Start')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Practice')
    fireEvent.click(level('N4'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('loads only the levels that are on, and only at Start', async () => {
    const load = vi.spyOn(content, 'loadSayItLevel')
    render(<Practice search="mode=say-it" />)
    for (const name of ['N5', 'N4', 'N3']) fireEvent.click(level(name))
    fireEvent.change(screen.getByLabelText('Questions'), { target: { value: '3' } })
    expect(load).not.toHaveBeenCalled()
    press('Start')
    expect(session().getByText('Loading the sentences…')).toBeInTheDocument()
    expect(await screen.findByText('0 of 3 done', {}, { timeout: 10_000 })).toBeInTheDocument()
    expect(load.mock.calls.map(([l]) => l)).toEqual(['N2', 'N1'])
    expect(screen.getByText(/^JLPT N[12] \(est\.\)$/)).toBeInTheDocument()
  })

  it('says so when the sentences do not load, and Start tries again', async () => {
    const load = vi.spyOn(content, 'loadSayItLevel').mockRejectedValue(new Error('offline'))
    render(<Practice search="mode=say-it" />)
    press('Start')
    expect(await session().findByRole('alert')).toHaveTextContent('The sentences did not load.')
    load.mockResolvedValue([BIKE])
    press('Start')
    expect(await screen.findByText(BIKE.en)).toBeInTheDocument()
  })

  it('a change of the setup stops the start', async () => {
    let done: (questions: SayItQuestion[]) => void = () => {}
    vi.spyOn(content, 'loadSayItLevel').mockReturnValue(new Promise((resolve) => (done = resolve)))
    render(<Practice search="mode=say-it" />)
    press('Start')
    press('Particles')
    done([BIKE])
    await Promise.resolve()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Practice')
    expect(screen.queryByText('Loading the sentences…')).not.toBeInTheDocument()
  })

  it('remembers the levels, and options from before Say It have all levels on', () => {
    localStorage.setItem('conjugationDrillOptions', '{"flags":{"plain":true},"questionFocus":"none","numQuestions":"7","displayMode":"kanji","answerStyle":"typed"}')
    render(<Practice search="mode=say-it" />)
    expect(row('Levels')).toBe('All')
    fireEvent.click(level('N1'))
    cleanup()
    render(<Practice search="mode=say-it" />)
    expect(row('Levels')).toBe('N5, N4, N3, N2')
    expect(row('Questions')).toBe('7')
  })
})

describe('Say It with only one Grammar Pattern (issue #225)', () => {
  const LINK = 'mode=say-it&pattern=te-mo-ii'
  const session = () => within(screen.getByRole('region', { name: 'Your session' }))
  const row = (label: string) => session().queryByText(label, { selector: 'dt' })?.nextElementSibling!.textContent
  const options = () => JSON.parse(localStorage.getItem('conjugationDrillOptions')!)
  const MORE = [BIKE, { ...BIKE, tatoeba: 11, en: 'May I sit here?' }, { ...BIKE, tatoeba: 12, en: 'May I open the window?' }]
  const patterns = { 'te-mo-ii': { name: '〜てもいい', level: 'N5', count: 3 }, ta: { name: '〜た', level: 'N5', count: 40 } }
  const serve = (body: unknown = patterns) => vi.fn(async () => new Response(JSON.stringify(body)))
  let load: MockInstance<typeof content.loadSayItLevel>

  beforeEach(() => {
    window.history.replaceState(null, '', '/practice')
    vi.stubGlobal('fetch', serve())
    load = vi.spyOn(content, 'loadSayItLevel').mockResolvedValue([...MORE, COFFEE])
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })
  const open = async (search = LINK) => {
    render(<Practice search={search} />)
    if (search.includes('pattern=te-mo-ii')) await screen.findByText('〜てもいい', { selector: 'p *' })
  }
  const back = () => screen.getByRole('button', { name: 'Back to all patterns' })

  it('the setup names the pattern and its number of sentences, and has no levels', async () => {
    await open()
    const limit = screen.getByRole('group', { name: 'Grammar Pattern' })
    expect(limit).toHaveTextContent('Only 〜てもいい N5 (est.)')
    expect(limit).toHaveTextContent('Every question uses this pattern. It has only 3 sentences, so the session is shorter. Go back to all patterns to choose JLPT Levels.')
    expect(row('Pattern')).toBe('Only 〜てもいい')
    expect(row('Questions')).toBe('3')
    expect(row('To draw from')).toBe('3')
    expect(row('Levels')).toBeUndefined()
    expect(screen.queryByRole('group', { name: 'JLPT Level' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'How do I say…?' })).toHaveAttribute('href', '/how-do-i-say')
    fireEvent.change(screen.getByLabelText('Questions'), { target: { value: '2' } })
    expect(row('Questions')).toBe('2')
    expect(limit).toHaveTextContent('Every question uses this pattern. Go back')
  })

  it('asks only about the pattern, also when its level is off, and once about each sentence', async () => {
    localStorage.setItem('conjugationDrillOptions', JSON.stringify({ ...DEFAULT_OPTIONS, sayIt: { ...DEFAULT_OPTIONS.sayIt, off: ['N5', 'N4', 'N3', 'N2', 'N1'] } }))
    await open()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    press('Start')
    expect(await screen.findByText('0 of 3 done')).toBeInTheDocument()
    expect(load.mock.calls.map(([level]) => level)).toEqual(['N5'])
    const asked = JSON.parse(localStorage.getItem('conjugationDrillSession')!).queue.map((s: QuestionSpec) => s.sayIt!.en)
    expect(asked.sort()).toEqual(MORE.map((q) => q.en).sort())
    expect(options().sayIt.off).toHaveLength(5)
  })

  it('the file of the site has the real number of questions of each pattern, and is small', async () => {
    load.mockRestore()
    const text = await (await patternsFile()).text()
    expect(text.length).toBeLessThan(50_000)
    const real: Record<string, { level: JlptLevel; count: number }> = JSON.parse(text)
    vi.stubGlobal('fetch', serve(real))
    const [slug, { count }] = Object.entries(real).sort(([, a], [, b]) => a.count - b.count)[0]
    expect(count).toBeGreaterThan(0)
    render(<Practice search={`mode=say-it&pattern=${slug}`} />)
    fireEvent.change(screen.getByLabelText('Questions'), { target: { value: '900' } })
    press('Start')
    expect(await screen.findByText(`0 of ${count} done`, {}, { timeout: 10_000 })).toBeInTheDocument()
    cleanup()
    render(<Practice search="mode=say-it&pattern=te-mo-ii" />)
    press('Start')
    expect(await screen.findByText(`0 of ${real['te-mo-ii'].count} done`, {}, { timeout: 10_000 })).toBeInTheDocument()
  }, 60_000)

  it('goes back to all patterns, with the focus on the levels that take its place', async () => {
    await open()
    fireEvent.click(back())
    expect(screen.queryByRole('group', { name: 'Grammar Pattern' })).not.toBeInTheDocument()
    expect(row('Levels')).toBe('All')
    expect(row('Pattern')).toBeUndefined()
    expect(screen.getByRole('checkbox', { name: 'N5' })).toHaveFocus()
    expect(window.location.search).toBe('')
  })

  it('is not in the remembered setup: the usual link and another mode have no limit', async () => {
    await open()
    fireEvent.click(screen.getByRole('radio', { name: 'Shown' }))
    expect(JSON.stringify(options())).not.toContain('te-mo-ii')
    cleanup()
    render(<Practice search="mode=say-it" />)
    expect(row('Levels')).toBe('All')
    expect(row('Words')).toBe('Shown')
    cleanup()
    await open()
    press('Particles')
    expect(window.location.search).toBe('')
    cleanup()
    render(<Practice search="mode=say-it" />)
    expect(row('Levels')).toBe('All')
  })

  it('stays after a reload of the setup, and Reset keeps it', async () => {
    await open()
    press('Reset')
    expect(row('Pattern')).toBe('Only 〜てもいい')
    expect(window.location.search).toBe('?pattern=te-mo-ii')
    cleanup()
    render(<Practice search={window.location.search} />)
    expect(row('Mode')).toBe('Say It')
    expect(await screen.findByText('N5 (est.)')).toBeInTheDocument()
  })

  it('stays after a reload of a running session, for the next session too', async () => {
    await open()
    press('Start')
    await screen.findByText('0 of 3 done')
    expect(window.location.search).toBe('')
    cleanup()
    render(<Practice />)
    expect(screen.getByText('0 of 3 done')).toBeInTheDocument()
    press('End session')
    cleanup()
    render(<Practice />)
    press('New session')
    expect(await screen.findByRole('group', { name: 'Grammar Pattern' })).toHaveTextContent('Only 〜てもいい')
    fireEvent.click(back())
    expect(row('Levels')).toBe('All')
  })

  it('an unfinished session brings back its own limit, and a link does not change it', async () => {
    await open()
    press('Start')
    await screen.findByText('0 of 3 done')
    cleanup()
    render(<Practice search="mode=say-it" />)
    expect(row('Levels')).toBe('All')
    press('Continue your quiz')
    press('End session')
    press('New session')
    expect(await screen.findByRole('group', { name: 'Grammar Pattern' })).toHaveTextContent('Only 〜てもいい')
  })

  it.each(['pattern=', 'pattern=no-such-pattern', 'pattern=constructor'])('a link with %s says that there is nothing to ask, and leads back to all patterns', async (link) => {
    render(<Practice search={`mode=say-it&${link}`} />)
    expect(await session().findByRole('alert')).toHaveTextContent('Go back to all patterns to start.')
    expect(screen.getByRole('group', { name: 'Grammar Pattern' })).toHaveTextContent('Say It has no sentences for the Grammar Pattern of this link.')
    expect(row('Pattern')).toBe('None')
    press('Start')
    await Promise.resolve()
    expect(load).not.toHaveBeenCalled()
    fireEvent.click(back())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    press('Start')
    expect(await screen.findByText(/^0 of \d+ done$/)).toBeInTheDocument()
  })

  it('says so when the pattern does not load, and Start tries again', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    render(<Practice search={LINK} />)
    expect(await screen.findByText(/The pattern did not load\./)).toBeInTheDocument()
    press('Start')
    expect(await session().findByRole('alert')).toHaveTextContent('The sentences did not load. Check your internet connection, then press Start again.')
    vi.stubGlobal('fetch', serve())
    press('Start')
    expect(await screen.findByText('0 of 3 done')).toBeInTheDocument()
  })
})
