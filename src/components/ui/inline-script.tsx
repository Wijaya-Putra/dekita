/** A script that runs while the browser reads the HTML, before the first paint. The two types are from "Preventing flash before hydration" in the Next.js docs: React warns about a script that it renders in the browser. */
export function InlineScript({ code }: { code: string }) {
  return <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />
}
