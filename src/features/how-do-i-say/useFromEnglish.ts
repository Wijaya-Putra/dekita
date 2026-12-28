import { useMemo, useState } from 'react'
import { makeFromEnglish, type EnglishData, type FromEnglish } from './englishHelp'

const URLS = ['/how-do-i-say/phrases.json', '/how-do-i-say/real-sentences.json']

type Read = (english: string) => FromEnglish
let loaded: Read | null = null
/** Always the whole of both files, so that no request tells what the learner typed. */
async function loadFiles(): Promise<Read> {
  if (loaded) return loaded
  const [grammar, sentences] = await Promise.all(
    URLS.map(async (url) => {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.json()
    }),
  )
  return (loaded = makeFromEnglish({ ...grammar, sentences } as EnglishData))
}

export interface UseFromEnglish {
  /** Null until the learner asks and the files are here. */
  found: FromEnglish | null
  hasFailed: boolean
  /** Loads the files, or loads them again after a failure. */
  load: () => Promise<void>
}

/** What the site knows about the English of the learner. */
export function useFromEnglish(english: string): UseFromEnglish {
  const [read, setRead] = useState<Read | null>(() => loaded)
  const [hasFailed, setHasFailed] = useState(false)
  const found = useMemo(() => (read && english ? read(english) : null), [read, english])

  async function load() {
    try {
      const ready = await loadFiles()
      setRead(() => ready)
      setHasFailed(false)
    } catch {
      setHasFailed(true)
    }
  }

  return { found, hasFailed: hasFailed && !found, load }
}
