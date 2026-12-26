import type { NounRow } from './nounRows'
import type { ReadingData } from './readings'
import { readSentence, type Sentence } from './sentence'
import { browserSplitter } from './splitter'

const WORDS_URL = '/how-do-i-say/words.json'
const NOUNS_URL = '/how-do-i-say/nouns.json'

/** Reads a Japanese sentence: the furigana and how it is built, or null when the data of the site does not load. */
export interface Reader {
  read(japanese: string, english: string): Promise<Sentence | null>
  close(): void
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

export async function readHere(japanese: string, english: string): Promise<Sentence | null> {
  const site = await loadData()
  return site && readSentence(japanese, english, site.readings, site.nouns, browserSplitter)
}

export interface ToReader {
  id: number
  japanese: string
  english: string
}
export interface FromReader {
  id: number
  sentence: Sentence | null
}

/** The reader in a worker, because the first sentence takes more than half a second on a slow phone and typing must not stop. */
export function browserReader(): Reader {
  let worker: Worker | null = null
  let isBroken = typeof Worker !== 'function'
  let lastId = 0
  const waiting = new Map<number, (sentence: Sentence | null | undefined) => void>()

  function start(): Worker {
    const own = new Worker(new URL('./readerWorker.ts', import.meta.url), { type: 'module' })
    own.onmessage = ({ data }: MessageEvent<FromReader>) => {
      waiting.get(data.id)?.(data.sentence)
      waiting.delete(data.id)
    }
    own.onerror = () => {
      isBroken = true
      close()
    }
    return own
  }
  function close() {
    worker?.terminate()
    worker = null
    for (const done of waiting.values()) done(undefined)
    waiting.clear()
  }

  return {
    async read(japanese, english) {
      if (!isBroken) {
        const sentence = await new Promise<Sentence | null | undefined>((resolve) => {
          const id = ++lastId
          waiting.set(id, resolve)
          worker ??= start()
          worker.postMessage({ id, japanese, english } satisfies ToReader)
        })
        if (sentence !== undefined || !isBroken) return sentence ?? null
      }
      // Without a worker the page still explains the sentence, only slower.
      return readHere(japanese, english)
    },
    close,
  }
}
