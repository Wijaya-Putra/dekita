// @vitest-environment node
import { createHash } from 'node:crypto'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync, gzipSync, zstdCompressSync } from 'node:zlib'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fetchTranslatorFiles } from './translator-files.mjs'

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const MODEL = Buffer.from('the model '.repeat(200))
const PACKED = zstdCompressSync(MODEL)
const model = { name: 'model.bin', url: 'https://mozilla.example/model.zst', packedSha256: hash(PACKED), sha256: hash(MODEL), gzipBytes: gzipSync(MODEL, { level: 9 }).length }

let folder
beforeEach(async () => (folder = await mkdtemp(join(tmpdir(), 'translator-'))))
afterEach(() => rm(folder, { recursive: true }))

describe('fetchTranslatorFiles (issue #221)', () => {
  it('stores the unpacked content as gzip, and does not fetch a file that is already right', async () => {
    const asked = []
    const get = async (url) => (asked.push(url), PACKED)
    expect(await fetchTranslatorFiles([model], folder, get)).toEqual(['model.bin'])
    expect(gunzipSync(await readFile(join(folder, 'model.bin.gz')))).toEqual(MODEL)
    expect(await fetchTranslatorFiles([model], folder, get)).toEqual([])
    expect(asked).toEqual([model.url])
  })

  it('fetches a damaged file again', async () => {
    await writeFile(join(folder, 'model.bin.gz'), 'half a file')
    expect(await fetchTranslatorFiles([model], folder, async () => PACKED)).toEqual(['model.bin'])
    expect(gunzipSync(await readFile(join(folder, 'model.bin.gz')))).toEqual(MODEL)
  })

  it('stops when the packed file or its content has another hash, and stores nothing', async () => {
    await expect(fetchTranslatorFiles([model], folder, async () => zstdCompressSync(Buffer.from('other')))).rejects.toThrow('model.bin (packed) has the wrong SHA-256')
    await expect(fetchTranslatorFiles([{ ...model, sha256: hash('other') }], folder, async () => PACKED)).rejects.toThrow('model.bin has the wrong SHA-256')
    expect(await readdir(folder)).toEqual([])
  })

  it('stops when the size that the page tells is no longer true', async () => {
    await expect(fetchTranslatorFiles([{ ...model, gzipBytes: 9999 }], folder, async () => PACKED)).rejects.toThrow('translatorFiles.json says 9999')
  })
})
