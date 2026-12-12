import { toJpeg, toPng } from 'html-to-image'
import { bakeForExport } from '../email/images'
import { mobileRules, renderEmail } from '../email/render'
import { palettes } from '../email/tokens'
import type { EmailDoc } from '../email/types'

/**
 * Export pipeline: doc → bakeForExport (cropped pixels, illustrations as PNG) → renderEmail →
 *   HTML: download the document as-is
 *   PNG:  mount the email off-screen at a fixed width and rasterise it
 *   PDF:  PNG placed into a jsPDF document (one long page, or A4 pages)
 */

export type ExportWidth = 'desktop' | 'mobile'

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'email'

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function buildHtml(doc: EmailDoc) {
  const baked = await bakeForExport(doc)
  return renderEmail(baked, { mode: 'export' })
}

export async function exportHtml(doc: EmailDoc) {
  const html = await buildHtml(doc)
  downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${slug(doc.name)}.html`)
  return html
}

/** Data-URI images in the HTML (uploads, crops) need hosting before a real send. */
export const countInlineImages = (html: string) => (html.match(/src="data:image/g) ?? []).length

const WIDTHS: Record<ExportWidth, number> = { desktop: 664, mobile: 375 }

/**
 * Mount the email off-screen inside the app document. Its <style> is
 * replaced by a scoped copy: the reset always, the mobile rules only when
 * capturing the mobile layout (media queries would follow the app's
 * viewport, not the capture width).
 */
async function mount(doc: EmailDoc, width: ExportWidth) {
  const html = await buildHtml(doc)
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const host = document.createElement('div')
  const scope = 'ed-capture'
  host.className = scope
  const pal = palettes[doc.style.theme]
  Object.assign(host.style, {
    position: 'fixed',
    left: '-20000px',
    top: '0',
    width: `${WIDTHS[width]}px`,
    background: pal.canvas,
    zIndex: '-1',
  } satisfies Partial<CSSStyleDeclaration>)
  const css = [
    `.${scope} table,.${scope} td{border-collapse:collapse}`,
    `.${scope} img{border:0;outline:none}`,
    `.${scope} p,.${scope} h1{margin:0}`,
    width === 'mobile' ? mobileRules(doc, `.${scope}`) : '',
  ].join('\n')
  // Fonts referenced by the email are already loaded by the app (index.html).
  parsed.querySelectorAll('style, link, title, meta').forEach((n) => n.remove())
  host.innerHTML = `<style>${css}</style>${parsed.body.innerHTML}`
  // Hide the preheader; it is display:none in clients already, but be explicit.
  document.body.appendChild(host)
  await document.fonts.ready
  await Promise.all(
    [...host.querySelectorAll('img')].map((img) =>
      img.complete ? Promise.resolve() : img.decode().catch(() => undefined),
    ),
  )
  return { host, background: pal.canvas }
}

export async function renderPng(doc: EmailDoc, width: ExportWidth, pixelRatio: number, format: 'png' | 'jpeg' = 'png') {
  const { host, background } = await mount(doc, width)
  try {
    const opts = {
      pixelRatio,
      backgroundColor: background,
      cacheBust: false,
      width: host.offsetWidth,
      height: host.offsetHeight,
      // The host is parked off-screen; the clone must sit at the origin or the capture is blank.
      style: { position: 'static', left: '0', top: '0', zIndex: 'auto' },
    }
    // First pass warms html-to-image's resource cache (fonts/images); second is reliable in Safari.
    const capture = format === 'png' ? toPng : (n: HTMLElement, o: typeof opts) => toJpeg(n, { ...o, quality: 0.9 })
    await capture(host, opts)
    const dataUrl = await capture(host, opts)
    return { dataUrl, width: host.offsetWidth, height: host.offsetHeight }
  } finally {
    host.remove()
  }
}

export async function exportPng(doc: EmailDoc, width: ExportWidth, pixelRatio = 2) {
  const { dataUrl } = await renderPng(doc, width, pixelRatio)
  const blob = await (await fetch(dataUrl)).blob()
  downloadBlob(blob, `${slug(doc.name)}${width === 'mobile' ? '-mobile' : ''}.png`)
}

export type PdfLayout = 'single' | 'a4'

export async function exportPdf(doc: EmailDoc, width: ExportWidth, layoutMode: PdfLayout) {
  const { jsPDF } = await import('jspdf')
  // JPEG keeps PDFs small; the alias lets jsPDF embed the bitmap once across A4 pages.
  const { dataUrl, width: w, height: h } = await renderPng(doc, width, 2, 'jpeg')
  const name = `${slug(doc.name)}${width === 'mobile' ? '-mobile' : ''}.pdf`

  if (layoutMode === 'single') {
    // One continuous page — how an email is actually read.
    const pdf = new jsPDF({ orientation: h > w ? 'portrait' : 'landscape', unit: 'px', format: [w, h], hotfixes: ['px_scaling'] })
    pdf.addImage(dataUrl, 'JPEG', 0, 0, w, h, 'email', 'FAST')
    pdf.setProperties({ title: doc.subject, subject: doc.preheader })
    pdf.save(name)
    return
  }

  // A4: scale to page width and slice into pages.
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
  const pageW = pdf.internal.pageSize.getWidth()
  const pageH = pdf.internal.pageSize.getHeight()
  const scale = pageW / w
  const imgH = h * scale
  const bg = palettes[doc.style.theme].canvas
  let y = 0
  let first = true
  while (y < imgH - 1) {
    if (!first) pdf.addPage()
    first = false
    pdf.setFillColor(bg)
    pdf.rect(0, 0, pageW, pageH, 'F')
    pdf.addImage(dataUrl, 'JPEG', 0, -y, pageW, imgH, 'email', 'FAST')
    y += pageH
  }
  pdf.setProperties({ title: doc.subject, subject: doc.preheader })
  pdf.save(name)
}
