import type { AccentId, ButtonShape, EmailTheme, FontPairId } from './types'

/**
 * Email tokens. Values are resolved hex, never CSS variables, because email
 * clients do not support custom properties. The neutral ramp is the same
 * grey ramp as the product design system (see designsystem.md).
 */

export interface EmailPalette {
  canvas: string // area around the 600px card
  surface: string // the email card
  surfaceAlt: string // quiet panels: code boxes, image frames, order rows
  text: string
  muted: string
  subtle: string
  border: string
}

export const palettes: Record<EmailTheme, EmailPalette> = {
  light: {
    canvas: '#f6f6f6', // grey-75
    surface: '#ffffff', // grey-0
    surfaceAlt: '#f4f4f5', // grey-100
    text: '#181818', // grey-900
    muted: '#52525b', // grey-650
    subtle: '#919191', // grey-450
    border: '#e4e4e7', // grey-150
  },
  dark: {
    canvas: '#09090b', // grey-1000
    surface: '#171717', // grey-925
    surfaceAlt: '#242424', // grey-850
    text: '#fafafa', // grey-50
    muted: '#c6c6c6', // grey-300
    subtle: '#919191', // grey-450
    border: '#303030', // grey-800
  },
}

export interface Accent {
  id: AccentId
  label: string
  light: { fill: string; on: string }
  dark: { fill: string; on: string }
}

/** Muted, editorial accents. Each has a contrast-checked pair per theme. */
export const accents: Accent[] = [
  { id: 'ink', label: 'Ink', light: { fill: '#181818', on: '#fafafa' }, dark: { fill: '#fafafa', on: '#181818' } },
  { id: 'sand', label: 'Sand', light: { fill: '#8a7356', on: '#ffffff' }, dark: { fill: '#d6c6ae', on: '#181818' } },
  { id: 'clay', label: 'Clay', light: { fill: '#9a5b40', on: '#ffffff' }, dark: { fill: '#dba68b', on: '#181818' } },
  { id: 'olive', label: 'Olive', light: { fill: '#4f5a3c', on: '#ffffff' }, dark: { fill: '#b5bf9c', on: '#181818' } },
  { id: 'navy', label: 'Navy', light: { fill: '#1e2a44', on: '#ffffff' }, dark: { fill: '#a9b8d9', on: '#181818' } },
  { id: 'oxblood', label: 'Oxblood', light: { fill: '#6b1f2a', on: '#ffffff' }, dark: { fill: '#d39aa2', on: '#181818' } },
]

export const accentById = (id: AccentId) => accents.find((a) => a.id === id) ?? accents[0]

export interface FontPair {
  id: FontPairId
  label: string
  hint: string
  heading: string
  body: string
  /** Weight used for headings. Light serifs read as more premium. */
  headingWeight: number
  /** Multiplier for heading sizes (Cormorant has a small x-height). */
  headingScale: number
  /** Google Fonts stylesheet; clients that block it fall back to the stack. */
  googleHref: string | null
}

const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif"
const SERIF = "Georgia, 'Times New Roman', Times, serif"

export const fontPairs: FontPair[] = [
  {
    id: 'editorial',
    label: 'Editorial',
    hint: 'Cormorant Garamond + Helvetica',
    heading: `'Cormorant Garamond', ${SERIF}`,
    body: SANS,
    headingWeight: 500,
    headingScale: 1.18,
    googleHref: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&display=swap',
  },
  {
    id: 'modern',
    label: 'Modern',
    hint: 'Geist + Helvetica',
    heading: `'Geist', ${SANS}`,
    body: `'Geist', ${SANS}`,
    headingWeight: 500,
    headingScale: 1,
    googleHref: 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap',
  },
  {
    id: 'classic',
    label: 'Classic',
    hint: 'Fraunces + Georgia',
    heading: `'Fraunces', ${SERIF}`,
    body: SERIF,
    headingWeight: 400,
    headingScale: 1,
    googleHref: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&display=swap',
  },
  {
    id: 'websafe',
    label: 'Web-safe',
    hint: 'Helvetica / Arial only',
    heading: SANS,
    body: SANS,
    headingWeight: 600,
    headingScale: 1,
    googleHref: null,
  },
]

export const fontPairById = (id: FontPairId) => fontPairs.find((f) => f.id === id) ?? fontPairs[0]

export const buttonRadius: Record<ButtonShape, number> = { square: 0, soft: 8, pill: 999 }

/** Layout constants (px). */
export const layout = {
  width: 600,
  gutter: 48,
  gutterMobile: 24,
  gap: 12,
  get inner() {
    return this.width - this.gutter * 2
  },
}
