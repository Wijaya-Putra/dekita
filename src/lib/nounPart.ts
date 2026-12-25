export const PARTS = 64

/** The file of data/nouns/ that has the spellings with this first character. scripts/build-nouns.mjs and nouns.ts share it. */
export const nounPart = (text: string): number => text.codePointAt(0)! % PARTS
