import { readFileSync } from 'node:fs'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import rules from '@/data/rules.json'
import words from '@/data/words.json'
import type { WordsMap } from '@/engine'
import type { Translator } from './translator'

const ALL = words as unknown as WordsMap
/** Stand-in for the site's readings: real Words, and nouns with their readings. */
const READINGS = {
  words: ['食べる', '好きだ', '綺麗だ', '可愛い', '開く', '使う', '開く(あく)', '入る', '勉強', '来る', '始める'].flatMap((key) => (key in ALL ? [[key, ALL[key]]] : [])),
  rules,
  nouns: { 女性: ['じょせい'], 寿司: ['すし'], 家: ['いえ', 'うち'], 明日: ['あした'], 私: ['わたし'], 口: ['くち'], 人: ['ひと'], 日: ['ひ'], 中: ['なか'] },
  patterns: [
    { slug: 'ga-suki-ga-kirai', pattern: '〜が好き / 〜が嫌い', level: 'N5', meaning: 'like; dislike', match: '' },
    { slug: 'desu', pattern: '〜です', level: 'N5', meaning: 'to be (polite)', match: '' },
  ],
}
/** What the canvas shows before the first sentence. */
const EXAMPLES = [
  ['I have to return this book tomorrow', '〜なければならない'],
  ['can I use', '〜てもいい'],
  ['have you ever', '〜たことがある'],
  ['I want you to', '〜てほしい'],
]
/** Stand-in for the JMdict nouns. */
const NOUNS = [
  [['年上'], ['としうえ'], ['older; senior']],
  [['かなり'], ['かなり'], ['considerably; fairly; quite']],
  [['女性'], ['じょせい'], ['woman; female']],
  [['明日'], ['あした', 'あす'], ['tomorrow']],
  [['私'], ['わたし'], ['I; me']],
  [['外国人'], ['がいこくじん', 'がいこくびと'], ['foreigner']],
]
/** Stand-in for the Grammar Patterns that Say It has questions for. */
const SAY_IT = { 'ga-suki-ga-kirai': { name: '〜が好き / 〜が嫌い', level: 'N5', count: 30 } }
/** The files without English phrases and real sentences: FromEnglish.test.tsx has those. */
const FILES: Record<string, unknown> = { 'words.json': READINGS, 'nouns.json': NOUNS, 'phrases.json': { patterns: [], phrases: [] }, 'real-sentences.json': [], 'say-it-patterns.json': SAY_IT }
/** The server of the site, or one that does not answer. */
const serve = (ok = true) => vi.fn(async (url: string) => (ok ? new Response(JSON.stringify(FILES[url.split('/').at(-1)!])) : new Response('', { status: 500 })))

/** Stand-in for the translator. The test decides what the browser holds and when the download goes on. */
function standIn({ state = 'downloaded', answers = {} }: { state?: Awaited<ReturnType<Translator['check']>>; answers?: Record<string, string> } = {}) {
  let download: { progress: (bytes: number) => void; done: () => void; fail: (error: Error) => void } | null = null
  const translator = {
    check: vi.fn(async () => state),
    load: vi.fn((onProgress: (bytes: number) => void, signal: AbortSignal) => {
      if (state === 'downloaded') return Promise.resolve()
      return new Promise<void>((resolve, reject) => {
        download = { progress: onProgress, done: () => { state = 'downloaded'; resolve() }, fail: reject }
        signal.addEventListener('abort', () => reject(signal.reason))
      })
    }),
    translate: vi.fn(async (english: string) => answers[english] ?? `${english}の日本語。`),
    close: vi.fn(),
  } satisfies Translator
  const step = (act_: () => void) => act(async () => act_())
  return {
    translator,
    progress: (bytes: number) => step(() => download!.progress(bytes)),
    finish: () => step(() => download!.done()),
    fail: (error: Error) => step(() => download!.fail(error)),
  }
}

const box = () => screen.getByRole<HTMLInputElement>('searchbox', { name: 'Your sentence in English' })
async function ask(english: string) {
  fireEvent.change(box(), { target: { value: english } })
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Find' })))
}
const press = (name: string) => act(async () => fireEvent.click(screen.getByRole('button', { name })))
const result = () => screen.getByRole('region', { name: 'In Japanese' })
const answer = () => screen.getByTestId('japanese')
/** The furigana as "kanji=reading". */
const furigana = () => [...answer().querySelectorAll('ruby')].map((ruby) => `${ruby.firstChild!.textContent}=${ruby.querySelector('rt')!.textContent}`)
const plain = () => {
  const copy = answer().cloneNode(true) as HTMLElement
  copy.querySelectorAll('rt, rp').forEach((node) => node.remove())
  return copy.textContent
}

let HowDoISay: typeof import('./HowDoISay').HowDoISay
let DownloadError: typeof import('./translator').DownloadError
beforeEach(async () => {
  vi.resetModules() // The page keeps the readings once they have loaded.
  ;({ HowDoISay } = await import('./HowDoISay'))
  ;({ DownloadError } = await import('./translator'))
  vi.stubGlobal('fetch', serve())
  window.history.replaceState(null, '', '/how-do-i-say')
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('How do I say…?: a Machine Translation (issue #221)', () => {
  it('gives the Japanese with furigana and says that it can be wrong', async () => {
    const { translator } = standIn({ answers: { 'I like women.': '女性が好きです。' } })
    render(<HowDoISay translator={translator} />)
    await ask('I like women.')
    expect(plain()).toBe('女性が好きです。')
    expect(furigana()).toEqual(['女性=じょせい', '好=す'])
    expect(answer()).toHaveAttribute('lang', 'ja')
    expect(screen.getByText(/This is a machine translation and can be wrong\./)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('女性が好きです。')
  })

  it('does nothing before the learner asks, and asks for English when the box has none', async () => {
    const { translator } = standIn()
    render(<HowDoISay translator={translator} />)
    fireEvent.focus(box())
    fireEvent.change(box(), { target: { value: 'I like' } })
    expect(translator.check).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
    await ask('  ')
    expect(box()).toHaveAccessibleDescription('Type a sentence in English first.')
    expect(box()).toHaveFocus()
    await ask('食べる')
    expect(box()).toBeInvalid()
    expect(translator.check).not.toHaveBeenCalled()
    await ask('I eat')
    expect(box()).toBeValid()
    expect(plain()).toBe('I eatの日本語。')
  })

  it('keeps the sentence on the device: not in the URL, in no request, and not in the form', async () => {
    const { translator } = standIn()
    render(<HowDoISay translator={translator} />)
    await ask('my secret plan')
    expect(plain()).toContain('my secret plan')
    expect(window.location.href).not.toContain('secret')
    // The same five files for every sentence, so that no request tells which words and patterns it has.
    expect(vi.mocked(fetch).mock.calls.flat().sort()).toEqual([...['nouns', 'phrases', 'real-sentences', 'words'].map((name) => `/how-do-i-say/${name}.json`), '/practice/say-it-patterns.json'])
    // Without a name the browser sends nothing when the learner presses Enter before the scripts load. A spelling check can run on a server.
    expect(box()).not.toHaveAttribute('name')
    expect(box()).toHaveAttribute('spellcheck', 'false')
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toContain('secret')
  })

  it('uses only fonts of the device for what the learner typed and all that comes from it, because a font in parts tells the server which characters it has (issue #226)', async () => {
    const { translator } = standIn({ answers: { 'I like women.': '女性が好きです。' } })
    const { container } = render(<HowDoISay translator={translator} />)
    await ask('I like women.')
    const all = [...container.querySelectorAll('*')]
    expect(all.filter((element) => element.childNodes.length && !element.closest('.font-device'))).toEqual([])
    expect(box().closest('.font-device')).not.toBeNull()
    expect(all.filter((element) => element.classList.contains('font-sans'))).toEqual([])
    const css = readFileSync('app/globals.css', 'utf8')
    const device = css.match(/--font-device: (.*);/)![1]
    // The Latin letters are one file, the same for every sentence.
    expect(device).toMatch(/^var\(--font-latin\), /)
    expect(device).not.toMatch(/noto-sans-jp|Noto Sans JP/)
  })

  it('shows what a learner can type before the first sentence, and a press on an example asks for it (issue #226)', async () => {
    const { translator } = standIn({ answers: { 'have you ever': '今まで。' } })
    render(<HowDoISay translator={translator} />)
    const examples = screen.getByRole('table', { name: 'Examples' })
    const rows = within(examples).getAllByRole('row').slice(1).map((row) => [...row.querySelectorAll('th, td')].map((cell) => cell.textContent))
    expect(rows).toEqual(EXAMPLES)
    await press('have you ever')
    expect(box()).toHaveValue('have you ever')
    expect(plain()).toBe('今まで。')
    expect(screen.queryByRole('table', { name: 'Examples' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'In Japanese' })).toHaveFocus()
  })

  it('still has the sentence and the choices when the learner comes back from another page (issue #226)', async () => {
    const answers = { 'I like women.': '女性が好きです。' }
    const first = render(<HowDoISay translator={standIn({ answers }).translator} />)
    await ask('I like women.')
    await act(async () => fireEvent.click(screen.getByRole('radio', { name: 'Casual' })))
    expect(plain()).toBe('女性が好き。')
    first.unmount()
    await act(async () => void render(<HowDoISay translator={standIn({ answers }).translator} />))
    expect(box()).toHaveValue('I like women.')
    expect(plain()).toBe('女性が好き。')
    expect(screen.getByRole('radio', { name: 'Casual' })).toBeChecked()
    // Only in the memory of the page: the browser keeps nothing that the learner typed.
    expect(JSON.stringify({ ...localStorage, ...sessionStorage, state: history.state }) + location.href).not.toContain('women')
  })

  it('shows only the answer to the last sentence', async () => {
    const { translator } = standIn()
    const waiting: Record<string, (ja: string) => void> = {}
    translator.translate.mockImplementation((english) => new Promise((resolve) => (waiting[english] = resolve)))
    render(<HowDoISay translator={translator} />)
    await ask('first')
    await ask('second')
    await act(async () => waiting.second('二番。'))
    await act(async () => waiting.first('一番。'))
    expect(plain()).toBe('二番。')
  })
})

describe('How do I say…?: the download (issue #221)', () => {
  it('tells the size before it downloads, shows the progress, and then the sentence', async () => {
    const page = standIn({ state: 'needs-download' })
    render(<HowDoISay translator={page.translator} />)
    await ask('I eat')
    expect(screen.getByText('Download the translator to see your sentence')).toBeInTheDocument()
    expect(screen.getByText(/The download is 38 MB\. This browser keeps it for your next visit\. Your sentence stays on your device\./)).toBeInTheDocument()
    expect(page.translator.load).not.toHaveBeenCalled()

    await press('Download (38 MB)')
    const bar = screen.getByRole('progressbar', { name: 'Download' })
    expect(bar).toHaveAttribute('aria-valuetext', '0 of 38 MB')
    await page.progress(17_200_000)
    expect(bar).toHaveAttribute('aria-valuetext', '17 of 38 MB')
    expect(screen.getByText('17 of 38 MB. Your sentence appears here when the download is done.')).toBeInTheDocument()

    await page.finish()
    expect(plain()).toBe('I eatの日本語。')
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('does not ask again when the browser holds the translator', async () => {
    const page = standIn({ state: 'needs-download' })
    const { unmount } = render(<HowDoISay translator={page.translator} />)
    await ask('I eat')
    await press('Download (38 MB)')
    await page.finish()
    await ask('I sleep')
    expect(plain()).toBe('I sleepの日本語。')
    unmount()
    expect(page.translator.close).toHaveBeenCalled()

    render(<HowDoISay translator={page.translator} />)
    await ask('I run')
    expect(screen.queryByRole('button', { name: /Download/ })).toBeNull()
    expect(plain()).toBe('I runの日本語。')
  })

  it('translates the newest sentence when the learner changes it during the download', async () => {
    const page = standIn({ state: 'needs-download' })
    render(<HowDoISay translator={page.translator} />)
    await ask('old')
    await press('Download (38 MB)')
    await page.progress(20_000_000)
    await ask('new')
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '20 of 38 MB')
    await page.finish()
    expect(plain()).toBe('newの日本語。')
    expect(page.translator.translate).toHaveBeenCalledTimes(1)
  })

  it('can be cancelled, and then offers the download again', async () => {
    const page = standIn({ state: 'needs-download' })
    render(<HowDoISay translator={page.translator} />)
    await ask('I eat')
    await press('Download (38 MB)')
    await press('Cancel')
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('button', { name: 'Download (38 MB)' })).toBeInTheDocument()
  })

  it('says when the download did not finish, and tries again', async () => {
    const page = standIn({ state: 'needs-download' })
    render(<HowDoISay translator={page.translator} />)
    await ask('I eat')
    await press('Download (38 MB)')
    await page.fail(new DownloadError())
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('The download did not finish')
    expect(alert).toHaveTextContent('Check your internet connection, then try again.')
    await act(async () => fireEvent.click(within(alert).getByRole('button', { name: 'Try again' })))
    expect(screen.queryByRole('alert')).toBeNull()
    await page.finish()
    expect(plain()).toBe('I eatの日本語。')
  })

  it('moves the focus to the heading when the button that the learner pressed goes away', async () => {
    const page = standIn({ state: 'needs-download' })
    render(<HowDoISay translator={page.translator} />)
    await ask('I eat')
    const download = screen.getByRole('button', { name: 'Download (38 MB)' })
    download.focus()
    await press('Download (38 MB)')
    expect(screen.getByRole('heading', { name: 'In Japanese' })).toHaveFocus()
    box().focus()
    await page.finish()
    expect(box()).toHaveFocus()
  })
})

describe('How do I say…?: a browser that cannot run the translator (issue #221)', () => {
  const says = () => within(result()).getByText('This browser cannot run the translator')

  it('says so before any download', async () => {
    const { translator } = standIn({ state: 'unsupported' })
    render(<HowDoISay translator={translator} />)
    await ask('I eat')
    expect(says()).toBeInTheDocument()
    expect(screen.getByText('To see your whole sentence in Japanese, open this page in Chrome, Edge or Firefox on a computer.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Download/ })).toBeNull()
  })

  it('says so when the translator runs out of memory while it starts or while it translates', async () => {
    const page = standIn({ state: 'needs-download' })
    render(<HowDoISay translator={page.translator} />)
    await ask('I eat')
    await press('Download (38 MB)')
    await page.fail(new RangeError('Out of memory'))
    expect(says()).toBeInTheDocument()
    cleanup()

    const { translator } = standIn()
    translator.translate.mockRejectedValue(new Error('The worker stopped'))
    render(<HowDoISay translator={translator} />)
    await ask('I eat')
    expect(says()).toBeInTheDocument()
    expect(screen.queryByTestId('japanese')).toBeNull()
  })
})

describe('How do I say…?: furigana only where the site knows the reading (issue #221)', () => {
  async function read(ja: string) {
    const { translator } = standIn({ answers: { x: ja } })
    render(<HowDoISay translator={translator} />)
    await ask('x')
    expect(plain()).toBe(ja)
    return furigana()
  }

  it('reads a Word in its Form', async () => {
    expect(await read('明日は寿司を食べたいです。')).toEqual(['明日=あした', '寿司=すし', '食=た'])
    cleanup()
    expect(await read('来なかった。来ます。')).toEqual(['来=こ', '来=き'])
  })

  it('leaves a word that it does not know without furigana, and names it', async () => {
    expect(await read('看護師が好きです。')).toEqual(['好=す'])
    expect(result()).toHaveTextContent('The site has no sure reading for 看護師, so it has no furigana.')
  })

  it('gives both readings of a word that has two, and picks none', async () => {
    expect(await read('家に入る。ドアが開いた。')).toEqual(['入=はい'])
    expect(result()).toHaveTextContent('家 can be read いえ or うち. 開いた can be read あいた or ひらいた.')
  })

  it('does not take the reading of a part for the whole of a longer word', async () => {
    expect(await read('入り口で外国人を3日待った。')).toEqual([])
    cleanup()
    expect(await read('アメリカ人は一日中寝た。')).toEqual([])
  })

  it('says nothing about readings when every reading is known', async () => {
    expect(await read('明日私は食べる。')).toEqual(['明日=あした', '私=わたし', '食=た'])
    expect(result()).not.toHaveTextContent(/reading|can be read/)
  })

  it('still shows the Japanese when the readings do not load, and loads them again on request', async () => {
    vi.stubGlobal('fetch', serve(false))
    expect(await read('食べる。')).toEqual([])
    expect(screen.getByText(/The furigana and the explanation did not load\./)).toBeInTheDocument()
    vi.stubGlobal('fetch', serve())
    await press('Load them again')
    expect(furigana()).toEqual(['食=た'])
  })
})

describe('How do I say…?: how the sentence is built (issue #222)', () => {
  const built = () => screen.getByRole('region', { name: 'How it is built' })

  it('shows each part with its meaning and its reason, and the Grammar Patterns with their JLPT Level and page', async () => {
    const { translator } = standIn({ answers: { 'I like older women': '年上の女性が好きです。' } })
    render(<HowDoISay translator={translator} />)
    await ask('I like older women')
    const [parts] = within(built()).getAllByRole('list')
    const rows = within(parts).getAllByRole('listitem')
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent('年上のolder; senior年上 is a noun, so it takes の before another noun.')
    expect(rows[1]).toHaveTextContent(/^女性woman; female$/)
    expect(rows[2]).toHaveTextContent('が好きですto likeThe person or thing that you like takes が, not を.')
    expect(within(rows[0]).getAllByText(/^[ぁ-んァ-ヶ一-龠]+$/)[0]).toHaveAttribute('lang', 'ja')

    const pattern = within(built()).getByRole('article')
    expect(pattern).toHaveTextContent('N5 (est.)')
    const link = within(pattern).getByRole('link', { name: 'See pattern' })
    expect(link).toHaveAttribute('href', '/grammar/ga-suki-ga-kirai')
    expect(link).toHaveAccessibleDescription(/〜が好き/)
    expect(within(built()).getByRole('link', { name: '〜です' })).toHaveAttribute('href', '/grammar/desu')
  })

  it('asks the learner to check a part that it does not know, and gives no meaning', async () => {
    const { translator } = standIn({ answers: { x: '迷気が好きです。' } })
    render(<HowDoISay translator={translator} />)
    await ask('x')
    const row = within(built()).getAllByRole('listitem')[0]
    expect(row).toHaveTextContent('迷気Meaning not known')
    expect(row).toHaveTextContent('Check this part. The site does not know 迷気.')
  })

  it('explains the new sentence after the next question, and nothing while the data does not load', async () => {
    const { translator } = standIn({ answers: { a: '寿司を食べた。', b: '女性が好きです。' } })
    vi.stubGlobal('fetch', serve(false))
    render(<HowDoISay translator={translator} />)
    await ask('a')
    expect(screen.queryByRole('region', { name: 'How it is built' })).toBeNull()
    vi.stubGlobal('fetch', serve())
    await press('Load them again')
    expect(built()).toHaveTextContent('食べた')
    await ask('b')
    expect(built()).toHaveTextContent('好きです')
    expect(built()).not.toHaveTextContent('食べた')
  })
})

describe('How do I say…?: Practise a Grammar Pattern (issue #225)', () => {
  const pattern = (name: string) => within(screen.getByRole('heading', { level: 4, name: new RegExp(name) }).closest('article')!)

  it('opens Say It with only that pattern, and a pattern without questions has no button', async () => {
    READINGS.patterns.push({ slug: 'no-questions', pattern: '〜女性が', level: 'N1', meaning: 'only in this test', match: '女性が' })
    try {
      const { translator } = standIn({ answers: { 'I like women.': '女性が好きです。' } })
      render(<HowDoISay translator={translator} />)
      await ask('I like women.')
      const practise = pattern('〜が好き').getByRole('link', { name: 'Practise' })
      expect(practise).toHaveAttribute('href', '/practice?mode=say-it&pattern=ga-suki-ga-kirai')
      expect(practise).toHaveAccessibleDescription(/〜が好き \/ 〜が嫌い/)
      expect(pattern('〜女性が').getByRole('link', { name: 'See pattern' })).toBeInTheDocument()
      expect(pattern('〜女性が').queryByRole('link', { name: 'Practise' })).not.toBeInTheDocument()
    } finally {
      READINGS.patterns.pop()
    }
  })

  it('without the file of the patterns the rest still shows, and the next sentence loads it again', async () => {
    const { translator } = standIn({ answers: { 'I like women.': '女性が好きです。' } })
    const site = serve()
    vi.stubGlobal('fetch', vi.fn((url: string) => (url.startsWith('/practice/') ? Promise.reject(new Error('offline')) : site(url))))
    render(<HowDoISay translator={translator} />)
    await ask('I like women.')
    expect(pattern('〜が好き').getByRole('link', { name: 'See pattern' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Practise' })).not.toBeInTheDocument()
    vi.stubGlobal('fetch', site)
    await ask('I like women.')
    expect(await screen.findByRole('link', { name: 'Practise' })).toBeInTheDocument()
  })
})

describe('How do I say…?: choose the meaning and the style (issue #223)', () => {
  const ENGLISH = 'I like pretty older woman'
  const group = (name: string) => screen.getByRole('radiogroup', { name })
  const choose = (name: RegExp | string) => act(async () => fireEvent.click(screen.getByRole('radio', { name })))
  async function open(japanese = 'かなり年上の女性が好きです。', english = ENGLISH) {
    const { translator } = standIn({ answers: { [english]: japanese } })
    render(<HowDoISay translator={translator} />)
    await ask(english)
    return translator
  }

  it('changes the sentence, its furigana and its explanation, and still says that it can be wrong', async () => {
    const translator = await open()
    expect(within(group('Choose the meaning of pretty')).getAllByRole('radio').map((chip) => chip.textContent)).toEqual(['綺麗な beautiful', '可愛い cute', 'かなり quite, so “much older”'])
    expect(screen.getByRole('radio', { name: /かなり/ })).toBeChecked()
    await choose(/綺麗な/)
    expect(plain()).toBe('綺麗な年上の女性が好きです。')
    expect(screen.getByRole('radio', { name: /綺麗な/ })).toBeChecked()
    expect(furigana()[0]).toBe('綺麗=きれい')
    expect(screen.getByRole('region', { name: 'How it is built' })).toHaveTextContent('綺麗なbeautiful')
    expect(screen.getByRole('status')).toHaveTextContent('綺麗な年上の女性が好きです。')
    expect(screen.getByText(/This is a machine translation and can be wrong\./)).toBeInTheDocument()
    await choose('Casual')
    expect(plain()).toBe('綺麗な年上の女性が好き。')
    await choose(/可愛い/)
    expect(plain()).toBe('可愛い年上の女性が好き。')
    await choose('Polite')
    await choose(/かなり/)
    expect(plain()).toBe('かなり年上の女性が好きです。')
    expect(translator.translate).toHaveBeenCalledTimes(1)
  })

  it('forgets the choices with the next sentence', async () => {
    const { translator } = standIn({ answers: { [ENGLISH]: 'かなり年上の女性が好きです。', 'I eat': '食べます。' } })
    render(<HowDoISay translator={translator} />)
    await ask(ENGLISH)
    await choose('Casual')
    await ask('I eat')
    expect(plain()).toBe('食べます。')
    expect(screen.queryByRole('radiogroup', { name: /meaning/ })).toBeNull()
    expect(screen.getByRole('radio', { name: 'Polite' })).toBeChecked()
  })

  it('says why it cannot change a style, with no control that does nothing', async () => {
    await open('女性。', 'A woman')
    expect(screen.queryByRole('radio')).toBeNull()
    expect(result()).toHaveTextContent('Casual. The site cannot make this sentence polite, because it ends with the noun 女性 and has no verb.')
  })
})
