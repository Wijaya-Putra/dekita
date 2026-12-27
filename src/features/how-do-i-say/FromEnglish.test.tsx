import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import rules from '@/data/rules.json'
import words from '@/data/words.json'
import type { WordsMap } from '@/engine'
import { buildPhrases } from './englishData'
import type { Translator } from './translator'

const ALL = words as unknown as WordsMap
const PATTERNS = [
  { slug: 'ba-yokatta', pattern: '〜ばよかった', level: 'N4', meaning: 'should have (done); I wish I had' },
  { slug: 'beki-da', pattern: '〜べきだ', level: 'N3', meaning: 'should; ought to' },
  { slug: 'must', pattern: '〜なければならない', level: 'N5', meaning: 'must; have to' },
  { slug: 'must-too', pattern: '〜ないといけない', level: 'N4', meaning: 'have to (conversational)' },
  { slug: 'must-formal', pattern: '〜ずにはすまない', level: 'N1', meaning: 'must (formal)' },
  { slug: 'must-rare', pattern: '〜ざるを得ない', level: 'N2', meaning: 'have no choice but to' },
  { slug: 'experience', pattern: '〜たことがある', level: 'N5', meaning: 'have (ever) done' },
  { slug: 'plain', pattern: '〜ほど', level: 'N3', meaning: 'to the extent that' },
]
/** Stand-in for the files of the site. */
const FILES: Record<string, unknown> = {
  'words.json': {
    words: ['勉強', '食べる', '返す', '好きだ', '綺麗だ', '可愛い'].flatMap((key) => (key in ALL ? [[key, ALL[key]]] : [])),
    rules,
    nouns: { 本: ['ほん'], 寿司: ['すし'], 女性: ['じょせい'] },
    patterns: [
      { ...PATTERNS[2], match: 'なければならない' },
      { ...PATTERNS[1], match: 'べきだ' },
    ],
  },
  'nouns.json': [[['本'], ['ほん'], ['book']], [['年上'], ['としうえ'], ['older; senior']], [['かなり'], ['かなり'], ['considerably; fairly; quite']], [['女性'], ['じょせい'], ['woman; female']]],
  'phrases.json': {
    patterns: PATTERNS,
    phrases: [
      { en: 'should have(?= {done}|{end})', patterns: ['ba-yokatta', 'beki-da'], sure: 'べきだった|ばよかった', tense: true },
      { en: 'should', patterns: ['beki-da'] },
      { en: '(?:have|has|had) to', patterns: ['must', 'must-too', 'must-formal', 'must-rare'], sure: 'なければ|ないと|必要' },
      { en: 'have you ever', patterns: ['experience'], sure: 'ことがあ' },
    ],
  },
  'say-it-patterns.json': { must: { name: '〜なければならない', level: 'N5', count: 30 } },
  'real-sentences.json': [
    ['I have to return the book to the library.', 'その本を図書館に【返さないといけない】。', 11, 'must-too'],
    ['I should have listened to him.', '彼の話を【聞けばよかった】。', 12, 'ba-yokatta'],
    ['Have you ever seen a koala?', '【コアラを見たことがある】？', 13, 'experience'],
    ['The moon is beautiful tonight.', '今夜は月が綺麗【なほど】だ。', 14, 'plain'],
  ],
}
const nameOf = (url: string) => url.split('/').at(-1)!
const serve = (broken: string[] = []) => vi.fn(async (url: string) => (broken.includes(nameOf(url)) ? new Response('', { status: 500 }) : new Response(JSON.stringify(FILES[nameOf(url)]))))

function standIn(answers: Record<string, string> = {}, state: Awaited<ReturnType<Translator['check']>> = 'downloaded') {
  let end: { done: () => void; fail: (error: Error) => void }
  const translator: Translator = {
    check: async () => state,
    load: () => (state === 'downloaded' ? Promise.resolve() : new Promise((done, fail) => (end = { done, fail }))),
    translate: async (english) => answers[english] ?? '本。',
    close: () => {},
  }
  return { translator, fail: (error: Error) => act(async () => end.fail(error)), done: () => act(async () => end.done()) }
}

async function ask(english: string) {
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: english } })
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Find' })))
}
const press = (name: string) => act(async () => fireEvent.click(screen.getByRole('button', { name })))
const grammar = () => screen.getByRole('region', { name: 'Grammar in your sentence' })
const real = () => screen.getByRole('region', { name: 'Real sentences like yours' })
const japanese = () => screen.getByRole('region', { name: 'In Japanese' })
const names = () => within(grammar()).queryAllByRole('article').map((article) => article.textContent!.match(/〜[^\s]+/)![0])
const marked = (element: HTMLElement) => [...element.querySelectorAll('mark')].map((mark) => mark.textContent)

let HowDoISay: typeof import('./HowDoISay').HowDoISay
let DownloadError: typeof import('./translator').DownloadError
beforeEach(async () => {
  vi.resetModules() // The page keeps the files once they have loaded.
  ;({ HowDoISay } = await import('./HowDoISay'))
  ;({ DownloadError } = await import('./translator'))
  vi.stubGlobal('fetch', serve())
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('How do I say…?: the grammar of the English (issue #224)', () => {
  it('marks the English phrase and shows its Grammar Patterns, also for a part of a sentence', async () => {
    render(<HowDoISay translator={standIn({}, 'needs-download').translator} />)
    await ask('have you ever')
    expect(marked(grammar())).toEqual(['have you ever'])
    const pattern = within(grammar()).getByRole('article')
    expect(pattern).toHaveTextContent('〜たことがある N5 (est.)have (ever) done')
    const link = within(pattern).getByRole('link', { name: 'See pattern' })
    expect(link).toHaveAttribute('href', '/grammar/experience')
    expect(link).toHaveAccessibleDescription(/〜たことがある/)
  })

  it('opens Say It with a pattern that it has questions for', async () => {
    render(<HowDoISay translator={standIn({}, 'needs-download').translator} />)
    await ask('She had to leave')
    const [must, ...others] = within(grammar()).getAllByRole('article')
    const practise = within(must).getByRole('link', { name: 'Practise' })
    expect(practise).toHaveAttribute('href', '/practice?mode=say-it&pattern=must')
    expect(practise).toHaveAccessibleDescription(/〜なければならない/)
    for (const other of others) expect(within(other).queryByRole('link', { name: 'Practise' })).toBeNull()
  })

  it('takes the longest phrase, and shows the rarer patterns small', async () => {
    render(<HowDoISay translator={standIn({}, 'needs-download').translator} />)
    await ask('I should have left')
    expect(marked(grammar())).toEqual(['should have'])
    await ask('She had to leave')
    expect(names()).toEqual(['〜なければならない', '〜ないといけない', '〜ずにはすまない'])
    expect(within(grammar()).getByRole('link', { name: '〜ざるを得ない' })).toHaveAttribute('href', '/grammar/must-rare')
  })

  it('does not show a pattern again that the explanation of the Japanese shows, and says that it is there', async () => {
    render(<HowDoISay translator={standIn({ 'I have to return this book': '本を返さなければならない。' }).translator} />)
    await ask('I have to return this book')
    expect(grammar()).toHaveTextContent('“have to” is 〜なければならない in the Japanese.')
    expect(names()).not.toContain('〜なければならない')
    expect(names()).toContain('〜ないといけない')
    expect(screen.queryByText(/may have lost/)).toBeNull()
  })
})

describe('How do I say…?: grammar that the Machine Translation lost (issue #224)', () => {
  it('says so and shows the Grammar Pattern', async () => {
    render(<HowDoISay translator={standIn({ 'I should have studied more.': 'もっと勉強すべきだ。' }).translator} />)
    await ask('I should have studied more.')
    expect(japanese()).toHaveTextContent('The Japanese may have lost “should have”')
    expect(within(japanese()).getByRole('link', { name: /〜ばよかった/ })).toHaveAttribute('href', '/grammar/ba-yokatta')
    // 〜べきだ is in the Japanese, but it does not say “should have”.
    expect(grammar()).not.toHaveTextContent('in the Japanese')
  })

  it.each([
    ['the Japanese says it with the same pattern', 'I have to eat sushi', '寿司を食べなければならない。'],
    ['the Japanese says it with another one', 'I have to eat sushi', '寿司を食べないといけない。'],
    ['the phrase has no sure sign in Japanese', 'I should eat sushi', '寿司を食べる。'],
    ['the learner typed only the phrase', 'should have', '必要。'],
  ])('says nothing when %s', async (_, english, ja) => {
    render(<HowDoISay translator={standIn({ [english]: ja }).translator} />)
    await ask(english)
    expect(japanese()).toHaveTextContent(ja.slice(-3))
    expect(screen.queryByText(/may have lost/)).toBeNull()
  })
})

describe('How do I say…?: with the English phrases of the site (issue #224)', () => {
  const open = async (english: string, ja: string) => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith('phrases.json') ? buildPhrases() : FILES[nameOf(url)]))))
    render(<HowDoISay translator={standIn({ [english]: ja }).translator} />)
    await ask(english)
  }

  it.each([
    ['I should have studied more', '〜ばよかった'],
    ['The more I study, the more I forget', '〜ば〜ほど'],
    ['have you ever', '〜たことがある'],
  ])('shows the grammar of “%s”', async (english, pattern) => {
    await open(english, '本。')
    expect(names()[0]).toBe(pattern)
  })

  it.each([
    ['I was just about to leave', '私は立ち去った。', true],
    ['I was just about to leave', '私は立ち去るところだった。', false],
    ["I shouldn't have said that", 'そう言った。', true],
    ["I shouldn't have said that", 'そう言うんじゃなかった。', false],
  ])('checks “%s” against %s', async (english, ja, isLost) => {
    await open(english, ja)
    expect(screen.queryAllByText(/may have lost/)).toHaveLength(isLost ? 1 : 0)
  })
})

describe('How do I say…?: real sentences like yours (issue #224)', () => {
  it('shows Example Sentences with the same pattern or similar words, each with its source', async () => {
    render(<HowDoISay translator={standIn({}, 'needs-download').translator} />)
    await ask('I have to return my library book')
    const [first, ...rest] = within(real()).getAllByRole('listitem')
    expect(first).toHaveTextContent('その本を図書館に返さないといけない。')
    expect(first).toHaveTextContent('I have to return the book to the library.')
    expect(marked(first)).toEqual(['返さないといけない'])
    expect(within(first).getByRole('link', { name: 'Source: Tatoeba 11' })).toHaveAttribute('href', 'https://tatoeba.org/sentences/show/11')
    expect(rest).toEqual([])
  })

  it('never shows the Machine Translation as a real sentence', async () => {
    render(<HowDoISay translator={standIn({ 'I should have eaten': '食べるべきだった。' }).translator} />)
    await ask('I should have eaten')
    expect(real()).toHaveTextContent('彼の話を聞けばよかった。')
    expect(real()).not.toHaveTextContent('食べるべきだった')
  })

  it('shows sentences with similar words when no pattern matches, and does not mark their pattern', async () => {
    render(<HowDoISay translator={standIn({}, 'unsupported').translator} />)
    await ask('a beautiful moon')
    expect(real()).toHaveTextContent('今夜は月が綺麗なほどだ。')
    expect(marked(real())).toEqual([])
    expect(screen.queryByRole('region', { name: 'Grammar in your sentence' })).toBeNull()
  })

  it('does not take the words of the grammar for the topic', async () => {
    const phrases = FILES['phrases.json'] as { phrases: object[] }
    FILES['phrases.json'] = { ...phrases, phrases: [...phrases.phrases, { en: 'as beautiful as', patterns: [] }] }
    render(<HowDoISay translator={standIn({}, 'unsupported').translator} />)
    await ask('as beautiful as')
    FILES['phrases.json'] = phrases
    expect(screen.queryByRole('region', { name: 'Real sentences like yours' })).toBeNull()
  })

  it('knows the plural of a word', async () => {
    const sentences = FILES['real-sentences.json']
    FILES['real-sentences.json'] = [['Those women sing.', 'あの女の人たちは【歌うほど】だ。', 31, 'plain'], ['He runs.', '彼は【走るほど】だ。', 32, 'plain']]
    render(<HowDoISay translator={standIn({}, 'unsupported').translator} />)
    await ask('An old woman')
    FILES['real-sentences.json'] = sentences
    expect(within(real()).getAllByRole('listitem')).toHaveLength(1)
    expect(real()).toHaveTextContent('Those women sing.')
  })

  it('asks for a shorter part when nothing matches and there is no translator', async () => {
    render(<HowDoISay translator={standIn({}, 'unsupported').translator} />)
    await ask('Zebras yawn')
    expect(screen.getByText(/Try a shorter part/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Grammar Patterns' })).toHaveAttribute('href', '/grammar')
    expect(japanese()).not.toHaveTextContent('You still get')
  })
})

describe('How do I say…?: after the learner chose a meaning or a style (issue #224)', () => {
  const choose = (name: RegExp | string) => act(async () => fireEvent.click(screen.getByRole('radio', { name })))
  const first = () => within(real()).getAllByRole('listitem')[0]
  const ENGLISH = 'I like pretty older woman'

  it('puts real sentences with that meaning and style first, and looks again for lost grammar', async () => {
    const [sentences, grammar] = [FILES['real-sentences.json'], FILES['phrases.json'] as { phrases: object[] }]
    FILES['real-sentences.json'] = [
      ['She is a pretty woman.', '彼女はかなりの【女性だ】。', 21, 'plain'],
      ['You are a pretty woman.', 'あなたは可愛い【女性だ】。', 22, 'plain'],
      ['She was a pretty woman.', '彼女は綺麗な【女性です】。', 23, 'plain'],
      ['She was a pretty woman.', '彼女は綺麗な【女性だ】。', 24, 'plain'],
    ]
    FILES['phrases.json'] = { ...grammar, phrases: [{ en: 'I like', patterns: ['plain'], sure: '好きです' }] }
    render(<HowDoISay translator={standIn({ [ENGLISH]: 'かなり年上の女性が好きです。' }).translator} />)
    await ask(ENGLISH)
    Object.assign(FILES, { 'real-sentences.json': sentences, 'phrases.json': grammar })
    expect(first()).toHaveTextContent('かなりの女性')
    expect(screen.queryByText(/may have lost/)).toBeNull()
    await choose(/可愛い/)
    expect(first()).toHaveTextContent('可愛い女性')
    await choose(/綺麗な/)
    expect(first()).toHaveTextContent('綺麗な女性です')
    await choose('Casual')
    expect(first()).toHaveTextContent('綺麗な女性だ')
    expect(japanese()).toHaveTextContent('The Japanese may have lost “I like”')
    await choose('Polite')
    expect(screen.queryByText(/may have lost/)).toBeNull()
  })
})

describe('How do I say…?: without the translator (issue #224)', () => {
  it('gives the grammar and the real sentences before, during and after a failed download', async () => {
    const page = standIn({}, 'needs-download')
    render(<HowDoISay translator={page.translator} />)
    await ask('I have to go')
    const both = () => {
      expect(names()).toContain('〜なければならない')
      expect(real()).toHaveTextContent('返さないといけない')
    }
    both()
    await press('Download (38 MB)')
    both()
    await page.fail(new DownloadError())
    both()
    expect(screen.getByRole('alert')).toHaveTextContent('The grammar and the real sentences below work without the translator.')
  })

  it('gives them in a browser that cannot run the translator, and names the browsers that can', async () => {
    render(<HowDoISay translator={standIn({}, 'unsupported').translator} />)
    await ask('I have to go')
    expect(names()).toContain('〜なければならない')
    expect(japanese()).toHaveTextContent('You still get the grammar and real sentences for your English below. To see your whole sentence in Japanese, open this page in Chrome, Edge or Firefox on a computer.')
  })

  it('follows the newest sentence during the download', async () => {
    render(<HowDoISay translator={standIn({}, 'needs-download').translator} />)
    await ask('I have to go')
    await press('Download (38 MB)')
    await ask('have you ever')
    expect(names()).toEqual(['〜たことがある'])
  })

  it('offers to load the files again when they do not come, and promises nothing until then', async () => {
    vi.stubGlobal('fetch', serve(['phrases.json']))
    render(<HowDoISay translator={standIn({}, 'unsupported').translator} />)
    await ask('I have to go')
    expect(japanese()).not.toHaveTextContent('You still get')
    vi.stubGlobal('fetch', serve())
    await press('Load the grammar again')
    expect(names()).toContain('〜なければならない')
  })
})

describe('How do I say…?: the sentence stays in the browser (issue #224)', () => {
  it('asks for the same files for every sentence', async () => {
    const asked = async (english: string) => {
      vi.resetModules()
      const { HowDoISay } = await import('./HowDoISay')
      const fetch = serve()
      vi.stubGlobal('fetch', fetch)
      render(<HowDoISay translator={standIn({}, 'unsupported').translator} />)
      expect(fetch).not.toHaveBeenCalled()
      await ask(english)
      cleanup()
      return fetch.mock.calls
    }
    const calls = await asked('I have to return my library book')
    expect(calls.flat().sort()).toEqual(['/how-do-i-say/phrases.json', '/how-do-i-say/real-sentences.json', '/practice/say-it-patterns.json'])
    expect(await asked('Zebras yawn')).toEqual(calls)
  })
})
