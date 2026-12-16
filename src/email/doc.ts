import { cloneBlock, uid } from './blocks'
import { DEFAULT_KIT, type BrandKit } from './brand.config'
import type { EmailDoc, EmailStyle, SavedTemplate, Template } from './types'

/** Brand kit: set once on the dashboard, applied to every new email. Defaults live in brand.config.ts. */
export { DEFAULT_KIT, type BrandKit }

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
    trigger: t.trigger,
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

/** Saves an email as a reusable template. Saving again with the same `id` replaces it. */
export function toSavedTemplate(doc: EmailDoc, name: string, description: string, id = uid()): SavedTemplate {
  return { id, name, description, doc: structuredClone(doc), updatedAt: Date.now() }
}

/**
 * A new email from a saved template: everything as it was saved (style,
 * brand, blocks, subject), with fresh ids so it never overwrites the
 * template or another draft.
 */
export function docFromSaved(t: SavedTemplate): EmailDoc {
  const src = structuredClone(t.doc)
  return {
    ...src,
    id: uid(),
    templateId: `saved:${t.id}`,
    name: t.name,
    blocks: src.blocks.map((b) => cloneBlock(b)),
    updatedAt: Date.now(),
  }
}
