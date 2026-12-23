import type { ReactNode } from 'react'
import { ModePicker } from './ModePicker'
import type { Mode } from './modes'

/** The heading and the modes of the Practice setup. The server sends them, and the loaded setup puts its options below the same frame. */
export function SetupFrame({ mode, onMode, children }: { mode: Mode | null; onMode: (mode: Mode) => void; children: ReactNode }) {
  return (
    // On a wide screen always higher than the window, so that no scrollbar comes or goes and moves the page. On a phone the options fill the rest, so that the session bar sits at the bottom.
    <main className="mx-auto flex min-h-[calc(100svh-var(--header-height)-var(--tab-bar-height))] w-full max-w-page flex-col px-4 pt-5 md:block md:min-h-svh md:px-6 md:pt-8 md:pb-16">
      {/* It gets the focus after "New session". Not a control, so it shows no focus ring. */}
      <h1 tabIndex={-1} className="text-34 mb-5 leading-[1.3] font-black outline-none">Practice</h1>
      <ModePicker mode={mode} onMode={onMode} />
      {children}
    </main>
  )
}
