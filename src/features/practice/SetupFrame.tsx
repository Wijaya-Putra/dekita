import type { ReactNode } from 'react'
import { ModePicker } from './ModePicker'
import type { Mode } from './modes'

/** The heading and the modes of the Practice setup. The server sends them, and the loaded setup puts its options below the same frame. */
export function SetupFrame({ mode, onMode, children }: { mode: Mode | null; onMode: (mode: Mode) => void; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-page px-4 pt-5 md:px-6 md:pt-8 md:pb-16">
      <h1 className="text-34 mb-5 leading-[1.3] font-black">Practice</h1>
      <ModePicker mode={mode} onMode={onMode} />
      {children}
    </main>
  )
}
