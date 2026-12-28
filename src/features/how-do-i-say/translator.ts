import { files, version } from './translatorFiles.json'

/**
 * English in, Japanese out. "How do I say…?" knows only this, so a test can use a stand-in.
 * `load` and `translate` fail with a DownloadError when the learner can try again; any other error means that this browser cannot run the translator.
 */
export interface Translator {
  /** Whether this browser can run the translator, and holds its files already. */
  check(): Promise<'unsupported' | 'needs-download' | 'downloaded'>
  /** Downloads the files that the browser does not hold yet, and starts the translator. An abort stops it with the reason of the signal. */
  load(onProgress: (bytes: number) => void, signal: AbortSignal): Promise<void>
  translate(english: string): Promise<string>
  /** Gives the memory back. The translator can load again after this. */
  close(): void
}

export class DownloadError extends Error {
  override name = 'DownloadError'
}

/** The size that the learner downloads. */
export const DOWNLOAD_BYTES = files.reduce((sum, file) => sum + file.gzipBytes, 0)

export interface WorkerFile {
  key: string
  url: string
}
export const CACHE_PREFIX = 'translator-'
export const CACHE = CACHE_PREFIX + version
export const FILES: WorkerFile[] = files.map(({ key, name }) => ({ key, url: `/translator/${version}/${name}.gz` }))

export type ToWorker = { type: 'load' } | { type: 'translate'; id: number; english: string }
export type FromWorker =
  | { type: 'progress'; bytes: number }
  | { type: 'downloaded' }
  | { type: 'ready' }
  | { type: 'translated'; id: number; japanese: string }
  | { type: 'failed'; download: boolean; message: string }
