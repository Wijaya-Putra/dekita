import type { MDXComponents } from 'mdx/types'
import Link from 'next/link'

// The prose of the Guides and the Form pages has no typography plugin, so each element gets its style here.
const components: MDXComponents = {
  h2: (props) => <h2 className="pt-2 text-xl font-semibold" {...props} />,
  p: (props) => <p className="leading-7" {...props} />,
  ul: (props) => <ul className="list-disc space-y-1 pl-6" {...props} />,
  ol: (props) => <ol className="list-decimal space-y-1 pl-6" {...props} />,
  code: (props) => <code className="bg-muted rounded-sm px-1 text-sm" {...props} />,
  a: ({ href = '', ...props }) => <Link href={href} className="underline underline-offset-4" {...props} />,
}

export function useMDXComponents(): MDXComponents {
  return components
}
