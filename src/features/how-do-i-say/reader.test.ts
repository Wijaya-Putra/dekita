import { afterEach, describe, expect, it, vi } from 'vitest'
import { browserReader } from './reader'
import type { Sentence } from './sentence'
import * as siteReader from './siteReader'

/** Stand-in for a Worker that the test answers. */
class StandIn {
  static last: StandIn
  onmessage: ((event: { data: unknown }) => void) | null = null
  onerror: (() => void) | null = null
  postMessage = vi.fn()
  terminate = vi.fn()
  constructor() {
    StandIn.last = this
  }
}
const SENTENCE: Sentence = { japanese: '', choices: [], style: { now: null, can: false }, read: { parts: [], unsure: [] }, explanation: { parts: [], patterns: [] } }

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('The reader in a worker (issue #222)', () => {
  it('gives each answer to its own sentence', async () => {
    vi.stubGlobal('Worker', StandIn)
    const reader = browserReader()
    const first = reader.read('一。', 'one')
    const second = reader.read('二。', 'two')
    StandIn.last.onmessage!({ data: { id: 2, sentence: null } })
    StandIn.last.onmessage!({ data: { id: 1, sentence: SENTENCE } })
    expect(await first).toBe(SENTENCE)
    expect(await second).toBeNull()
  })

  it('reads in the page when the worker stops', async () => {
    vi.stubGlobal('Worker', StandIn)
    const here = vi.spyOn(siteReader, 'readHere').mockResolvedValue(SENTENCE)
    const reader = browserReader()
    const waiting = reader.read('一。', 'one')
    StandIn.last.onerror!()
    expect(await waiting).toBe(SENTENCE)
    expect(StandIn.last.terminate).toHaveBeenCalled()
    await reader.read('二。', 'two')
    expect(here).toHaveBeenCalledTimes(2)
  })
})
