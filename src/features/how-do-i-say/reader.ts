import type { Change } from './change'
import type { Sentence } from './sentence'
import { readHere, type FromReader, type ToReader } from './siteReader'

/** Reads a Japanese sentence, with the meaning and the style that the learner chose: the furigana and how it is built, or null when the data of the site does not load. */
export interface Reader {
  read(japanese: string, english: string, wanted?: Change): Promise<Sentence | null>
  close(): void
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
    async read(japanese, english, wanted) {
      if (!isBroken) {
        const sentence = await new Promise<Sentence | null | undefined>((resolve) => {
          const id = ++lastId
          waiting.set(id, resolve)
          worker ??= start()
          worker.postMessage({ id, japanese, english, wanted } satisfies ToReader)
        })
        if (sentence !== undefined || !isBroken) return sentence ?? null
      }
      // Without a worker the page still explains the sentence, only slower.
      return readHere(japanese, english, wanted)
    },
    close,
  }
}
