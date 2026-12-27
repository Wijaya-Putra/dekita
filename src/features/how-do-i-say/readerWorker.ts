import { readHere, type FromReader, type ToReader } from './siteReader'

self.onmessage = async ({ data: { id, japanese, english, wanted } }: MessageEvent<ToReader>) => {
  self.postMessage({ id, sentence: await readHere(japanese, english, wanted) } satisfies FromReader)
}
