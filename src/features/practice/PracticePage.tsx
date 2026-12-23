'use client'
import { useSearchParams } from 'next/navigation'
import { lazy, Suspense, useState } from 'react'
import { ClientOnly } from '@/components/layout/ClientOnly'
import { openingMode, type Mode } from './modes'
import { SetupFrame } from './SetupFrame'

// The quiz code holds all the Words and rules, so it loads after the page.
const PracticeApp = lazy(() => import('./PracticeApp').then((m) => ({ default: m.PracticeApp })))

/** The setup until its options are there. As high as the screen, so that no scrollbar appears later and moves the page. */
function SetupLoading({ mode, onMode }: { mode: Mode | null; onMode: (mode: Mode) => void }) {
  return (
    <SetupFrame mode={mode} onMode={onMode}>
      <p role="status" className="text-muted-foreground min-h-svh pt-8">
        Loading the options…
      </p>
    </SetupFrame>
  )
}

function Practice() {
  const search = useSearchParams().toString()
  const [linkedOrSaved] = useState(() => openingMode(search))
  // The learner can already pick a mode while the quiz code loads.
  const [picked, setPicked] = useState<Mode | null>(null)
  return (
    <Suspense fallback={<SetupLoading mode={picked ?? linkedOrSaved} onMode={setPicked} />}>
      <PracticeApp search={search} picked={picked} />
    </Suspense>
  )
}

/** /practice. The server sends the heading and the modes, with none selected: only the browser knows the link's query and the saved mode. */
export function PracticePage() {
  return (
    <ClientOnly fallback={<SetupLoading mode={null} onMode={() => {}} />}>
      <Practice />
    </ClientOnly>
  )
}
