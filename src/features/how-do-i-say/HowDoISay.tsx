'use client'
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { RubyText } from '@/components/ui/ruby-text'
import { cn } from '@/lib/utils'
import { browserTranslator } from './browserTranslator'
import type { Change } from './change'
import { ChooseMeaning } from './ChooseMeaning'
import { Examples } from './Examples'
import { Explained } from './Explained'
import { GrammarAndSentences, LostGrammar } from './FromEnglish'
import { loadPractisable } from './practisable'
import { browserReader } from './reader'
import type { ReadText } from './readings'
import type { Sentence } from './sentence'
import { DOWNLOAD_BYTES, DownloadError, type Translator } from './translator'
import { useFromEnglish } from './useFromEnglish'

/** Longer than this, the wait for the Japanese gets a message. */
const SHORT_WAIT = 300

const inMb = (bytes: number) => Math.round(bytes / 1e6)
const SIZE = inMb(DOWNLOAD_BYTES)

type State =
  | { name: 'start' | 'offer' | 'working' | 'failed' | 'unsupported' }
  | { name: 'downloading'; bytes: number }
  /** Without `sentence`, the data for the furigana and the explanation did not load. `japanese` is what the translator wrote, and `wanted` what the learner chose. */
  | { name: 'done'; japanese: string; english: string; sentence: Sentence | null; wanted: Change }

/** What a screen reader says when the state changes. The box of a failed download is an alert of its own. */
const SPOKEN: Partial<Record<State['name'], string>> = {
  offer: `Download the translator to see your sentence. The download is ${SIZE} MB.`,
  downloading: 'Downloading the translator',
  working: 'Getting your sentence',
  unsupported: 'This browser cannot run the translator',
}

/** The last question, for a learner who comes back from a pattern or from Say It. Only in the memory of the page: never in the storage of the browser. */
let last: { english: string; wanted: Change } | null = null

/**
 * "How do I say…?": the learner's own English as a Machine Translation. The sentence must stay in the browser: never put it into a URL, a request or a log.
 * font-device: the site's font comes in parts by character, so with it the requests would hint at the sentence (issue #226).
 */
export function HowDoISay({ translator: given }: { translator?: Translator }) {
  const [translator] = useState(() => given ?? browserTranslator())
  const [reader] = useState(browserReader)
  const [english, setEnglish] = useState(() => last?.english ?? '')
  const [invalid, setInvalid] = useState(false)
  const [state, setState] = useState<State>({ name: 'start' })
  const [asked, setAsked] = useState('')
  const shown = state.name === 'done' ? state.english : asked
  const from = useFromEnglish(shown)
  const hasBelow = Boolean(from.found?.phrases.length || from.found?.sentencesLike().length)
  const inputRef = useRef<HTMLInputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const question = useRef<NonNullable<typeof last>>({ english: '', wanted: {} })
  /** Counts the questions, so that a late answer to an old one does not show. */
  const lastRun = useRef(0)
  const download = useRef<AbortController | null>(null)

  useEffect(
    () => () => {
      lastRun.current++
      download.current?.abort()
      download.current = null
      translator.close()
      reader.close()
    },
    [translator, reader],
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
      await translator.load(() => {}, new AbortController().signal)
      if (!isLast()) return
      const { english, wanted } = question.current
      const japanese = await translator.translate(english)
      const known = await reader.read(japanese, english, wanted).catch(() => null)
      if (isLast()) setState({ name: 'done', japanese, english, sentence: known, wanted })
    } catch (error) {
      if (isLast()) setState({ name: error instanceof DownloadError ? 'failed' : 'unsupported' })
    } finally {
      clearTimeout(slow)
    }
  }, [translator, reader])

  function find(event: FormEvent) {
    event.preventDefault()
    void ask(english)
  }

  async function ask(typed: string, wanted: Change = {}) {
    const text = typed.trim().replace(/\s+/g, ' ')
    const isEnglish = /[a-z]/i.test(text)
    setInvalid(!isEnglish)
    if (!isEnglish) return inputRef.current!.focus()
    question.current = last = { english: text, wanted }
    setAsked(text)
    void from.load()
    loadPractisable()
    if (download.current) return // The sentence shows when the download is done.
    const run = ++lastRun.current
    const found = await translator.check()
    if (run !== lastRun.current) return
    if (found === 'downloaded') await translate()
    else setState({ name: found === 'unsupported' ? 'unsupported' : 'offer' })
  }

  function askExample(text: string) {
    setEnglish(text)
    void ask(text)
  }

  const askLast = useEffectEvent(() => last && void ask(last.english, last.wanted))
  useEffect(() => void askLast(), [])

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

  /** Reads the sentence again: with what the learner chose, or because the data did not load. */
  async function readAgain(done: State & { name: 'done' }, wanted: Change = done.wanted) {
    const run = ++lastRun.current
    question.current = last = { english: done.english, wanted }
    setState({ ...done, wanted })
    const known = await reader.read(done.japanese, done.english, wanted).catch(() => null)
    if (run === lastRun.current) setState(known ? { ...done, sentence: known, wanted } : done)
  }

  return (
    <div className="font-device">
      {state.name === 'start' && <p className="text-17 mt-3 max-w-[68ch] leading-[1.65] text-pretty">Type what you want to say in English. You get the Japanese, how it is built, and real sentences like yours.</p>}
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
      {state.name === 'start' && <Examples onAsk={askExample} />}
      <p role="status" className="sr-only">
        {state.name === 'done' ? <span lang="ja">{state.sentence?.japanese ?? state.japanese}</span> : SPOKEN[state.name]}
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
              Check your internet connection, then try again.{hasBelow && ' The grammar and the real sentences below work without the translator.'}
            </Box>
          )}
          {state.name === 'unsupported' && (
            <Box title="This browser cannot run the translator" className="bg-slot">
              {hasBelow && 'You still get the grammar and real sentences for your English below. '}To see your whole sentence in Japanese, open this page in Chrome, Edge or Firefox on a computer.
            </Box>
          )}
          {state.name === 'done' && <Japanese text={state.sentence?.japanese ?? state.japanese} read={state.sentence?.read ?? null} onReadAgain={() => readAgain(state)} />}
          {state.name === 'done' && <LostGrammar found={from.found} japanese={state.sentence?.japanese ?? state.japanese} />}
          {state.name === 'done' && state.sentence && <ChooseMeaning sentence={state.sentence} wanted={state.wanted} onChange={(wanted) => readAgain(state, wanted)} />}
        </section>
      )}
      {state.name === 'done' && state.sentence && <Explained explanation={state.sentence.explanation} />}
      {state.name !== 'start' && <GrammarAndSentences english={shown} from={from} sentence={state.name === 'done' ? state.sentence : null} hasJapanese={state.name === 'done'} />}
    </div>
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
