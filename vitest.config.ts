import { availableParallelism, totalmem } from 'node:os'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Tests only: Next.js builds the app. scripts/build-sentences.mjs also loads the engine through this config.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@/data', replacement: path.resolve(import.meta.dirname, './data') },
      { find: '@', replacement: path.resolve(import.meta.dirname, './src') },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // From Node 25, Node has its own localStorage, which hides the one of jsdom.
    execArgv: ['--no-experimental-webstorage'],
    // A worker grows to about 2 GB; with one worker per core a computer can run out of memory, and tests then run out of time.
    maxWorkers: Math.max(1, Math.min(availableParallelism() - 1, Math.floor(totalmem() / 2 ** 31))),
    // Some tests go through every Word or Grammar Pattern: up to 16 s with 5 workers, and far more on a busy computer.
    testTimeout: 120_000,
  },
})
