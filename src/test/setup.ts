import '@testing-library/jest-dom/vitest'
import { setImmediate } from 'node:timers/promises'
import { afterEach } from 'vitest'

// React frees an unmounted page only when the event loop turns. Without this, 11 tests that mount the quiz engine and never wait pass the 2 GB heap of a small computer.
afterEach(() => setImmediate())

// jsdom doesn't implement these, but Radix UI components (Select, Popover, ...) call them -
// stub them out globally rather than per-test-file, since every test that opens one needs this.
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView ??= () => {}
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.setPointerCapture ??= () => {}
  Element.prototype.releasePointerCapture ??= () => {}
}
