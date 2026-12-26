import { CACHE, DownloadError, FILES, type FromWorker, type ToWorker, type Translator } from './translator'

/** The smallest WebAssembly module with a SIMD instruction: the engine needs SIMD. */
const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])
/** A phone can stop a worker that uses too much memory without an error, so silence for this long counts as one. */
const SILENCE = 60_000

const canRun = () => typeof Worker === 'function' && typeof DecompressionStream === 'function' && typeof WebAssembly === 'object' && WebAssembly.validate(SIMD)

async function holdsFiles(): Promise<boolean> {
  try {
    const cache = await caches.open(CACHE)
    return (await Promise.all(FILES.map(({ url }) => cache.match(url)))).every(Boolean)
  } catch {
    return false
  }
}

interface Waiting<T> {
  resolve: (value: T) => void
  reject: (error: Error) => void
}

/** Mozilla's English-to-Japanese model in a worker of this browser (ADR 0007). */
export function browserTranslator(): Translator {
  let worker: Worker | null = null
  let ready = false
  let downloading = false
  let onProgress: (bytes: number) => void = () => {}
  let loading: Waiting<void> | null = null
  let translating = new Map<number, Waiting<string>>()
  let lastId = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  function stop(error: Error) {
    clearTimeout(timer)
    worker?.terminate()
    worker = null
    ready = downloading = false
    const waiting = [loading, ...translating.values()]
    loading = null
    translating = new Map()
    for (const one of waiting) one?.reject(error)
  }
  function watch() {
    clearTimeout(timer)
    if (loading || translating.size) timer = setTimeout(() => stop(downloading ? new DownloadError('No data came') : new Error('The worker is silent')), SILENCE)
  }
  function receive(message: FromWorker) {
    if (message.type === 'progress') onProgress(message.bytes)
    else if (message.type === 'downloaded') downloading = false
    else if (message.type === 'ready') {
      ready = true
      loading?.resolve()
      loading = null
    } else if (message.type === 'translated') {
      translating.get(message.id)?.resolve(message.japanese)
      translating.delete(message.id)
    } else return stop(message.download ? new DownloadError(message.message) : new Error(message.message))
    watch()
  }
  const send = (message: ToWorker) => {
    worker!.postMessage(message)
    watch()
  }

  return {
    // A browser that could not keep the files still has the translator that runs.
    check: async () => (!canRun() ? 'unsupported' : ready || (await holdsFiles()) ? 'downloaded' : 'needs-download'),
    load(progress, signal) {
      if (ready) return Promise.resolve()
      stop(new Error('Started again'))
      return new Promise((resolve, reject) => {
        signal.throwIfAborted()
        loading = { resolve, reject }
        onProgress = progress
        downloading = true
        signal.addEventListener('abort', () => loading?.resolve === resolve && stop(signal.reason), { once: true })
        worker = new Worker(new URL('./translator.worker.ts', import.meta.url))
        worker.onmessage = ({ data }: MessageEvent<FromWorker>) => receive(data)
        // The worker script itself can fail to load, which is a download too.
        worker.onerror = (event) => stop(downloading ? new DownloadError(event.message) : new Error(event.message))
        send({ type: 'load' })
      })
    },
    translate: (english) =>
      new Promise((resolve, reject) => {
        if (!ready) throw new Error('The translator has not started')
        translating.set(++lastId, { resolve, reject })
        send({ type: 'translate', id: lastId, english })
      }),
    close: () => stop(new Error('Closed')),
  }
}
