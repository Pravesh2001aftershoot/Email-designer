import { ILLO_RATIO, ILLO_WIDTH, illustrationColors, illustrationSvg, svgDataUri } from './illustrations'
import type { Block, EmailDoc, ImageRef } from './types'

/**
 * Image geometry.
 *
 * The goal is "any aspect ratio, as little cropping as possible":
 *  - Single images render at their natural ratio (width 100%, height auto).
 *  - Rows of images are *justified*: every image in a row gets the same
 *    height and a width proportional to its own ratio, so nothing is cropped
 *    and the row still reads as one clean band.
 *  - When a uniform frame is wanted, `contain` letterboxes (no crop) and
 *    `cover` crops around a focal point. `leastCropRatio` picks the frame
 *    ratio that loses the least picture across a set of images.
 */

export const ratioOf = (img: Pick<ImageRef, 'w' | 'h'>) => (img.w > 0 && img.h > 0 ? img.w / img.h : 1)

/** Equal-height row: widths proportional to ratios, summing to `width`. */
export function justifyRow(ratios: number[], width: number, gap: number) {
  const n = ratios.length
  const usable = width - gap * (n - 1)
  const sum = ratios.reduce((a, r) => a + r, 0) || 1
  const height = Math.round(usable / sum)
  const widths = ratios.map((r) => Math.floor((r / sum) * usable))
  // Give rounding leftovers to the last item so the row is exactly `width`.
  widths[n - 1] += usable - widths.reduce((a, w) => a + w, 0)
  return { height, widths }
}

/** Size of `img` scaled to fit inside a frame without cropping. */
export function containSize(img: ImageRef, frameW: number, frameH: number) {
  const r = ratioOf(img)
  if (frameW / frameH > r) return { w: Math.round(frameH * r), h: frameH }
  return { w: frameW, h: Math.round(frameW / r) }
}

export const COMMON_RATIOS: { label: string; value: number }[] = [
  { label: '1:1', value: 1 },
  { label: '4:5', value: 4 / 5 },
  { label: '3:4', value: 3 / 4 },
  { label: '2:3', value: 2 / 3 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:2', value: 3 / 2 },
  { label: '16:9', value: 16 / 9 },
]

/** Share of the picture lost when an image of ratio r fills a frame of ratio R. */
export const cropLoss = (r: number, R: number) => 1 - Math.min(r, R) / Math.max(r, R)

/** The common frame ratio that minimises total crop across `images`. */
export function leastCropRatio(images: ImageRef[]) {
  if (!images.length) return 1
  let best = COMMON_RATIOS[0].value
  let bestLoss = Infinity
  for (const { value } of COMMON_RATIOS) {
    const loss = images.reduce((a, img) => a + cropLoss(ratioOf(img), value), 0)
    if (loss < bestLoss - 1e-9) {
      bestLoss = loss
      best = value
    }
  }
  return best
}

export const ratioLabel = (value: number) =>
  COMMON_RATIOS.find((r) => Math.abs(r.value - value) < 0.01)?.label ?? `${value.toFixed(2)}:1`

/** CSS object-position for a focal point (preview only; exports are baked). */
export const objectPosition = (img: ImageRef) =>
  `${Math.round((img.focal?.x ?? 0.5) * 100)}% ${Math.round((img.focal?.y ?? 0.5) * 100)}%`

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (!src.startsWith('data:') && !src.startsWith('blob:')) img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Could not load image: ${src.slice(0, 80)}`))
    img.src = src
  })
}

/** Measure a remote image so its ratio is known before it is placed. */
export async function imageFromUrl(src: string, alt = ''): Promise<ImageRef> {
  const el = await loadImage(src)
  return { src, alt, w: el.naturalWidth, h: el.naturalHeight }
}

/**
 * Read an uploaded file into an ImageRef. Large photos are downscaled to
 * `maxW` so drafts stay small; PNG/SVG keep transparency (logos).
 */
export async function imageFromFile(file: File, maxW = 1600): Promise<ImageRef> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
  const el = await loadImage(dataUrl)
  const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
  const keepsAlpha = /png|svg|webp|gif/.test(file.type)
  if (el.naturalWidth <= maxW || file.type === 'image/svg+xml') {
    return { src: dataUrl, alt, w: el.naturalWidth || 400, h: el.naturalHeight || 200 }
  }
  const scale = maxW / el.naturalWidth
  const canvas = document.createElement('canvas')
  canvas.width = maxW
  canvas.height = Math.round(el.naturalHeight * scale)
  canvas.getContext('2d')!.drawImage(el, 0, 0, canvas.width, canvas.height)
  const src = keepsAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88)
  return { src, alt, w: canvas.width, h: canvas.height }
}

/**
 * Light version of a logo for dark emails: inverts colour, keeps alpha.
 * Works for transparent PNG/SVG marks (the common case for logos).
 */
export async function invertLogo(img: ImageRef): Promise<ImageRef> {
  const el = await loadImage(img.src)
  const scale = Math.max(1, Math.min(4, 480 / (el.naturalWidth || img.w)))
  const w = Math.round((el.naturalWidth || img.w) * scale)
  const h = Math.round((el.naturalHeight || img.h) * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(el, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const px = data.data
  for (let i = 0; i < px.length; i += 4) {
    px[i] = 255 - px[i]
    px[i + 1] = 255 - px[i + 1]
    px[i + 2] = 255 - px[i + 2]
  }
  ctx.putImageData(data, 0, 0)
  return { src: canvas.toDataURL('image/png'), alt: img.alt, w, h }
}

/** Crop `img` to frame ratio `R` around its focal point. Returns a new ImageRef. */
export async function cropImage(img: ImageRef, R: number, outW: number): Promise<ImageRef> {
  const el = await loadImage(img.src)
  const sw = el.naturalWidth
  const sh = el.naturalHeight
  const r = sw / sh
  const fx = img.focal?.x ?? 0.5
  const fy = img.focal?.y ?? 0.5
  let cw = sw
  let ch = sh
  if (r > R) cw = Math.round(sh * R)
  else ch = Math.round(sw / R)
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v))
  const cx = clamp(Math.round(fx * sw - cw / 2), sw - cw)
  const cy = clamp(Math.round(fy * sh - ch / 2), sh - ch)
  const w = Math.min(outW, cw)
  const h = Math.round(w / R)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(el, cx, cy, cw, ch, 0, 0, w, h)
  return { src: canvas.toDataURL('image/jpeg', 0.9), alt: img.alt, w, h }
}

/** Draw an SVG to a PNG at `scale`× its display size (crisp on retina screens). */
export async function rasterizeSvg(svg: string, w: number, h: number, scale = 3): Promise<ImageRef> {
  const el = await loadImage(svgDataUri(svg))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  canvas.getContext('2d')!.drawImage(el, 0, 0, canvas.width, canvas.height)
  return { src: canvas.toDataURL('image/png'), alt: '', w: canvas.width, h: canvas.height }
}

/**
 * Prepare a doc for export:
 * - Every `cover` image becomes a real cropped bitmap (switched to `natural`),
 *   because email clients do not reliably support object-fit.
 * - Every illustration is rasterised to PNG, because Gmail and Outlook do
 *   not render SVG.
 */
export async function bakeForExport(doc: EmailDoc): Promise<EmailDoc> {
  const blocks: Block[] = []
  for (const block of doc.blocks) {
    if (block.kind === 'illustration' && !block.hidden) {
      const w = ILLO_WIDTH[block.size]
      const h = Math.round(w / ILLO_RATIO)
      const svg = illustrationSvg(block.name, illustrationColors(doc.style, block.backdrop === 'panel'), block.backdrop)
      blocks.push({ ...block, baked: await rasterizeSvg(svg, w, h) })
    } else if (block.kind === 'image' && block.fit === 'cover') {
      const image = await cropImage(block.image, block.ratio, 1200)
      blocks.push({ ...block, image, fit: 'natural' })
    } else if (block.kind === 'gallery' && block.fit === 'cover') {
      const items = await Promise.all(
        block.items.map(async (it) => ({ ...it, image: await cropImage(it.image, block.ratio, 900) })),
      )
      blocks.push({ ...block, items, fit: 'natural' })
    } else {
      blocks.push(block)
    }
  }
  return { ...doc, blocks }
}
