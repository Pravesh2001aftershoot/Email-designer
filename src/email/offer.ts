import type { OfferBlock } from './types'

/** Plain-language helpers for offer blocks, shared by the renderer and the editor. */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Parses YYYY-MM-DD without touching time zones. */
function parse(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null
  return { y, m: mo - 1, d }
}

/** "1 December 2026" */
export function formatDate(iso: string) {
  const p = parse(iso)
  return p ? `${p.d} ${MONTHS[p.m]} ${p.y}` : ''
}

/** "27 November – 1 December 2026", "27 – 30 November 2026", across years in full. */
function formatRange(a: string, b: string) {
  const s = parse(a)
  const e = parse(b)
  if (!s || !e) return ''
  if (s.y !== e.y) return `${formatDate(a)} – ${formatDate(b)}`
  if (s.m !== e.m) return `${s.d} ${MONTHS[s.m]} – ${e.d} ${MONTHS[e.m]} ${e.y}`
  if (s.d !== e.d) return `${s.d} – ${e.d} ${MONTHS[e.m]} ${e.y}`
  return formatDate(b)
}

/** The validity line under an offer, or '' when it has none. */
export function validityText(o: Pick<OfferBlock, 'validity' | 'startsOn' | 'endsOn' | 'duration' | 'durationUnit'>) {
  if (o.validity === 'duration') {
    const n = Math.max(1, Math.round(o.duration || 0))
    const unit = o.durationUnit === 'hours' ? (n === 1 ? 'hour' : 'hours') : n === 1 ? 'day' : 'days'
    return `Valid for ${n} ${unit}`
  }
  if (o.validity === 'dates') {
    const start = formatDate(o.startsOn)
    const end = formatDate(o.endsOn)
    if (start && end) {
      const range = formatRange(o.startsOn, o.endsOn)
      return o.startsOn === o.endsOn ? `Valid on ${range}` : `Valid ${range}`
    }
    if (end) return `Valid until ${end}`
    if (start) return `Starts ${start}`
  }
  return ''
}

/** True when the end date is before the start date. */
export const datesInverted = (o: Pick<OfferBlock, 'startsOn' | 'endsOn'>) =>
  !!parse(o.startsOn) && !!parse(o.endsOn) && o.startsOn > o.endsOn
