import type { MDXComponents } from 'mdx/types'

/** Next.js needs this file for MDX. It has no styles: GuideProse gives each page the look of its Markdown. */
export const useMDXComponents = (): MDXComponents => ({})
