/**
 * Inline links inside plain text fields.
 *
 * A link is stored in the text as `[label](url)`, the same syntax the
 * renderer turns into an `<a>`. The editor never asks people to type it:
 * they select words, press Link, and fill in a URL field. These helpers do
 * the string surgery for that, so the editor and `render.ts` share one
 * definition of what a link is.
 */

/** `[label](url)`. The label is one line with no brackets; the URL may be empty while it is being filled in. */
export const LINK_PATTERN = /\[([^\[\]\n]+)\]\(([^)\s]*)\)/g

export interface TextLink {
  label: string
  url: string
  /** Offsets of the whole `[label](url)` in the text. */
  start: number
  end: number
}

export function findLinks(text: string): TextLink[] {
  return [...text.matchAll(LINK_PATTERN)].map((m) => ({
    label: m[1],
    url: m[2],
    start: m.index!,
    end: m.index! + m[0].length,
  }))
}

/** URLs can't hold spaces or `)` in this syntax: drop spaces, encode brackets. */
export const cleanUrl = (url: string) => url.replace(/\s+/g, '').replace(/\(/g, '%28').replace(/\)/g, '%29')

export type AddLinkResult = { text: string; index: number } | { error: string }

/**
 * Turns the selected range into a link with an empty URL, or, when the
 * selection is inside a link already, points at that link instead.
 * `index` is the link's position in `findLinks()` of the returned text.
 */
export function addLink(text: string, selStart: number, selEnd: number): AddLinkResult {
  const links = findLinks(text)
  const lo = Math.min(selStart, selEnd)
  const hi = Math.max(selStart, selEnd)

  const inside = links.findIndex((l) => lo >= l.start && hi <= l.end && (lo < l.end || lo === hi))
  if (inside !== -1) return { text, index: inside }

  // Trim surrounding spaces so "  View gallery " links just the words.
  let a = lo
  let b = hi
  while (a < b && /\s/.test(text[a])) a++
  while (b > a && /\s/.test(text[b - 1])) b--
  if (a === b) return { error: 'Select the words you want to link, then press Link.' }

  if (links.some((l) => a < l.end && b > l.start)) return { error: 'The selection overlaps a link. Remove that link first.' }
  const label = text.slice(a, b)
  if (/[\[\]]/.test(label)) return { error: 'Links can’t contain [ or ] characters.' }
  if (/\n/.test(label)) return { error: 'A link must fit on one line.' }

  const next = `${text.slice(0, a)}[${label}]()${text.slice(b)}`
  return { text: next, index: links.filter((l) => l.start < a).length }
}

export function setLinkUrl(text: string, link: TextLink, url: string) {
  return `${text.slice(0, link.start)}[${link.label}](${cleanUrl(url)})${text.slice(link.end)}`
}

/** Removes the link but keeps its words. */
export function removeLink(text: string, link: TextLink) {
  return text.slice(0, link.start) + link.label + text.slice(link.end)
}
