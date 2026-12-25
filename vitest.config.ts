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
    // Some tests go through every Word or Grammar Pattern: 16 s with 5 workers on a busy computer, and more under a full parallel run.
    testTimeout: 60_000,
  },
})
