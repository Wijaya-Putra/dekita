// Runs Mozilla's translator (Bergamot) away from the main thread. The model settings and the memory alignments are the ones of Firefox's translations-engine.worker.js.
import { CACHE, CACHE_PREFIX, FILES, type FromWorker, type ToWorker, type WorkerFile } from './translator'

interface Deletable {
  delete(): void
}
interface AlignedMemory {
  getByteArrayView(): Uint8Array
}
interface Bergamot {
  AlignedMemory: new (size: number, alignment: number) => AlignedMemory
  AlignedMemoryList: new () => { push_back(memory: AlignedMemory): void }
  VectorString: new () => Deletable & { push_back(text: string): void }
  VectorResponseOptions: new () => Deletable & { push_back(options: { qualityScores: boolean; alignment: boolean; html: boolean }): void }
  TranslationModel: new (from: string, to: string, config: string, model: AlignedMemory, lex: AlignedMemory, vocabs: object, quality: null) => object
  BlockingService: new (options: { cacheSize: number }) => { translate(model: object, texts: object, options: object): Deletable & { get(i: number): { getTranslatedText(): string } } }
}
declare function importScripts(url: string): void

const scope = self as unknown as { onmessage: (event: MessageEvent<ToWorker>) => void; postMessage(message: FromWorker): void; loadBergamot(options: object): Bergamot }
const ALIGNMENT: Record<string, number> = { model: 256, lex: 64, srcvocab: 64, trgvocab: 64 }
const SETTINGS = {
  'beam-size': 1, normalize: '1.0', 'word-penalty': 0, 'max-length-break': 128, 'mini-batch-words': 1024, workspace: 128,
  'max-length-factor': '2.0', 'skip-cost': true, 'cpu-threads': 0, quiet: true, 'quiet-translation': true,
  'gemm-precision': 'int8shiftAlphaAll', alignment: 'soft',
}

let translateText: (english: string) => string

/** A private window or an address without https can have no cache; the translator then works for this visit. */
async function openCache(): Promise<Cache | null> {
  try {
    for (const name of await caches.keys()) if (name.startsWith(CACHE_PREFIX) && name !== CACHE) await caches.delete(name)
    return await caches.open(CACHE)
  } catch {
    return null
  }
}

let bytes = 0
/** One file, unpacked: from the cache, or downloaded and then kept. */
async function getFile({ url }: WorkerFile, cache: Cache | null): Promise<ArrayBuffer> {
  const kept = await cache?.match(url).catch(() => undefined)
  if (kept) {
    try {
      const file = await kept.blob()
      const content = await unpack(file)
      bytes += file.size
      scope.postMessage({ type: 'progress', bytes })
      return content
    } catch {
      await cache!.delete(url) // Damaged, so download it again.
    }
  }
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  const chunks: Uint8Array<ArrayBuffer>[] = []
  const reader = response.body!.getReader()
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    chunks.push(part.value)
    bytes += part.value.length
    scope.postMessage({ type: 'progress', bytes })
  }
  const file = new Blob(chunks)
  const content = await unpack(file) // Fails on a file that is not complete, so only a good one is kept.
  await cache?.put(url, new Response(file)).catch(() => {}) // No room: the translator still works for this visit.
  return content
}

async function unpack(file: Blob): Promise<ArrayBuffer> {
  const [first, second] = new Uint8Array(await file.slice(0, 2).arrayBuffer())
  // A server can mark a .gz file as compressed; the browser has unpacked it then.
  if (first !== 0x1f || second !== 0x8b) return file.arrayBuffer()
  return new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

async function start(raw: Record<string, ArrayBuffer>) {
  const script = URL.createObjectURL(new Blob([raw.script], { type: 'text/javascript' }))
  importScripts(script)
  URL.revokeObjectURL(script)
  const bergamot = await new Promise<Bergamot>((resolve, reject) => {
    const instance = scope.loadBergamot({
      INITIAL_MEMORY: 41943040,
      print: () => {},
      onAbort: (why: unknown) => reject(new Error(`The engine stopped: ${why}`)),
      // The engine calls this before loadBergamot returns or later, so wait one turn for `instance`.
      onRuntimeInitialized: () => void Promise.resolve().then(() => resolve(instance)),
      wasmBinary: raw.wasm,
    })
  })
  const memory = (key: string) => {
    const aligned = new bergamot.AlignedMemory(raw[key].byteLength, ALIGNMENT[key])
    aligned.getByteArrayView().set(new Uint8Array(raw[key]))
    return aligned
  }
  const vocabs = new bergamot.AlignedMemoryList()
  vocabs.push_back(memory('srcvocab'))
  vocabs.push_back(memory('trgvocab'))
  // The engine reads YAML with this indent.
  const config = '\n' + Object.entries(SETTINGS).map(([key, value]) => `            ${key}: ${value}\n`).join('') + '            '
  const model = new bergamot.TranslationModel('en', 'ja', config, memory('model'), memory('lex'), vocabs, null)
  const service = new bergamot.BlockingService({ cacheSize: 0 })
  translateText = (english) => {
    const texts = new bergamot.VectorString()
    const options = new bergamot.VectorResponseOptions()
    texts.push_back(english)
    options.push_back({ qualityScores: false, alignment: false, html: false })
    const responses = service.translate(model, texts, options)
    const japanese = responses.get(0).getTranslatedText()
    for (const object of [texts, options, responses]) object.delete()
    return japanese
  }
}

async function load() {
  let raw: Record<string, ArrayBuffer>
  try {
    const cache = await openCache()
    raw = Object.fromEntries(await Promise.all(FILES.map(async (file) => [file.key, await getFile(file, cache)])))
  } catch (error) {
    // Out of memory while it unpacks is a RangeError; a new download does not help then.
    scope.postMessage({ type: 'failed', download: !(error instanceof RangeError), message: String(error) })
    return
  }
  scope.postMessage({ type: 'downloaded' })
  await start(raw)
  scope.postMessage({ type: 'ready' })
}

scope.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') await load()
    else scope.postMessage({ type: 'translated', id: data.id, japanese: translateText(data.english) })
  } catch (error) {
    scope.postMessage({ type: 'failed', download: false, message: String(error) })
  }
}
