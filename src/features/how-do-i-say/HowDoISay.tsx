'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { RubyText } from '@/components/ui/ruby-text'
import { cn } from '@/lib/utils'
import { browserTranslator } from './browserTranslator'
import { Explained } from './Explained'
import type { NounRow } from './nounRows'
import type { ReadingData, ReadText } from './readings'
import { readSentence, type Sentence } from './sentence'
import { browserSplitter } from './splitter'
import { DOWNLOAD_BYTES, DownloadError, type Translator } from './translator'

const WORDS_URL = '/how-do-i-say/words.json'
const NOUNS_URL = '/how-do-i-say/nouns.json'
/** Longer than this, the wait for the Japanese gets a message. */
const SHORT_WAIT = 300

const inMb = (bytes: number) => Math.round(bytes / 1e6)
const SIZE = inMb(DOWNLOAD_BYTES)

type State =
  | { name: 'start' | 'offer' | 'working' | 'failed' | 'unsupported' }
  | { name: 'downloading'; bytes: number }
  /** Without `sentence`, the data for the furigana and the explanation did not load. */
  | { name: 'done'; japanese: string; english: string; sentence: Sentence | null }

/** What a screen reader says when the state changes. The box of a failed download is an alert of its own. */
const SPOKEN: Partial<Record<State['name'], string>> = {
  offer: `Download the translator to see your sentence. The download is ${SIZE} MB.`,
  downloading: 'Downloading the translator',
  working: 'Getting your sentence',
  unsupported: 'This browser cannot run the translator',
}

interface SiteData {
  readings: ReadingData
  nouns: NounRow[]
}
let loaded: SiteData | null = null
/** What the site knows about Japanese. Always the whole of it, so that no request tells which words the sentence has. */
async function loadData(): Promise<SiteData | null> {
  if (loaded) return loaded
  try {
    const [words, nouns] = await Promise.all([WORDS_URL, NOUNS_URL].map((url) => fetch(url)))
    if (words.ok && nouns.ok) loaded = { readings: await words.json(), nouns: await nouns.json() }
  } catch {
    // The Japanese shows alone, and the learner can try again.
  }
  return loaded
}

/** The furigana and the explanation, or null when their data does not load. */
async function read(japanese: string, english: string, data: Promise<SiteData | null>): Promise<Sentence | null> {
  const site = await data
  return site && readSentence(japanese, english, site.readings, site.nouns, browserSplitter)
}

/** "How do I say…?": the learner's own English as a Machine Translation. The sentence must stay in the browser: never put it into a URL, a request or a log. */
export function HowDoISay({ translator: given }: { translator?: Translator }) {
  const [translator] = useState(() => given ?? browserTranslator())
  const [english, setEnglish] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [state, setState] = useState<State>({ name: 'start' })
  const inputRef = useRef<HTMLInputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const sentence = useRef('')
  /** Counts the questions, so that a late answer to an old one does not show. */
  const lastRun = useRef(0)
  const download = useRef<AbortController | null>(null)

  useEffect(
    () => () => {
      lastRun.current++
      download.current?.abort()
      download.current = null
      translator.close()
    },
    [translator],
  )

  // The pressed button is gone, so a keyboard needs a new place.
  useLayoutEffect(() => {
    if (state.name !== 'start' && document.activeElement === document.body) headingRef.current?.focus()
  }, [state.name])

  const translate = useCallback(async () => {
    const run = ++lastRun.current
    const isLast = () => run === lastRun.current
    const slow = setTimeout(() => isLast() && setState({ name: 'working' }), SHORT_WAIT)
    try {
      const data = loadData()
      await translator.load(() => {}, new AbortController().signal)
      if (!isLast()) return
      const english = sentence.current
      const japanese = await translator.translate(english)
      const known = await read(japanese, english, data)
      if (isLast()) setState({ name: 'done', japanese, english, sentence: known })
    } catch (error) {
      if (isLast()) setState({ name: error instanceof DownloadError ? 'failed' : 'unsupported' })
    } finally {
      clearTimeout(slow)
    }
  }, [translator])

  async function find(event: FormEvent) {
    event.preventDefault()
    const text = english.trim().replace(/\s+/g, ' ')
    const isEnglish = /[a-z]/i.test(text)
    setInvalid(!isEnglish)
    if (!isEnglish) return inputRef.current!.focus()
    sentence.current = text
    if (download.current) return // The sentence shows when the download is done.
    const run = ++lastRun.current
    const found = await translator.check()
    if (run !== lastRun.current) return
    if (found === 'downloaded') await translate()
    else setState({ name: found === 'unsupported' ? 'unsupported' : 'offer' })
  }

  async function startDownload() {
    if (download.current) return
    const own = (download.current = new AbortController())
    setState({ name: 'downloading', bytes: 0 })
    let shown = 0
    try {
      await translator.load((bytes) => {
        if (own.signal.aborted || inMb(bytes) === shown) return
        shown = inMb(bytes)
        setState({ name: 'downloading', bytes: Math.min(bytes, DOWNLOAD_BYTES) })
      }, own.signal)
    } catch (error) {
      if (own.signal.aborted) return
      download.current = null
      return setState({ name: error instanceof DownloadError ? 'failed' : 'unsupported' })
    }
    if (own.signal.aborted) return
    download.current = null
    await translate()
  }

  function cancel() {
    download.current?.abort()
    download.current = null
    setState({ name: 'offer' })
  }

  async function readAgain(japanese: string, english: string) {
    const known = await read(japanese, english, loadData())
    setState((now) => (now.name === 'done' && now.japanese === japanese ? { ...now, sentence: known } : now))
  }

  return (
    <>
      {state.name === 'start' && <p className="text-17 mt-3 max-w-[68ch] leading-[1.65] text-pretty">Type what you want to say in English, and see it in Japanese.</p>}
      <form data-needs-scripts noValidate className="mt-4.5 max-w-190" onSubmit={find}>
        <div className="flex flex-col gap-3 md:flex-row">
          {/* No name, so that the browser sends nothing before the scripts load. No spelling check, because it can run on a server. */}
          <Input
            ref={inputRef}
            type="search"
            maxLength={300}
            aria-label="Your sentence in English"
            aria-invalid={invalid}
            aria-describedby={invalid ? 'english-error' : undefined}
            placeholder="I have to return this book tomorrow"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-14 rounded-md border-2 px-4.5 text-xl md:flex-1 md:text-xl"
            value={english}
            onChange={(e) => {
              setEnglish(e.target.value)
              setInvalid(false)
            }}
          />
          <Button type="submit" className="h-14 px-5 text-lg">
            Find
          </Button>
        </div>
        {invalid && (
          <p id="english-error" role="alert" className="text-wrong mt-2.5 font-semibold">
            Type a sentence in English first.
          </p>
        )}
      </form>
      <noscript>
        <style>{'[data-needs-scripts]{display:none!important}'}</style>
        <p className="text-17 mt-3 leading-[1.65]">This page needs JavaScript, because the translator runs in your browser.</p>
      </noscript>
      <p role="status" className="sr-only">
        {state.name === 'done' ? <span lang="ja">{state.japanese}</span> : SPOKEN[state.name]}
      </p>
      {state.name !== 'start' && (
        <section aria-labelledby="ja" className="mt-11">
          <h2 id="ja" ref={headingRef} tabIndex={-1} className="w-fit rounded-xs text-xl leading-[1.4] font-extrabold">
            In Japanese
          </h2>
          {state.name === 'offer' && (
            <Box title="Download the translator to see your sentence" action={<Button onClick={startDownload}>Download ({SIZE} MB)</Button>}>
              The download is {SIZE} MB. This browser keeps it for your next visit. Your sentence stays on your device.
            </Box>
          )}
          {state.name === 'downloading' && (
            <Box
              title="Downloading the translator"
              action={
                <Button variant="outline" onClick={cancel}>
                  Cancel
                </Button>
              }
              bar={<Progress className="my-2.5" aria-label="Download" value={(state.bytes / DOWNLOAD_BYTES) * 100} getValueLabel={() => `${inMb(state.bytes)} of ${SIZE} MB`} />}
            >
              {inMb(state.bytes)} of {SIZE} MB. Your sentence appears here when the download is done.
            </Box>
          )}
          {state.name === 'working' && <Box title="Getting your sentence">This takes a few seconds.</Box>}
          {state.name === 'failed' && (
            <Box title="The download did not finish" className="bg-wrong-tint" role="alert" action={<Button onClick={startDownload}>Try again</Button>}>
              Check your internet connection, then try again.
            </Box>
          )}
          {state.name === 'unsupported' && (
            <Box title="This browser cannot run the translator" className="bg-slot">
              To see your sentence in Japanese, open this page in Chrome, Edge or Firefox on a computer.
            </Box>
          )}
          {state.name === 'done' && <Japanese text={state.japanese} read={state.sentence?.read ?? null} onReadAgain={() => readAgain(state.japanese, state.english)} />}
        </section>
      )}
      {state.name === 'done' && state.sentence && <Explained explanation={state.sentence.explanation} />}
    </>
  )
}

/** One message in the place of the sentence, with the button that goes on. */
function Box({ title, bar, action, className, role, children }: { title: string; bar?: ReactNode; action?: ReactNode; className?: string; role?: 'alert'; children: ReactNode }) {
  return (
    <div role={role} className={cn('bg-panel mt-4.5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg px-4.5 py-4 [&_button]:h-12 [&_button]:w-full [&_button]:min-w-30 [&_button]:px-5 [&_button]:text-lg md:[&_button]:w-auto', className)}>
      <div className="min-w-0 flex-[1_1_220px]">
        <p className={cn('text-xl leading-[1.4] font-extrabold', role && 'text-wrong')}>{title}</p>
        {bar}
        <p className="text-ink-soft text-15 leading-normal">{children}</p>
      </div>
      {action}
    </div>
  )
}

function Japanese({ text, read, onReadAgain }: { text: string; read: ReadText | null; onReadAgain: () => void }) {
  const unknown = read?.unsure.filter(({ readings }) => !readings.length) ?? []
  const several = read?.unsure.filter(({ readings }) => readings.length) ?? []
  return (
    <>
      <p data-testid="japanese" lang="ja" className="text-26 md:text-34 mt-3.5 leading-[1.9] font-bold wrap-anywhere [word-break:auto-phrase] md:leading-[1.9]">
        <RubyText text={read?.parts ?? text} />
      </p>
      <div className="text-ink-soft space-y-1.5 border-b pt-0.5 pb-3.5 leading-[1.6]">
        <p>This is a machine translation and can be wrong. Check that each part means what you want.</p>
        {unknown.length > 0 && (
          <p>
            The site has no sure reading for <JapaneseList texts={unknown.map((word) => word.text)} joint="and" />, so {unknown.length > 1 ? 'they have' : 'it has'} no furigana.
          </p>
        )}
        {several.length > 0 && (
          <p>
            {several.map((word, i) => (
              <span key={word.text}>
                {i > 0 && ' '}
                <JapaneseList texts={[word.text]} joint="and" /> can be read <JapaneseList texts={word.readings} joint="or" />.
              </span>
            ))}
          </p>
        )}
        {!read && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
            The furigana and the explanation did not load.
            <Button variant="outline" onClick={onReadAgain}>
              Load them again
            </Button>
          </p>
        )}
      </div>
    </>
  )
}

/** 年上, 看護師 and 誕生日 */
function JapaneseList({ texts, joint }: { texts: string[]; joint: 'and' | 'or' }) {
  return texts.map((text, i) => (
    <span key={text}>
      {i > 0 && (i === texts.length - 1 ? ` ${joint} ` : ', ')}
      <b lang="ja" className="font-semibold">
        {text}
      </b>
    </span>
  ))
}
