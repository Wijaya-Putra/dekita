import { readHere, type FromReader, type ToReader } from './reader'

self.onmessage = async ({ data: { id, japanese, english } }: MessageEvent<ToReader>) => {
  self.postMessage({ id, sentence: await readHere(japanese, english) } satisfies FromReader)
}
