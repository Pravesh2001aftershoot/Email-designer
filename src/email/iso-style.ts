/**
 * Colours for the isometric illustrations (see illustrations.generated.ts).
 *
 * The drawings are built with the Anatomy kit (scripts/illustrations), which
 * paints with a fixed set of classes: four side shades, a lighter top, line
 * tones from `hi` to `faint`, and one `lit` part. Here those classes get
 * colours from the email's own palette and brand accent, so every drawing
 * follows the brand kit and both themes. The lit part (the one thing the
 * reader should look at) takes the accent.
 *
 * This file has no imports so the Node build script can load it directly.
 */

export interface IsoInk {
  /** Email text colour: lines are mixed from it. */
  ink: string
  /** Email card colour: solids are filled with it. */
  paper: string
  /** Brand accent: the lit part. */
  accent: string
  dark: boolean
}

const hex = (h: string) => {
  const v = h.replace('#', '')
  const f = v.length === 3 ? v.split('').map((c) => c + c).join('') : v
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16))
}
const toHex = (rgb: number[]) => `#${rgb.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('')}`
/** `amount` of `a` over `b`. */
const mix = (a: string, b: string, amount: number) => {
  const A = hex(a)
  const B = hex(b)
  return toHex(A.map((v, i) => v * amount + B[i] * (1 - amount)))
}

/** Stroke width in viewBox units (the art is 400 × 300). */
export const ISO_STROKE = 0.9

export function isoCss({ ink, paper, accent, dark }: IsoInk): string {
  const shade = dark
    ? [mix('#000000', paper, 0.42), mix('#000000', paper, 0.3), mix('#000000', paper, 0.18), mix('#000000', paper, 0.06)]
    : [mix(ink, paper, 0.15), mix(ink, paper, 0.105), mix(ink, paper, 0.07), mix(ink, paper, 0.035)]
  const top = dark ? mix(ink, paper, 0.05) : paper
  const face = dark ? mix(ink, paper, 0.035) : paper
  const tone = dark
    ? { hi: mix(ink, paper, 0.8), mid: mix(ink, paper, 0.4), lo: mix(ink, paper, 0.22), faint: mix(ink, paper, 0.12) }
    : { hi: mix(ink, paper, 0.86), mid: mix(ink, paper, 0.48), lo: mix(ink, paper, 0.28), faint: mix(ink, paper, 0.15) }
  const litTop = mix(accent, paper, dark ? 0.2 : 0.12)
  const litShade = mix(accent, paper, dark ? 0.34 : 0.26)
  const halo = dark ? '#000000' : mix(ink, paper, 0.55)
  const haloOpacity = dark ? 0.7 : 0.28
  const w = ISO_STROKE
  return (
    // The kit's fadeLineSvg strokes its gradients with these variables.
    `svg{--anatomy-hi:${tone.hi};--anatomy-mid:${tone.mid};--anatomy-lo:${tone.lo};--anatomy-faint:${tone.faint};--anatomy-lit:${accent}}` +
    `.iso-fill{fill:${paper};stroke:none}` +
    `.iso-solid[data-lit]>.iso-fill{fill:${face}}` +
    `.iso-shade,.iso-top{stroke:none}` +
    shade.map((c, i) => `.iso-shade[data-shade="${i}"]{fill:${c}}.iso-solid[data-seamless]>.iso-shade[data-shade="${i}"]{stroke:${c}}`).join('') +
    `.iso-top{fill:${top}}` +
    `.iso-solid[data-seamless]>.iso-shade,.iso-solid[data-seamless]>.iso-top{stroke-width:.4;stroke-linejoin:round}` +
    `.iso-solid[data-seamless]>.iso-top{stroke:${top}}` +
    `.iso-solid[data-lit]>.iso-top{fill:${litTop}}.iso-solid[data-seamless][data-lit]>.iso-top{stroke:${litTop}}` +
    `.iso-solid[data-lit]>.iso-shade{fill:${litShade}}.iso-solid[data-seamless][data-lit]>.iso-shade{stroke:${litShade}}` +
    `.iso-solid[data-lit]>.iso-edge{stroke:${accent}}` +
    `.iso-halo{fill:${halo};stroke:none;filter:blur(7px);opacity:${haloOpacity}}` +
    `.iso-line{fill:none;stroke:${tone.lo};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round}` +
    (['hi', 'mid', 'lo', 'faint'] as const).map((t) => `.iso-line[data-tone="${t}"]{stroke:${tone[t]}}`).join('') +
    `.iso-line[data-tone="lit"]{stroke:${accent}}` +
    `.iso-line[data-heavy]{stroke-width:${w * 1.6}}` +
    `.iso-dots circle{fill:${ink};stroke:none;opacity:.32}` +
    `.iso-dots[data-tone="hi"] circle{opacity:.85}.iso-dots[data-tone="mid"] circle{opacity:.45}` +
    `.iso-dots[data-tone="lo"] circle{opacity:.22}.iso-dots[data-tone="faint"] circle{opacity:.12}` +
    `.iso-dots[data-tone="lit"] circle{fill:${accent};opacity:1}` +
    `.iso-wash{fill:${mix(accent, paper, dark ? 0.16 : 0.1)}}` +
    `.iso-accent{fill:${accent};stroke:none}` +
    `.iso-tint{fill:${litTop};stroke:none}` +
    `.iso-face-text{fill:${tone.mid};font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em}` +
    `.iso-face-text[data-tone="hi"]{fill:${tone.hi}}.iso-face-text[data-tone="lo"]{fill:${tone.lo}}.iso-face-text[data-tone="lit"]{fill:${accent}}` +
    `.tb-body{fill:${shade[2]};stroke:none}.tb-shine{fill:${top};stroke:none}.tb-shade{fill:${shade[0]};stroke:none}` +
    `.tb-ring{fill:none;stroke:${tone.lo};stroke-width:.45}`
  )
}
