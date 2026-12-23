import type { Metadata, Viewport } from 'next'
import { Noto_Sans_JP } from 'next/font/google'
import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import './globals.css'

// Served from this site. Only the Latin part is preloaded: the browser gets each kanji part when a page needs it.
const notoSansJp = Noto_Sans_JP({ subsets: ['latin'], variable: '--font-noto-sans-jp' })

export const metadata: Metadata = {
  title: 'Dekita',
  description: 'Practise Japanese verb and adjective conjugation.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The phone keyboard shrinks the layout, so the bottom tab bar and the quiz answer bar above it stay above the keyboard.
  interactiveWidget: 'resizes-content',
  // "only": a browser must not darken the page by itself.
  colorScheme: 'only light',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={notoSansJp.variable}>
      <body className="flex min-h-svh flex-col pb-14 md:pb-0">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  )
}
