import { loadSayItPatterns, type SayItPatterns } from '@/features/practice/sayItPatterns'

let patterns: SayItPatterns | null = null
let isLoading = false
const listeners = new Set<() => void>()
export const subscribePractisable = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Call it for every sentence, whatever its patterns are: the request must not tell what the sentence has. */
export function loadPractisable() {
  if (patterns || isLoading) return
  isLoading = true
  loadSayItPatterns()
    .then((found) => {
      patterns = found
      listeners.forEach((listener) => listener())
    })
    .catch(() => {}) // The page has no Practise buttons then, and the next sentence tries again.
    .finally(() => (isLoading = false))
}

/** The Grammar Patterns that Say It has questions for, or null until the site knows. */
export const practisable = () => patterns
