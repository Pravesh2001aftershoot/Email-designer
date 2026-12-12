import { uid } from './blocks'
import type { Brand, EmailDoc, EmailStyle, Template } from './types'

/** Brand kit: set once on the dashboard, applied to every new email. */
export interface BrandKit {
  brand: Brand
  style: EmailStyle
}

export const DEFAULT_KIT: BrandKit = {
  brand: { name: 'Maison Atelier', showLogo: true, logo: null, logoHeight: 28 },
  style: { theme: 'light', accent: 'ink', fonts: 'editorial', buttonShape: 'square' },
}

/**
 * Instantiate a template. Template style suggestions apply first, then the
 * user's kit wins for brand/fonts, and `overrides` (e.g. the dashboard's
 * light/dark preview toggle) win last.
 */
export function createDoc(t: Template, kit: BrandKit, overrides: Partial<EmailStyle> = {}): EmailDoc {
  return {
    id: uid(),
    templateId: t.id,
    name: t.name,
    purpose: t.purpose,
    subject: t.subject,
    preheader: t.preheader,
    style: { ...kit.style, ...pickTemplateStyle(t, kit), ...overrides },
    brand: structuredClone(kit.brand),
    blocks: t.blocks(),
    updatedAt: Date.now(),
  }
}

/** A template's own accent/theme suggestion is used only while the kit is on defaults. */
function pickTemplateStyle(t: Template, kit: BrandKit): Partial<EmailStyle> {
  const s = t.style ?? {}
  const out: Partial<EmailStyle> = {}
  if (s.accent && kit.style.accent === DEFAULT_KIT.style.accent) out.accent = s.accent
  if (s.fonts && kit.style.fonts === DEFAULT_KIT.style.fonts) out.fonts = s.fonts
  if (s.theme) out.theme = s.theme
  return out
}
