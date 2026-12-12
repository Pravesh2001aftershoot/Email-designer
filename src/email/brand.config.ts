import type { Brand, EmailStyle, Row } from './types'

/**
 * Brand kit configuration: the single place to maintain defaults.
 *
 * Every template starts from these values. A user can still change the kit
 * on the dashboard (Brand kit) and anything per email. Once a user has
 * saved their own kit in the browser, that saved kit wins over these
 * defaults; clear `ed:brand-kit:v1` from localStorage to see changes here.
 *
 * Templates must stay brand-neutral: no studio name, colour or font is
 * hard-coded in templates.ts. Everything visual comes from here.
 */

export interface BrandKit {
  brand: Brand
  style: EmailStyle
}

export const DEFAULT_KIT: BrandKit = {
  brand: {
    name: 'Fern & Field Studio',
    showLogo: true,
    logo: null,
    logoHeight: 28,
  },
  style: {
    theme: 'light',
    // ink | sand | clay | olive | navy | oxblood (see tokens.ts)
    accent: 'sand',
    // editorial | modern | classic | websafe (see tokens.ts)
    fonts: 'editorial',
    // square | soft | pill
    buttonShape: 'square',
  },
}

/** Studio details used by every footer. */
export const STUDIO = {
  links: [
    { label: 'Instagram', value: 'https://instagram.com' },
    { label: 'Portfolio', value: 'https://example.com' },
    { label: 'Contact', value: 'mailto:hello@example.com' },
  ] satisfies Row[],
  address: '48 Alder Street, Portland, OR 97205',
  /** Footer note on emails about a client's own gallery, booking or order. */
  serviceNote: 'You are receiving this email because you have a gallery or booking with us.',
  /** Footer note on marketing emails (these also show unsubscribe links). */
  marketingNote: 'You are receiving this email because you are a past or current client.',
}
