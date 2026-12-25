'use client'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="hover:text-foreground underline underline-offset-4" target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

export function Footer() {
  // The credits stay on every other page; /practice gets the whole screen (the quiz answer bar sits at the bottom).
  if (usePathname() === '/practice') return null
  return (
    <footer className="text-muted-foreground mt-16 border-t text-sm">
      {/* <details>, not a menu of our own: the credits stay in the HTML and in the page search while they are folded. */}
      <details className="max-w-page mx-auto px-4 py-2.5 md:px-6">
        <summary className="cursor-pointer leading-11 font-semibold">Credits and licences</summary>
        <ul className="space-y-2 pb-5">
          <li>
            Forked from <A href="https://github.com/LandonJPGinn/jp-verb-quiz">LanDon&apos;s extended version</A>, itself a fork of{' '}
            <A href="https://github.com/wkdonc/wkdonc.github.io">Don&apos;s Japanese Conjugation Drill</A>.
          </li>
          <li>
            Words, nouns and adverbs, with their readings and meanings: <A href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project">JMdict</A>, the property of the{' '}
            <A href="https://www.edrdg.org/">Electronic Dictionary Research and Development Group</A>, used under its{' '}
            <A href="https://www.edrdg.org/edrdg/licence.html">licence</A> (CC BY-SA 4.0).
          </li>
          <li>Kanji readings and parts in the JLPT Drill: KANJIDIC2 and KRADFILE, the property of the same Group, under the same licence.</li>
          <li>
            Example Sentences: <A href="https://tatoeba.org/">Tatoeba</A>, under <A href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</A>.
          </li>
          <li>
            JLPT Levels of Words: <A href="https://www.tanos.co.uk/jlpt/">Jonathan Waller&apos;s JLPT lists</A> (CC BY), through{' '}
            <A href="https://github.com/evanclan/OpenJLPT">OpenJLPT</A>.
          </li>
          <li>
            Grammar Patterns: based on <A href="https://github.com/evanclan/OpenJLPT">OpenJLPT</A>, under{' '}
            <A href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</A>.
          </li>
          <li>
            Translator of How do I say…?: <A href="https://github.com/mozilla/translations">Mozilla&apos;s English-to-Japanese model and its engine, Bergamot</A>, under the{' '}
            <A href="https://www.mozilla.org/MPL/2.0/">Mozilla Public License 2.0</A>.
          </li>
          <li>
            Interface components: <A href="https://ui.shadcn.com/">shadcn/ui</A>.
          </li>
        </ul>
      </details>
    </footer>
  )
}
