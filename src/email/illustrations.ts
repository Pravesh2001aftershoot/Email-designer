import { accentById, palettes } from './tokens'
import type { EmailStyle, IllustrationBackdrop, IllustrationId } from './types'

/**
 * Minimal line illustrations for emails that carry no photographs.
 *
 * Client galleries are private, so many emails should not contain the
 * pictures themselves. These drawings stand in for them: one stroke weight,
 * fills only to hide lines behind, and a single accent detail. Colours come
 * from the email's palette and accent, so every drawing follows the brand
 * kit and both themes.
 *
 * Output is an SVG string. The preview shows it as an SVG data URI; exports
 * rasterise it to PNG (`bakeForExport` in images.ts), because Gmail and
 * Outlook do not render SVG.
 */

export interface IlloColors {
  /** Lines. */
  ink: string
  /** Secondary lines (text strokes on paper, water). */
  soft: string
  /** Paper fill used to hide lines behind a shape. */
  paper: string
  accent: string
  /** Tinted circle behind the drawing. */
  wash: string
}

export const ILLUSTRATIONS: { id: IllustrationId; label: string }[] = [
  { id: 'gallery', label: 'Gallery' },
  { id: 'lock', label: 'Private access' },
  { id: 'download', label: 'Download' },
  { id: 'hourglass', label: 'Expiring' },
  { id: 'heart', label: 'Favourites' },
  { id: 'print', label: 'Framed print' },
  { id: 'album', label: 'Album' },
  { id: 'receipt', label: 'Invoice' },
  { id: 'check', label: 'Confirmed' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'camera', label: 'Camera' },
  { id: 'aperture', label: 'Aperture' },
  { id: 'envelope', label: 'Letter' },
  { id: 'star', label: 'Review' },
  { id: 'sun', label: 'Golden hour' },
  { id: 'gift', label: 'Gift' },
]

/** Rendered width in px per size; height is always 3/4 of the width. */
export const ILLO_WIDTH = { sm: 120, md: 176, lg: 240 } as const
export const ILLO_RATIO = 4 / 3

/* ───────────────────────────── colour ───────────────────────────── */

const hex = (h: string) => {
  const v = h.replace('#', '')
  const f = v.length === 3 ? v.split('').map((c) => c + c).join('') : v
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16))
}
const toHex = (rgb: number[]) => `#${rgb.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`
/** `amount` of `a` over `b`. */
export const mix = (a: string, b: string, amount: number) => {
  const A = hex(a)
  const B = hex(b)
  return toHex(A.map((v, i) => v * amount + B[i] * (1 - amount)))
}

export function illustrationColors(style: Pick<EmailStyle, 'theme' | 'accent'>, onPanel = false): IlloColors {
  const pal = palettes[style.theme]
  const acc = accentById(style.accent)[style.theme]
  const ground = onPanel ? pal.surfaceAlt : pal.surface
  return {
    ink: pal.text,
    soft: pal.subtle,
    paper: pal.surface,
    accent: acc.fill,
    wash: mix(acc.fill, ground, style.theme === 'dark' ? 0.16 : 0.1),
  }
}

/* ───────────────────────────── drawing helpers ───────────────────────────── */

const f = (n: number) => +n.toFixed(2)

/** Four-point sparkle, filled. */
const sparkle = (x: number, y: number, s: number, fill: string) =>
  `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${fill}" stroke="none"/>`

/** A small landscape photograph: frame, two peaks and a sun. */
function photo(x: number, y: number, w: number, h: number, c: IlloColors) {
  const pts = [
    [x, y + h * 0.82],
    [x + w * 0.3, y + h * 0.44],
    [x + w * 0.5, y + h * 0.66],
    [x + w * 0.68, y + h * 0.4],
    [x + w, y + h * 0.8],
  ]
  return (
    `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c.paper}"/>` +
    `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}"/>` +
    `<circle cx="${f(x + w * 0.78)}" cy="${f(y + h * 0.24)}" r="${f(Math.min(w, h) * 0.08)}" fill="${c.accent}" stroke="none"/>`
  )
}

const starPath = (cx: number, cy: number, R: number, r: number) => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rad = i % 2 ? r : R
    pts.push(`${f(cx + rad * Math.cos(a))} ${f(cy + rad * Math.sin(a))}`)
  }
  return `M${pts.join('L')}Z`
}

const heartPath = (cx: number, cy: number, s: number) =>
  `M${cx} ${f(cy + s * 0.9)}C${f(cx - s * 1.6)} ${f(cy + s * 0.05)} ${f(cx - s * 0.9)} ${f(cy - s * 1.1)} ${cx} ${f(cy - s * 0.35)}C${f(cx + s * 0.9)} ${f(cy - s * 1.1)} ${f(cx + s * 1.6)} ${f(cy + s * 0.05)} ${cx} ${f(cy + s * 0.9)}Z`

/** Aperture blades: each hexagon edge extended until it meets the barrel. */
function aperture(cx: number, cy: number, R: number, r: number) {
  const v = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 + Math.PI / 6
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  })
  return v
    .map((p, i) => {
      const q = v[(i + 1) % 6]
      const dx = q[0] - p[0]
      const dy = q[1] - p[1]
      // Solve |p + t·d − c| = R for t > 1.
      const ox = p[0] - cx
      const oy = p[1] - cy
      const A = dx * dx + dy * dy
      const B = 2 * (ox * dx + oy * dy)
      const C = ox * ox + oy * oy - R * R
      const t = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A)
      return `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(p[0] + dx * t)}" y2="${f(p[1] + dy * t)}"/>`
    })
    .join('')
}

/* ───────────────────────────── drawings ───────────────────────────── */
/* Canvas: viewBox 20 10 160 120, centred on (100, 70). */

const DRAW: Record<IllustrationId, (c: IlloColors) => string> = {
  gallery: (c) =>
    `<rect x="70" y="40" width="72" height="54" fill="${c.paper}" transform="rotate(8 106 67)"/>` +
    `<rect x="64" y="50" width="72" height="54" fill="${c.paper}"/>` +
    photo(71, 57, 58, 40, c) +
    sparkle(150, 40, 5, c.accent) +
    sparkle(54, 100, 3.5, c.accent),

  lock: (c) =>
    `<path d="M84 64V52a16 16 0 0 1 32 0v12"/>` +
    `<rect x="72" y="64" width="56" height="42" rx="6" fill="${c.paper}"/>` +
    `<circle cx="100" cy="81" r="4.5" fill="${c.accent}" stroke="none"/>` +
    `<line x1="100" y1="84" x2="100" y2="94" stroke="${c.accent}" stroke-width="3"/>` +
    sparkle(140, 44, 5, c.accent) +
    sparkle(58, 52, 3.5, c.accent),

  download: (c) =>
    photo(72, 26, 56, 40, c) +
    `<path d="M60 86v12a5 5 0 0 0 5 5h70a5 5 0 0 0 5-5V86"/>` +
    `<g stroke="${c.accent}" stroke-width="2.4"><line x1="100" y1="74" x2="100" y2="96"/><path d="M90 86l10 10 10-10"/></g>`,

  hourglass: (c) =>
    `<line x1="76" y1="34" x2="124" y2="34"/><line x1="76" y1="106" x2="124" y2="106"/>` +
    `<path d="M88 48h24L100 63Z" fill="${c.accent}" fill-opacity="0.45" stroke="none"/>` +
    `<path d="M88 106Q100 86 112 106Z" fill="${c.accent}" stroke="none"/>` +
    `<line x1="100" y1="64" x2="100" y2="94" stroke="${c.accent}" stroke-width="1.2" stroke-dasharray="2 3"/>` +
    `<path d="M84 34c0 22 16 26 16 36s-16 14-16 36M116 34c0 22-16 26-16 36s16 14 16 36"/>` +
    sparkle(138, 50, 4.5, c.accent),

  heart: (c) =>
    `<rect x="60" y="34" width="74" height="60" fill="${c.paper}"/>` +
    photo(67, 41, 60, 46, c) +
    `<path d="${heartPath(132, 92, 13)}" fill="${c.accent}" stroke="${c.paper}" stroke-width="3"/>` +
    sparkle(56, 104, 3.5, c.accent),

  print: (c) =>
    `<path d="M76 50L100 30 124 50"/><circle cx="100" cy="30" r="2.2" fill="${c.ink}" stroke="none"/>` +
    `<rect x="60" y="50" width="80" height="58" fill="${c.paper}" stroke-width="2.4"/>` +
    `<rect x="68" y="58" width="64" height="42" fill="${c.paper}" stroke="${c.soft}" stroke-width="1"/>` +
    photo(76, 64, 48, 30, c),

  album: (c) =>
    `<path d="M100 48C88 40 72 40 58 44v58c14-4 30-4 42 4Z" fill="${c.paper}"/>` +
    `<path d="M100 48c12-8 28-8 42-4v58c-14-4-30-4-42 4Z" fill="${c.paper}"/>` +
    `<g stroke="${c.soft}" stroke-width="1.2"><line x1="68" y1="62" x2="90" y2="64"/><line x1="68" y1="70" x2="90" y2="72"/><line x1="68" y1="78" x2="84" y2="79.5"/></g>` +
    photo(108, 56, 26, 22, c) +
    sparkle(146, 34, 4.5, c.accent),

  receipt: (c) =>
    `<path d="M70 30h60v74l-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4Z" fill="${c.paper}"/>` +
    `<g stroke="${c.soft}" stroke-width="1.2"><line x1="80" y1="44" x2="106" y2="44"/><line x1="80" y1="54" x2="120" y2="54"/><line x1="80" y1="62" x2="114" y2="62"/></g>` +
    `<line x1="80" y1="74" x2="120" y2="74"/>` +
    `<g stroke="${c.accent}" stroke-width="2.4"><line x1="80" y1="84" x2="94" y2="84"/><line x1="108" y1="84" x2="120" y2="84"/></g>` +
    sparkle(142, 42, 4.5, c.accent),

  check: (c) =>
    `<circle cx="100" cy="70" r="28" fill="${c.paper}"/>` +
    `<path d="M87 71l9 9 18-19" stroke="${c.accent}" stroke-width="3"/>` +
    sparkle(138, 42, 5, c.accent) +
    sparkle(62, 100, 3.5, c.accent),

  calendar: (c) => {
    const dots: string[] = []
    for (const y of [72, 84, 96])
      for (const x of [76, 88, 100, 112, 124]) {
        if (x === 112 && y === 84) continue
        dots.push(`<circle cx="${x}" cy="${y}" r="1.7" fill="${c.ink}" stroke="none"/>`)
      }
    return (
      `<rect x="62" y="42" width="76" height="64" rx="6" fill="${c.paper}"/>` +
      `<line x1="62" y1="58" x2="138" y2="58"/>` +
      `<line x1="82" y1="36" x2="82" y2="48"/><line x1="118" y1="36" x2="118" y2="48"/>` +
      dots.join('') +
      `<circle cx="112" cy="84" r="6" fill="${c.accent}" stroke="none"/>`
    )
  },

  camera: (c) =>
    `<path d="M84 52l5-9h22l5 9"/>` +
    `<rect x="68" y="46" width="9" height="6" rx="1.5"/>` +
    `<rect x="60" y="52" width="80" height="50" rx="7" fill="${c.paper}"/>` +
    `<line x1="60" y1="64" x2="85" y2="64"/><line x1="115" y1="64" x2="140" y2="64"/>` +
    `<circle cx="100" cy="77" r="17" fill="${c.paper}"/>` +
    `<circle cx="100" cy="77" r="10" fill="${c.accent}" fill-opacity="0.18"/>` +
    `<rect x="122" y="56" width="10" height="5" rx="1.5"/>` +
    sparkle(148, 40, 5, c.accent),

  aperture: (c) =>
    `<circle cx="100" cy="70" r="30" fill="${c.paper}"/>` +
    `<circle cx="100" cy="70" r="11" fill="${c.accent}" fill-opacity="0.18" stroke="none"/>` +
    aperture(100, 70, 30, 11) +
    sparkle(142, 38, 5, c.accent) +
    sparkle(58, 102, 3.5, c.accent),

  envelope: (c) =>
    `<rect x="72" y="32" width="56" height="44" fill="${c.paper}"/>` +
    `<g stroke="${c.soft}" stroke-width="1.2"><line x1="80" y1="42" x2="120" y2="42"/><line x1="80" y1="49" x2="110" y2="49"/></g>` +
    `<rect x="60" y="56" width="80" height="48" rx="3" fill="${c.paper}"/>` +
    `<path d="M60 58l40 26 40-26"/>` +
    `<circle cx="100" cy="84" r="6.5" fill="${c.accent}" stroke="${c.paper}" stroke-width="2"/>`,

  star: (c) =>
    `<path d="M60 44a6 6 0 0 1 6-6h68a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H92l-12 12V86H66a6 6 0 0 1-6-6Z" fill="${c.paper}"/>` +
    [76, 88, 100, 112, 124].map((x) => `<path d="${starPath(x, 62, 5.6, 2.4)}" fill="${c.accent}" stroke="none"/>`).join('') +
    sparkle(148, 34, 4.5, c.accent),

  sun: (c) => {
    const rays = Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI + (i + 1) * (Math.PI / 8)
      return `<line x1="${f(100 + 27 * Math.cos(a))}" y1="${f(94 + 27 * Math.sin(a))}" x2="${f(100 + 35 * Math.cos(a))}" y2="${f(94 + 35 * Math.sin(a))}"/>`
    }).join('')
    return (
      `<path d="M80 94a20 20 0 0 1 40 0Z" fill="${c.accent}" stroke="none"/>` +
      rays +
      `<line x1="52" y1="94" x2="148" y2="94"/>` +
      `<g stroke="${c.soft}" stroke-width="1.2"><line x1="70" y1="102" x2="130" y2="102"/><line x1="84" y1="109" x2="116" y2="109"/></g>` +
      `<path d="M132 46q4-4 7 0q3-4 7 0" stroke-width="1.4"/>`
    )
  },

  gift: (c) =>
    `<path d="M100 52c-6-14-22-14-18-4 2 4 10 4 18 4ZM100 52c6-14 22-14 18-4-2 4-10 4-18 4Z"/>` +
    `<rect x="66" y="64" width="68" height="42" fill="${c.paper}"/>` +
    `<rect x="62" y="52" width="76" height="14" fill="${c.paper}"/>` +
    `<rect x="96" y="52" width="8" height="54" fill="${c.accent}" stroke="none"/>` +
    sparkle(146, 40, 5, c.accent) +
    sparkle(54, 98, 3.5, c.accent),
}

export function illustrationSvg(id: IllustrationId, c: IlloColors, backdrop: IllustrationBackdrop) {
  const draw = DRAW[id] ?? DRAW.gallery
  const wash = backdrop === 'wash' ? `<circle cx="100" cy="70" r="52" fill="${c.wash}"/>` : ''
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 10 160 120" width="320" height="240">` +
    wash +
    `<g fill="none" stroke="${c.ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${draw(c)}</g>` +
    `</svg>`
  )
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
