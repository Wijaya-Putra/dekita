/** Structured data for search engines. */
export function JsonLd({ data }: { data: object }) {
  // "<" becomes an escape, so that no text from the data can end the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
