'use client'
import { useSyncExternalStore, type ReactNode } from 'react'

const subscribe = () => () => {}

/** Renders its children only in the browser: they read localStorage while they render, which the static build cannot do. The HTML has the fallback. */
export function ClientOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const isBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  return isBrowser ? children : fallback
}
