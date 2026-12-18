import { templates } from './templates'
import type { Purpose, Template } from './types'

/**
 * Matches a free-text brief ("wedding gallery is ready",
 * "autumn mini sessions in the park") to a purpose and a ranked template list.
 * Deterministic keyword scoring: fast, offline and explainable.
 */

/**
 * Key order breaks ties: the first purpose with the top score wins, so the
 * narrower categories (migration, automation, campaign) sit before the broad ones they
 * overlap with ("gallery expires" is an automation, not a delivery;
 * "Black Friday sale" is a campaign, not a generic promotion).
 */
const PURPOSE_WORDS: Record<Purpose, string[]> = {
  migration: ['migration', 'migrate', 'migrating', 'migrated', 'move galleries', 'moving galleries', 'move my galleries', 'previous platform', 'old platform', 'import', 'importing', 'switching platform', 'switch platform'],
  automation: ['automation', 'automated', 'automatic', 'trigger', 'expiring', 'expire', 'expires', 'expiry', 'archive', 'closes', 'last day', 'gallery live', 'is live', 'goes live', 'published', 'early bird', 'early', 'sale is live', 'sale starts', 'sale ends', 'ends soon', 'ending', 'last chance', 'cart', 'abandoned', 'left in'],
  transactional: ['gallery', 'delivered', 'delivery', 'ready', 'download', 'password', 'private', 'pin', 'access', 'proofing', 'favourites', 'favorites', 'selections', 'order', 'purchase', 'purchased', 'digital', 'invoice', 'payment', 'balance', 'retainer', 'receipt', 'booking', 'booked', 'confirm', 'confirmation', 'contract'],
  communication: ['welcome', 'reminder', 'prepare', 'what to wear', 'sneak peek', 'preview', 'first look', 'review', 'testimonial', 'feedback', 'thank', 'thanks', 'anniversary', 'news', 'announcement', 'newsletter', 'update', 'dates', 'availability'],
  campaign: ['campaign', 'black friday', 'cyber monday', 'festive', 'holiday', 'holidays', 'christmas', 'thanksgiving', 'new year', 'easter', 'diwali', 'valentine', 'mother', 'mothers day', 'mum', 'mom', 'father', 'fathers day', 'dad', 'order by', 'deadline', 'seasonal sale'],
  promotional: ['sale', 'discount', 'off', 'offer', 'promo', 'coupon', 'code', 'mini', 'minis', 'mini session', 'gift', 'gift card', 'voucher', 'referral', 'refer', 'rebook', 'win back', 'come back', '%'],
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9%\s-]/g, ' ')

const has = (text: string, word: string) =>
  word.includes(' ') || word === '%' ? text.includes(word) : new RegExp(`\\b${word}`).test(text)

export function classifyPurpose(brief: string): Purpose | null {
  const t = norm(brief)
  if (!t.trim()) return null
  let best: Purpose | null = null
  let bestScore = 0
  for (const p of Object.keys(PURPOSE_WORDS) as Purpose[]) {
    const score = PURPOSE_WORDS[p].reduce((a, w) => a + (has(t, w) ? 1 : 0), 0)
    if (score > bestScore) {
      bestScore = score
      best = p
    }
  }
  return best
}

export function scoreTemplate(t: Template, brief: string, purpose: Purpose | null) {
  const text = norm(brief)
  let score = 0
  for (const tag of t.tags) if (has(text, tag)) score += tag.includes(' ') ? 3 : 2
  if (has(text, t.name.toLowerCase())) score += 3
  if (purpose && t.purpose === purpose) score += 1.5
  return score
}

/** Templates ordered by relevance to the brief; ties keep catalogue order. */
export function rankTemplates(brief: string): { purpose: Purpose | null; ranked: Template[]; matches: Set<string> } {
  const purpose = classifyPurpose(brief)
  if (!brief.trim()) return { purpose: null, ranked: templates, matches: new Set() }
  const scored = templates.map((t, i) => ({ t, i, s: scoreTemplate(t, brief, purpose) }))
  scored.sort((a, b) => b.s - a.s || a.i - b.i)
  const top = scored[0]?.s ?? 0
  const matches = new Set(scored.filter((x) => x.s > 1.5 && x.s >= top * 0.5).map((x) => x.t.id))
  return { purpose, ranked: scored.map((x) => x.t), matches }
}
