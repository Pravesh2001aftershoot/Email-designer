import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { addLink, findLinks, removeLink, setLinkUrl } from '../email/links'
import { Icon } from './ui/icons'
import { IconButton } from './ui/primitives'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
export const LINK_SHORTCUT = isMac ? '⌘K' : 'Ctrl+K'

type TextEl = HTMLInputElement & HTMLTextAreaElement

/**
 * Link editing for one text value, stored as `[label](url)` in the text.
 *
 * `makeLink()` turns the selection in `inputRef` into a link and focuses
 * its URL field; `panel` is the list of URL fields (one per link) plus any
 * warnings, to render under the input. Pass `onKeyDown` to the input for
 * the ⌘K / Ctrl+K shortcut.
 */
export function useLinks(value: string, onChange: (v: string) => void) {
  const inputRef = useRef<TextEl>(null)
  const urlRefs = useRef<(HTMLInputElement | null)[]>([])
  const [error, setError] = useState<string | null>(null)
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const links = findLinks(value)

  // Focus the URL field of a link once it has rendered.
  useEffect(() => {
    if (focusIndex === null) return
    urlRefs.current[focusIndex]?.focus()
    setFocusIndex(null)
  }, [focusIndex])

  // A stale "select some words" message shouldn't outlive the edit that fixed it.
  useEffect(() => setError(null), [value])

  const makeLink = () => {
    const el = inputRef.current
    if (!el) return
    const result = addLink(value, el.selectionStart ?? 0, el.selectionEnd ?? 0)
    if ('error' in result) {
      setError(result.error)
      el.focus()
      return
    }
    if (result.text !== value) onChange(result.text)
    setFocusIndex(result.index)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      makeLink()
    }
  }

  // Back to the text after the URL is done (Enter) or abandoned (Escape).
  const onUrlKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault()
      inputRef.current?.focus()
    }
  }

  const missing = links.filter((l) => !l.url).length
  const panel = (
    <>
      {error && (
        <span className="field__hint field__hint--warn" role="status">
          {error}
        </span>
      )}
      {links.length > 0 && (
        <div className="link-list" aria-label="Links in this text">
          {links.map((l, i) => (
            <div className="link-row" key={`${l.start}-${l.label}`}>
              <span className="link-row__label" title={l.label}>
                <Icon.Link size={13} />
                <span>{l.label}</span>
              </span>
              <input
                ref={(el) => {
                  urlRefs.current[i] = el
                }}
                className={`input input--sm${l.url ? '' : ' input--warn'}`}
                value={l.url}
                placeholder="https://…"
                aria-label={`Link URL for “${l.label}”`}
                inputMode="url"
                spellCheck={false}
                onKeyDown={onUrlKeyDown}
                onChange={(e) => onChange(setLinkUrl(value, l, e.target.value))}
              />
              <IconButton label={`Remove link from “${l.label}”`} size="sm" onClick={() => onChange(removeLink(value, l))}>
                <Icon.Unlink size={14} />
              </IconButton>
            </div>
          ))}
        </div>
      )}
      {missing > 0 && <span className="field__hint field__hint--warn">{missing === 1 ? 'Add a URL for the link.' : `Add URLs for ${missing} links.`}</span>}
    </>
  )

  return { inputRef, onKeyDown, makeLink, panel }
}

/** Props for a button that acts on a text selection without stealing it. */
export const keepSelection = { onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() }

/**
 * A text field whose words can be turned into links.
 *
 * Select words, press Link (or ⌘K / Ctrl+K): the words become a link and a
 * URL field for it opens below, focused. Every link in the text gets its own
 * row there, so its destination can be changed or the link removed without
 * touching the `[label](url)` syntax it is stored as.
 *
 * Not built on `Field`: that wraps its content in a <label>, and a button
 * inside a label would be pressed by clicks on the label text.
 */
export function LinkableText({
  label,
  hint,
  value,
  onChange,
  multiline,
  rows = 3,
  placeholder,
}: {
  label?: ReactNode
  hint?: ReactNode
  value: string
  onChange: (v: string) => void
  multiline?: boolean
  rows?: number
  placeholder?: string
}) {
  const id = useId()
  const { inputRef, onKeyDown, makeLink, panel } = useLinks(value, onChange)
  const common = {
    id,
    ref: inputRef,
    value,
    placeholder,
    onKeyDown,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  }

  return (
    <div className="field">
      <div className="field__head">
        {label && (
          <label htmlFor={id} className="field__label">
            {label}
          </label>
        )}
        <button type="button" className="link-btn" title={`Make the selected words a link (${LINK_SHORTCUT})`} {...keepSelection} onClick={makeLink}>
          <Icon.Link size={13} /> Link
        </button>
      </div>
      {multiline ? <textarea className="input input--area" rows={rows} {...common} /> : <input className="input" {...common} />}
      {panel}
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  )
}
