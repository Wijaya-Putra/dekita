import createMDX from '@next/mdx'
import type { NextConfig } from 'next'

// No static export: the Dictionary renders rare Words on demand with ISR (docs/adr/0004-isr-on-vercel.md).
const nextConfig: NextConfig = {
  // The /guide pages moved to /forms (issue #93), Study became /resources (issue #94) and Progress was removed (issue #115); old links and bookmarks must still work.
  redirects: async () => [
    { source: '/guide', destination: '/forms', permanent: true },
    { source: '/guide/:slug', destination: '/forms/:slug', permanent: true },
    { source: '/study', destination: '/resources', permanent: true },
    { source: '/progress', destination: '/practice', permanent: true },
  ],
  // The translator of How do I say…?: its folder name is its version, so a file never changes.
  headers: async () => [{ source: '/translator/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }],
}

// The Guides, the Form page prose and the Grammar Patterns are MDX in content/. A Grammar Pattern keeps its fields in YAML frontmatter, which the page must not render.
export default createMDX({ options: { remarkPlugins: ['remark-frontmatter'] } })(nextConfig)
