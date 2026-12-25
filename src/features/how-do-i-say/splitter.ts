/** Splits a Japanese text into words. This is the one place that knows how, so that another splitter can take its place (docs/research/translator-and-splitter-trial.md). */
export type Splitter = (text: string) => string[]

/** The splitter that the browser has. Its cuts differ between browsers and can be wrong: Words and Forms must confirm them. */
export const browserSplitter: Splitter = (text) =>
  // Without it, a cut between two kinds of letters is the best there is.
  typeof Intl.Segmenter === 'function'
    ? [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)].map(({ segment }) => segment)
    : (text.match(/\p{sc=Han}+|\p{sc=Hiragana}+|[\p{sc=Katakana}ー]+|./gsu) ?? [])
