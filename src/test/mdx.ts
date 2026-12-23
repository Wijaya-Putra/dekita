import { readFileSync } from 'node:fs'
import path from 'node:path'
import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'
import { useMDXComponents } from '@/mdx-components'

/** The module that Next.js makes from an MDX file in content/, for vi.mock: Vitest has no MDX compiler. */
export const loadMdx = (file: string) => evaluate(readFileSync(path.join('content', file), 'utf8'), { ...runtime, useMDXComponents })
