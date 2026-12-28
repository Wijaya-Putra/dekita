/** 64 parts were 198 KB (gzip) for the median Say It sentence, and 256 are 61 KB. */
export const PARTS = 256

/** The file of data/nouns/ that has the spellings with this first character. scripts/build-nouns.mjs and nouns.ts share it. */
export const nounPart = (text: string): number => text.codePointAt(0)! % PARTS
