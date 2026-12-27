import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_OPTIONS, startSession, type LogEntry, type QuestionSpec, type SayItOptions, type SayItQuestion } from '@/engine'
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

beforeEach(() => localStorage.clear())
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
    expect(JSON.parse(localStorage.getItem('conjugationDrillSession')!).log.map((entry: LogEntry) => [entry.correct, !!entry.shown, entry.response])).toEqual([[false, true, ''], [true, false, '昨日は店でコーヒーを飲んだ'], [false, true, '']])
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
    expect(said[1]).toMatch(/^Wrong.*this is casual Japanese/)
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

  it('opens by its link only, with all levels on and no list of Grammar Patterns', () => {
    render(<Practice search="mode=say-it" />)
    expect(within(screen.getByRole('group', { name: 'Mode' })).getAllByRole('button').map((b) => b.textContent)).not.toContainEqual(expect.stringContaining('Say It'))
    expect(row('Mode')).toBe('Say It')
    expect(row('Levels')).toBe('All')
    expect(within(screen.getByRole('group', { name: 'JLPT Level' })).getAllByRole('checkbox').map((b) => b.textContent)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1'])
    expect(screen.getAllByRole('checkbox')).toHaveLength(5)
    expect(screen.queryByRole('radiogroup', { name: 'Answer Style' })).not.toBeInTheDocument()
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
