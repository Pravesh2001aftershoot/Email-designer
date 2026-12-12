import { ISO_ART, ISO_VIEWBOX } from './illustrations.generated'
import { isoCss } from './iso-style'
import { accentById, palettes } from './tokens'
import type { EmailStyle, IllustrationBackdrop, IllustrationId } from './types'

/**
 * Isometric illustrations for emails that carry no photographs.
 *
 * Client galleries are private, so many emails should not contain the
 * pictures themselves. Each email instead leads with a small, detailed
 * drawing of what it announces: a packed parcel for an order, a receipt
 * printer for an invoice, an hourglass for an expiring gallery.
 *
 * The drawings are built ahead of time with the Anatomy kit
 * (scripts/illustrations, output in illustrations.generated.ts) and carry
 * only classes. Colours come from the email's palette and accent at render
 * time (iso-style.ts), so every drawing follows the brand kit and both
 * themes; the one part to look at takes the accent.
 *
 * Output is an SVG string. The preview shows it as an SVG data URI; exports
 * rasterise it to PNG (`bakeForExport` in images.ts), because Gmail and
 * Outlook do not render SVG.
 */

export interface IlloColors {
  /** Lines. */
  ink: string
  /** Fill of every solid. */
  paper: string
  accent: string
  dark: boolean
}

const ART: Record<IllustrationId, { label: string; alt: string; body: string }> = ISO_ART

export const ILLUSTRATIONS: { id: IllustrationId; label: string }[] = (Object.keys(ART) as IllustrationId[]).map((id) => ({
  id,
  label: ART[id].label,
}))

/** Names used before the isometric set, kept so saved drafts still render. */
const LEGACY: Record<string, IllustrationId> = {
  gallery: 'gallery-delivered',
  lock: 'private-gallery-access',
  download: 'download-ready',
  hourglass: 'gallery-expiring',
  heart: 'selections-received',
  print: 'print-order',
  album: 'anniversary',
  receipt: 'session-invoice',
  check: 'session-booked',
  calendar: 'session-prep',
  camera: 'studio-news',
  aperture: 'sneak-peek',
  envelope: 'welcome-client',
  star: 'review-request',
  sun: 'mini-sessions',
  gift: 'gift-card',
}

export const resolveIllustration = (id: string): IllustrationId =>
  id in ART ? (id as IllustrationId) : (LEGACY[id] ?? 'gallery-delivered')

/** Rendered width in px per size; height is always 3/4 of the width. */
export const ILLO_WIDTH = { sm: 200, md: 300, lg: 420 } as const
export const ILLO_RATIO = 4 / 3

export function illustrationColors(style: Pick<EmailStyle, 'theme' | 'accent'>, _onPanel = false): IlloColors {
  const pal = palettes[style.theme]
  const acc = accentById(style.accent)[style.theme]
  return { ink: pal.text, paper: pal.surface, accent: acc.fill, dark: style.theme === 'dark' }
}

export function illustrationSvg(id: IllustrationId | string, c: IlloColors, backdrop: IllustrationBackdrop) {
  const art = ART[resolveIllustration(id)]
  const wash = backdrop === 'wash' ? `<ellipse class="iso-wash" cx="200" cy="158" rx="150" ry="118"/>` : ''
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ISO_VIEWBOX}" width="800" height="600">` +
    `<style>${isoCss(c)}</style>` +
    wash +
    art.body +
    `</svg>`
  )
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
