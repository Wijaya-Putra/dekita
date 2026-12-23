/** The furigana in an element, each with the text under it, such as 成=な. */
export const furigana = (element: Element) => [...element.querySelectorAll('ruby')].map((r) => `${r.firstChild!.textContent}=${r.querySelector('rt')!.textContent}`)
