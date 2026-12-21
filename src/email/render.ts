import { ILLO_RATIO, ILLO_WIDTH, illustrationColors, illustrationSvg, svgDataUri } from './illustrations'
import { LINK_PATTERN } from './links'
import { containSize, justifyRow, objectPosition, ratioOf } from './images'
import { validityText } from './offer'
import { accentById, buttonRadius, fontPairById, layout, palettes } from './tokens'
import type {
  Block,
  ButtonBlock,
  CodeBlock,
  DetailsBlock,
  EmailDoc,
  FooterBlock,
  GalleryBlock,
  GalleryItem,
  HeaderBlock,
  IllustrationBlock,
  ImageBlock,
  ImageRef,
  OfferBlock,
  OrderBlock,
  OrderItem,
  QuoteBlock,
  SpacerBlock,
  SplitBlock,
  TextBlock,
  TrackingBlock,
} from './types'

/**
 * Renders an EmailDoc to a complete, email-client-safe HTML document.
 *
 * Rules followed throughout (see architecture.md → "Email HTML"):
 * - Table layout, all styles inline, resolved hex colours.
 * - 600px card; columns use the "hybrid" inline-block pattern with MSO ghost
 *   tables so they sit side by side on desktop/Outlook and stack on mobile.
 * - One <style> block only for progressive enhancement (mobile stacking,
 *   font sizes). The email is readable if a client strips it.
 */

export interface RenderOptions {
  /** `preview` adds block ids for click-to-select and allows CSS-only crops. */
  mode: 'preview' | 'export'
  selectedId?: string | null
}

interface Ctx {
  doc: EmailDoc
  pal: (typeof palettes)['light']
  accent: { fill: string; on: string }
  font: ReturnType<typeof fontPairById>
  radius: number
  opts: RenderOptions
}

const G = layout.gutter
const INNER = layout.inner
const GAP = layout.gap
const MONO = "'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', monospace"

export function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const safeUrl = (u: string) => {
  const t = (u || '').trim()
  if (!t) return '#'
  if (/^(https?:|mailto:|tel:|#|\{\{)/i.test(t)) return esc(t)
  return esc(`https://${t}`)
}

/**
 * **bold** and [label](url) inside plain text; everything else escaped.
 * Links are drawn as text CTAs: accent colour (contrast-checked per theme),
 * medium weight, underlined so they read as links even where colour is lost.
 */
function inline(s: string, ctx: Ctx) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, `<strong style="font-weight:600;color:${ctx.pal.text}">$1</strong>`)
    .replace(
      LINK_PATTERN,
      (_m, label, url) =>
        `<a href="${safeUrl(url.replace(/&amp;/g, '&'))}" style="color:${ctx.accent.fill};font-weight:500;text-decoration:underline;text-underline-offset:3px">${label}</a>`,
    )
}

/** Blank line → new paragraph, single newline → <br>. */
function paragraphs(s: string, ctx: Ctx, style: string) {
  return s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i, all) => {
      const mb = i === all.length - 1 ? 0 : 14
      return `<p style="margin:0 0 ${mb}px 0;${style}">${inline(p, ctx).replace(/\n/g, '<br>')}</p>`
    })
    .join('')
}

const px = (n: number) => `${Math.round(n)}px`

function row(ctx: Ctx, block: Block, inner: string, pad: [number, number], opts: { bleed?: boolean; extra?: string } = {}) {
  const side = opts.bleed ? 0 : G
  const cls = opts.bleed ? '' : ' class="px"'
  const dataAttr =
    ctx.opts.mode === 'preview'
      ? ` data-block="${block.id}"${ctx.opts.selectedId === block.id ? ' data-selected="true"' : ''}`
      : ''
  return `<tr${dataAttr}><td${cls} style="padding:${px(pad[0])} ${px(side)} ${px(pad[1])} ${px(side)};${opts.extra ?? ''}">${inner}</td></tr>`
}

function img(ctx: Ctx, image: ImageRef, width: number, extra = '', heightAttr?: number) {
  const h = heightAttr ?? Math.round(width / ratioOf(image))
  const bg = ctx.pal.surfaceAlt
  return `<img src="${esc(image.src)}" alt="${esc(image.alt)}" width="${Math.round(width)}" height="${h}" style="display:block;width:100%;max-width:${Math.round(width)}px;height:auto;border:0;outline:none;text-decoration:none;background:${bg};${extra}">`
}

function link(url: string, inner: string) {
  return url ? `<a href="${safeUrl(url)}" style="text-decoration:none;display:block">${inner}</a>` : inner
}

/* ───────────────────────────── blocks ───────────────────────────── */

function brandMark(ctx: Ctx, align: 'left' | 'center') {
  const { brand } = ctx.doc
  if (!brand.showLogo) return ''
  const logo = ctx.doc.style.theme === 'dark' && brand.logoDark ? brand.logoDark : brand.logo
  if (logo) {
    const h = brand.logoHeight
    const w = Math.round(h * ratioOf(logo))
    return `<img src="${esc(logo.src)}" alt="${esc(brand.name || logo.alt)}" width="${w}" height="${h}" style="display:${align === 'center' ? 'inline-block' : 'block'};width:${w}px;height:${h}px;border:0">`
  }
  return `<span style="font-family:${ctx.font.heading};font-size:${px(20 * ctx.font.headingScale)};font-weight:${ctx.font.headingWeight};letter-spacing:0.14em;text-transform:uppercase;color:${ctx.pal.text}">${esc(brand.name || 'Brand')}</span>`
}

function header(ctx: Ctx, b: HeaderBlock) {
  const mark = brandMark(ctx, b.align)
  const linkHtml = b.linkLabel
    ? `<a href="${safeUrl(b.linkUrl)}" style="font-family:${ctx.font.body};font-size:12px;letter-spacing:0.06em;color:${ctx.pal.muted};text-decoration:none">${esc(b.linkLabel)}</a>`
    : ''
  if (!mark && !linkHtml) return row(ctx, b, '', [24, 0])
  if (b.align === 'center') {
    const inner =
      `<div style="text-align:center">${mark}</div>` +
      (linkHtml ? `<div style="text-align:center;padding-top:${mark ? 14 : 0}px">${linkHtml}</div>` : '')
    return row(ctx, b, inner, [40, 36])
  }
  const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="left" valign="middle">${mark}</td><td align="right" valign="middle">${linkHtml}</td></tr></table>`
  return row(ctx, b, inner, [36, 36])
}

function imageBlock(ctx: Ctx, b: ImageBlock) {
  const width = b.bleed ? layout.width : INNER
  let pic: string
  if (b.fit === 'cover') {
    // Preview only: CSS crop. Exports are baked to real pixels (bakeForExport).
    const h = Math.round(width / b.ratio)
    pic = img(ctx, b.image, width, `aspect-ratio:${b.ratio};object-fit:cover;object-position:${objectPosition(b.image)}`, h)
  } else if (b.fit === 'contain') {
    const fh = Math.round(width / b.ratio)
    const pad = 24
    const s = containSize(b.image, width - pad * 2, fh - pad * 2)
    pic = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="frame" align="center" valign="middle" height="${fh}" bgcolor="${ctx.pal.surfaceAlt}" style="height:${fh}px;background:${ctx.pal.surfaceAlt};padding:${pad}px"><img src="${esc(b.image.src)}" alt="${esc(b.image.alt)}" width="${s.w}" height="${s.h}" style="display:block;width:${((s.w / (width - pad * 2)) * 100).toFixed(2)}%;max-width:${s.w}px;height:auto;border:0;margin:0 auto"></td></tr></table>`
  } else {
    pic = img(ctx, b.image, width)
  }
  const caption = b.caption
    ? `<div style="padding-top:12px;font-family:${ctx.font.body};font-size:12px;line-height:18px;color:${ctx.pal.subtle};text-align:${b.bleed ? 'center' : 'left'}">${inline(b.caption, ctx)}</div>`
    : ''
  return row(ctx, b, link(b.url, pic) + caption, [0, 36], { bleed: b.bleed })
}

/** Image src for an illustration: the baked PNG on export, an SVG data URI in the preview. */
export function illustrationSrc(doc: EmailDoc, b: IllustrationBlock) {
  if (b.baked) return b.baked.src
  return svgDataUri(illustrationSvg(b.name, illustrationColors(doc.style, b.backdrop === 'panel'), b.backdrop))
}

function illustration(ctx: Ctx, b: IllustrationBlock) {
  const w = ILLO_WIDTH[b.size]
  const h = Math.round(w / ILLO_RATIO)
  // Decorative: empty alt so screen readers skip it.
  const pic = `<img src="${esc(illustrationSrc(ctx.doc, b))}" alt="" width="${w}" height="${h}" style="display:inline-block;width:${w}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none">`
  if (b.backdrop === 'panel') {
    const pad = b.size === 'lg' ? 40 : 32
    const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="${b.align}" bgcolor="${ctx.pal.surfaceAlt}" style="padding:${pad}px ${b.align === 'left' ? 32 : pad}px;background:${ctx.pal.surfaceAlt};text-align:${b.align};font-size:0;line-height:0">${pic}</td></tr></table>`
    return row(ctx, b, inner, [0, 36])
  }
  return row(ctx, b, `<div style="text-align:${b.align};font-size:0;line-height:0">${pic}</div>`, [0, 24])
}

const TEXT_SIZES = {
  display: { size: 44, lh: 1.08, mobile: 34, tracking: '-0.02em' },
  title: { size: 30, lh: 1.18, mobile: 26, tracking: '-0.01em' },
  body: { size: 22, lh: 1.3, mobile: 20, tracking: '0' },
  small: { size: 17, lh: 1.4, mobile: 17, tracking: '0' },
}

function text(ctx: Ctx, b: TextBlock) {
  const t = TEXT_SIZES[b.size]
  const hs = Math.round(t.size * ctx.font.headingScale)
  const parts: string[] = []
  if (b.eyebrow)
    parts.push(
      `<div style="font-family:${ctx.font.body};font-size:11px;line-height:16px;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.pal.subtle};padding-bottom:16px">${inline(b.eyebrow, ctx)}</div>`,
    )
  if (b.heading)
    parts.push(
      `<h1 class="h-${b.size}" style="margin:0;padding-bottom:${b.body ? 18 : 0}px;font-family:${ctx.font.heading};font-size:${hs}px;line-height:${t.lh};font-weight:${ctx.font.headingWeight};letter-spacing:${t.tracking};color:${ctx.pal.text}">${inline(b.heading, ctx).replace(/\n/g, '<br>')}</h1>`,
    )
  if (b.body) {
    const small = b.size === 'small'
    parts.push(
      paragraphs(
        b.body,
        ctx,
        `font-family:${ctx.font.body};font-size:${small ? 13 : 15}px;line-height:${small ? 20 : 25}px;color:${small ? ctx.pal.subtle : ctx.pal.muted}`,
      ),
    )
  }
  return row(ctx, b, `<div style="text-align:${b.align}">${parts.join('')}</div>`, [0, 32])
}

function buttonHtml(ctx: Ctx, label: string, url: string, variant: ButtonBlock['variant']) {
  const r = ctx.radius
  const font = `font-family:${ctx.font.body};font-size:14px;line-height:16px;font-weight:500;letter-spacing:0.04em;text-decoration:none`
  if (variant === 'link') {
    return `<a href="${safeUrl(url)}" style="${font};color:${ctx.pal.text};border-bottom:1px solid ${ctx.pal.text};padding-bottom:3px">${esc(label)}&nbsp;&rarr;</a>`
  }
  const solid = variant === 'solid'
  const bg = solid ? ctx.accent.fill : 'transparent'
  const fg = solid ? ctx.accent.on : ctx.pal.text
  const border = solid ? ctx.accent.fill : ctx.pal.text
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;vertical-align:middle"><tr><td align="center" bgcolor="${solid ? bg : ''}" style="border-radius:${r}px;background:${bg}"><a href="${safeUrl(url)}" style="${font};display:inline-block;padding:16px 32px;color:${fg};background:${bg};border:1px solid ${border};border-radius:${r}px">${esc(label)}</a></td></tr></table>`
}

function button(ctx: Ctx, b: ButtonBlock) {
  const secondary = b.secondaryLabel
    ? `<span style="display:inline-block;width:24px"></span><a href="${safeUrl(b.secondaryUrl)}" style="font-family:${ctx.font.body};font-size:14px;font-weight:500;letter-spacing:0.04em;color:${ctx.pal.muted};text-decoration:underline;vertical-align:middle">${esc(b.secondaryLabel)}</a>`
    : ''
  const inner = `<div style="text-align:${b.align};font-size:0">${buttonHtml(ctx, b.label, b.url, b.variant)}${secondary}</div>`
  return row(ctx, b, inner, [4, 40])
}

/** One gallery row (≤ columns items) laid out with the hybrid column pattern. */
function galleryRow(ctx: Ctx, b: GalleryBlock, items: GalleryItem[], fullCount: number, prevHeight: number | null) {
  const n = items.length
  let widths: number[]
  let frameH: number | null = null

  if (b.fit === 'natural') {
    // Justified: equal height, width ∝ ratio, zero crop.
    const ratios = items.map((it) => ratioOf(it.image))
    if (n < fullCount) {
      // Short last row: pad with average ratios so items keep a sensible size.
      const avg = ratios.reduce((a, r) => a + r, 0) / n
      const padded = [...ratios, ...Array(fullCount - n).fill(avg)]
      const j = justifyRow(padded, INNER, GAP)
      widths = j.widths.slice(0, n)
      if (prevHeight) {
        widths = ratios.map((r) => Math.round(r * prevHeight))
        const sum = widths.reduce((a, w) => a + w, 0) + GAP * (n - 1)
        if (sum > INNER) widths = justifyRow(ratios, INNER, GAP).widths
      }
    } else {
      widths = justifyRow(ratios, INNER, GAP).widths
    }
  } else {
    const w = Math.floor((INNER - GAP * (fullCount - 1)) / fullCount)
    widths = items.map(() => w)
    frameH = Math.round(w / b.ratio)
  }

  const cols = items.map((it, i) => {
    const w = widths[i]
    const last = i === n - 1
    let pic: string
    if (b.fit === 'contain' && frameH) {
      const pad = 16
      const s = containSize(it.image, w - pad * 2, frameH - pad * 2)
      pic = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="frame" align="center" valign="middle" height="${frameH}" bgcolor="${ctx.pal.surfaceAlt}" style="height:${frameH}px;background:${ctx.pal.surfaceAlt};padding:${pad}px"><img src="${esc(it.image.src)}" alt="${esc(it.image.alt)}" width="${s.w}" height="${s.h}" style="display:block;width:${((s.w / (w - pad * 2)) * 100).toFixed(2)}%;max-width:${s.w}px;height:auto;border:0;margin:0 auto"></td></tr></table>`
    } else if (b.fit === 'cover' && frameH) {
      pic = img(ctx, it.image, w, `aspect-ratio:${b.ratio};object-fit:cover;object-position:${objectPosition(it.image)}`, frameH)
    } else {
      pic = img(ctx, it.image, w)
    }
    const caption =
      it.title || it.meta
        ? `<div style="padding-top:14px;text-align:${b.align};font-family:${ctx.font.body}">${
            it.title ? `<div style="font-size:14px;line-height:20px;font-weight:500;color:${ctx.pal.text}">${inline(it.title, ctx)}</div>` : ''
          }${it.meta ? `<div style="font-size:13px;line-height:20px;color:${ctx.pal.muted}">${inline(it.meta, ctx)}</div>` : ''}</div>`
        : ''
    const mso = `<!--[if mso]><td width="${w}" valign="top" style="padding-right:${last ? 0 : GAP}px"><![endif]-->`
    const msoEnd = `<!--[if mso]></td><![endif]-->`
    return `${mso}<div class="col" style="display:inline-block;vertical-align:top;width:100%;max-width:${w}px;margin-right:${last ? 0 : GAP}px;font-size:14px;line-height:20px">${link(it.url, pic)}${caption}</div>${msoEnd}`
  })

  const height = b.fit === 'natural' ? Math.round(widths[0] / ratioOf(items[0].image)) : frameH
  const html = `<div style="font-size:0;line-height:0;text-align:center"><!--[if mso]><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><![endif]-->${cols.join('')}<!--[if mso]></tr></table><![endif]--></div>`
  return { html, height }
}

function gallery(ctx: Ctx, b: GalleryBlock) {
  const rows: string[] = []
  let prevHeight: number | null = null
  for (let i = 0; i < b.items.length; i += b.columns) {
    const chunk = b.items.slice(i, i + b.columns)
    const r = galleryRow(ctx, b, chunk, b.columns, prevHeight)
    prevHeight = r.height
    rows.push(r.html)
  }
  const spacing = b.items.some((it) => it.title || it.meta) ? 28 : GAP
  return row(ctx, b, rows.join(`<div class="row-gap" style="height:${spacing}px;line-height:${spacing}px;font-size:0">&nbsp;</div>`), [0, 36])
}

function split(ctx: Ctx, b: SplitBlock) {
  const colW = Math.floor((INNER - 32) / 2)
  const pic = img(ctx, b.image, colW)
  const textHtml =
    (b.eyebrow
      ? `<div style="font-family:${ctx.font.body};font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.pal.subtle};padding-bottom:12px">${inline(b.eyebrow, ctx)}</div>`
      : '') +
    (b.heading
      ? `<div style="font-family:${ctx.font.heading};font-size:${Math.round(22 * ctx.font.headingScale)}px;line-height:1.25;font-weight:${ctx.font.headingWeight};color:${ctx.pal.text};padding-bottom:10px">${inline(b.heading, ctx)}</div>`
      : '') +
    (b.body ? paragraphs(b.body, ctx, `font-family:${ctx.font.body};font-size:14px;line-height:22px;color:${ctx.pal.muted}`) : '') +
    (b.linkLabel
      ? `<div style="padding-top:16px"><a href="${safeUrl(b.linkUrl)}" style="font-family:${ctx.font.body};font-size:13px;font-weight:500;letter-spacing:0.04em;color:${ctx.pal.text};text-decoration:none;border-bottom:1px solid ${ctx.pal.text};padding-bottom:2px">${esc(b.linkLabel)}&nbsp;&rarr;</a></div>`
      : '')
  // dir="rtl" puts the image on the right on desktop while keeping it first when stacked.
  const dir = b.side === 'right' ? 'rtl' : 'ltr'
  const col = (inner: string, last: boolean, valign: string) =>
    `<!--[if mso]><td width="${colW}" valign="${valign}" style="padding-${dir === 'rtl' ? 'left' : 'right'}:${last ? 0 : 32}px" dir="ltr"><![endif]--><div class="col" dir="ltr" style="display:inline-block;vertical-align:${valign};width:100%;max-width:${colW}px;margin-${dir === 'rtl' ? 'left' : 'right'}:${last ? 0 : 32}px;text-align:left;font-size:14px;line-height:22px">${inner}</div><!--[if mso]></td><![endif]-->`
  const html = `<div dir="${dir}" style="font-size:0;line-height:0;text-align:left"><!--[if mso]><table role="presentation" cellpadding="0" cellspacing="0" border="0" dir="${dir}"><tr><![endif]-->${col(pic, false, 'middle')}${col(
    `<div class="split-text" style="padding:8px 0">${textHtml}</div>`,
    true,
    'middle',
  )}<!--[if mso]></tr></table><![endif]--></div>`
  return row(ctx, b, html, [0, 40])
}

function divider(ctx: Ctx, b: Block) {
  return row(ctx, b, `<div style="height:1px;line-height:1px;font-size:0;background:${ctx.pal.border}">&nbsp;</div>`, [8, 40])
}

function spacer(ctx: Ctx, b: SpacerBlock) {
  const h = { sm: 16, md: 32, lg: 56 }[b.size]
  return row(ctx, b, `<div style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</div>`, [0, 0])
}

function eyebrowTitle(ctx: Ctx, title: string) {
  return title
    ? `<div style="font-family:${ctx.font.body};font-size:11px;line-height:16px;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.pal.subtle};padding-bottom:12px">${inline(title, ctx)}</div>`
    : ''
}

function details(ctx: Ctx, b: DetailsBlock) {
  const rows = b.rows
    .map(
      (r) =>
        `<tr><td valign="top" style="padding:14px 16px 14px 0;border-top:1px solid ${ctx.pal.border};font-family:${ctx.font.body};font-size:13px;line-height:20px;color:${ctx.pal.subtle};width:38%">${inline(r.label, ctx)}</td><td valign="top" align="right" style="padding:14px 0;border-top:1px solid ${ctx.pal.border};font-family:${ctx.font.body};font-size:14px;line-height:20px;color:${ctx.pal.text};text-align:right">${inline(r.value, ctx).replace(/\n/g, '<br>')}</td></tr>`,
    )
    .join('')
  return row(
    ctx,
    b,
    `${eyebrowTitle(ctx, b.title)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid ${ctx.pal.border}">${rows}</table>`,
    [0, 36],
  )
}

/**
 * A package line's contents, indented under its title. Parts delivered with
 * this email are ticked in the accent; the rest are muted with their status.
 */
function packageParts(ctx: Ctx, it: OrderItem) {
  if (!it.includes?.length) return ''
  const rows = it.includes
    .map((p) => {
      const mark = p.delivered
        ? `<span style="color:${ctx.accent.fill};font-weight:600">&#10003;</span>`
        : `<span style="color:${ctx.pal.subtle}">&ndash;</span>`
      const color = p.delivered ? ctx.pal.text : ctx.pal.muted
      const qty = p.qty && p.qty !== '1' ? ` <span style="color:${ctx.pal.subtle}">&times;&nbsp;${esc(p.qty)}</span>` : ''
      const note = p.note
        ? `<td valign="top" align="right" style="padding:6px 0 0 12px;font-family:${ctx.font.body};font-size:11px;line-height:18px;letter-spacing:0.04em;color:${p.delivered ? ctx.pal.text : ctx.pal.subtle};text-align:right;white-space:nowrap">${inline(p.note, ctx)}</td>`
        : '<td></td>'
      return `<tr><td width="16" valign="top" style="padding:6px 0 0;font-family:${ctx.font.body};font-size:12px;line-height:18px;width:16px">${mark}</td><td valign="top" style="padding:6px 0 0;font-family:${ctx.font.body};font-size:13px;line-height:18px;color:${color}">${inline(p.title, ctx)}${qty}</td>${note}</tr>`
    })
    .join('')
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px"><tr><td style="padding:0 0 2px 12px;border-left:1px solid ${ctx.pal.border}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr></table>`
}

/** "2" → 2. Blank or non-numeric quantities count as one product. */
const qtyOf = (q: string) => {
  const n = parseInt(q.replace(/[^\d]/g, ''), 10)
  return Number.isFinite(n) && n > 0 ? n : 1
}

/** Products in one order line: a package counts its contents, anything else its quantity. */
export function lineQuantity(it: OrderItem) {
  return it.includes?.length ? it.includes.reduce((n, p) => n + qtyOf(p.qty), 0) : qtyOf(it.qty)
}

function order(ctx: Ctx, b: OrderBlock) {
  const byQty = b.show === 'quantity'
  const thumb = 72
  const items = b.items
    .map((it) => {
      let pic = ''
      if (it.image) {
        const s = containSize(it.image, thumb, thumb)
        pic = `<td width="${thumb}" valign="top" style="padding:16px 16px 16px 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="${thumb}" height="${thumb}" align="center" valign="middle" bgcolor="${ctx.pal.surfaceAlt}" style="width:${thumb}px;height:${thumb}px;background:${ctx.pal.surfaceAlt}"><img src="${esc(it.image.src)}" alt="${esc(it.image.alt)}" width="${s.w}" height="${s.h}" style="display:block;width:${s.w}px;height:${s.h}px;border:0"></td></tr></table></td>`
      }
      // A package keeps its rule under its contents, which span the full width.
      const pkg = !!it.includes?.length
      const rule = pkg ? '' : `border-bottom:1px solid ${ctx.pal.border};`
      const main = `<tr>${pic}<td valign="top" style="padding:16px 0${pkg ? ' 0' : ''};${rule}font-family:${ctx.font.body}"><div style="font-size:14px;line-height:20px;font-weight:500;color:${ctx.pal.text}">${inline(it.title, ctx)}</div><div style="font-size:13px;line-height:20px;color:${ctx.pal.muted}">${inline(it.meta, ctx)}${it.qty && !byQty ? ` &middot; Qty ${esc(it.qty)}` : ''}</div></td><td valign="top" align="right" style="padding:16px 0 ${pkg ? 0 : 16}px 12px;${rule}font-family:${ctx.font.body};font-size:14px;line-height:20px;color:${ctx.pal.text};white-space:nowrap">${byQty ? quantityLabel(it) : esc(it.price)}</td></tr>`
      if (!pkg) return main
      return `${main}<tr>${pic ? '<td></td>' : ''}<td colspan="2" style="padding:0 0 16px;border-bottom:1px solid ${ctx.pal.border}">${packageParts(ctx, it)}</td></tr>`
    })
    .join('')
  const cols = b.items.some((i) => i.image) ? 3 : 2
  const count = b.items.reduce((n, it) => n + lineQuantity(it), 0)
  const rows = byQty ? (b.items.length ? [{ label: 'Total items', value: String(count) }] : []) : b.totals
  const totals = rows
    .map((t, i) => {
      const last = i === rows.length - 1
      const style = last
        ? `padding-top:16px;font-size:16px;font-weight:600;color:${ctx.pal.text}`
        : `padding-top:10px;font-size:13px;color:${ctx.pal.muted}`
      return `<tr><td colspan="${cols - 1}" style="font-family:${ctx.font.body};line-height:20px;${style}">${inline(t.label, ctx)}</td><td align="right" style="font-family:${ctx.font.body};line-height:20px;text-align:right;white-space:nowrap;${style}">${esc(t.value)}</td></tr>`
    })
    .join('')
  return row(
    ctx,
    b,
    `${eyebrowTitle(ctx, b.title)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${ctx.pal.border}">${items}${totals}</table>`,
    [0, 36],
  )
}

/** "× 2" for a product, "4 items" for a package. */
function quantityLabel(it: OrderItem) {
  const n = lineQuantity(it)
  return it.includes?.length ? `${n}&nbsp;${n === 1 ? 'item' : 'items'}` : `&times;&nbsp;${n}`
}

function code(ctx: Ctx, b: CodeBlock) {
  const otp = b.style === 'otp'
  const label = b.label
    ? `<div style="font-family:${ctx.font.body};font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.pal.subtle};padding-bottom:12px">${inline(b.label, ctx)}</div>`
    : ''
  const codeHtml = `<div style="font-family:${otp ? MONO : ctx.font.body};font-size:${otp ? 34 : 24}px;line-height:1.2;letter-spacing:${otp ? '0.32em' : '0.22em'};font-weight:${otp ? 500 : 600};color:${ctx.pal.text};padding-left:${otp ? '0.32em' : '0.22em'}">${esc(b.code)}</div>`
  const note = b.note
    ? `<div style="font-family:${ctx.font.body};font-size:12px;line-height:18px;color:${ctx.pal.subtle};padding-top:12px">${inline(b.note, ctx)}</div>`
    : ''
  const box = otp
    ? `background:${ctx.pal.surfaceAlt}`
    : `border:1px dashed ${ctx.pal.subtle}`
  const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" ${otp ? `bgcolor="${ctx.pal.surfaceAlt}"` : ''} style="padding:28px 24px;text-align:center;border-radius:${Math.min(ctx.radius, 12)}px;${box}">${label}${codeHtml}${note}</td></tr></table>`
  return row(ctx, b, inner, [0, 36])
}

/** Shipment panel: carrier and number, an optional estimate, then the tracking button. */
function tracking(ctx: Ctx, b: TrackingBlock) {
  const body = `font-family:${ctx.font.body}`
  const parts: string[] = []
  if (b.label)
    parts.push(`<div style="${body};font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.pal.subtle};padding-bottom:10px">${inline(b.label, ctx)}</div>`)
  if (b.carrier)
    parts.push(`<div style="${body};font-size:14px;line-height:20px;font-weight:500;color:${ctx.pal.text}">${inline(b.carrier, ctx)}</div>`)
  if (b.number)
    parts.push(`<div style="font-family:${MONO};font-size:15px;line-height:22px;letter-spacing:0.06em;color:${ctx.pal.text};padding-top:2px">${esc(b.number)}</div>`)
  if (b.estimate)
    parts.push(`<div style="${body};font-size:13px;line-height:20px;color:${ctx.pal.muted};padding-top:6px">${inline(b.estimate, ctx)}</div>`)
  if (b.buttonLabel && b.url.trim())
    parts.push(`<div style="padding-top:20px;font-size:0">${buttonHtml(ctx, b.buttonLabel, b.url, 'solid')}</div>`)
  const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${ctx.pal.surfaceAlt}" style="padding:28px 28px;text-align:center;border-radius:${Math.min(ctx.radius, 12)}px;background:${ctx.pal.surfaceAlt}">${parts.join('')}</td></tr></table>`
  return row(ctx, b, inner, [0, 36])
}

/**
 * A discount card: value, what it applies to, then either a code to copy or
 * a line saying none is needed, then validity and fine print.
 */
function offer(ctx: Ctx, b: OfferBlock) {
  const body = `font-family:${ctx.font.body}`
  const parts: string[] = []
  if (b.label)
    parts.push(
      `<div style="${body};font-size:11px;line-height:16px;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.pal.subtle};padding-bottom:12px">${inline(b.label, ctx)}</div>`,
    )
  if (b.value)
    parts.push(
      `<div class="h-title" style="font-family:${ctx.font.heading};font-size:${Math.round(36 * ctx.font.headingScale)}px;line-height:1.1;font-weight:${ctx.font.headingWeight};letter-spacing:-0.01em;color:${ctx.accent.fill}">${inline(b.value, ctx)}</div>`,
    )
  if (b.appliesTo)
    parts.push(`<div style="${body};font-size:14px;line-height:21px;color:${ctx.pal.muted};padding-top:8px">${inline(b.appliesTo, ctx)}</div>`)

  if (b.redeem === 'code' && b.code.trim()) {
    parts.push(
      `<div style="${body};font-size:12px;line-height:18px;color:${ctx.pal.subtle};padding-top:22px;padding-bottom:10px">Use this code at checkout</div>` +
        `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto"><tr><td align="center" style="padding:12px 22px;border:1px dashed ${ctx.pal.subtle};border-radius:${Math.min(ctx.radius, 8)}px;${body};font-size:20px;line-height:24px;font-weight:600;letter-spacing:0.2em;color:${ctx.pal.text}"><span style="padding-left:0.2em">${esc(b.code.trim())}</span></td></tr></table>`,
    )
  } else if (b.redeem === 'automatic') {
    parts.push(
      `<div style="${body};font-size:13px;line-height:20px;color:${ctx.pal.text};padding-top:20px">No code needed &middot; applied automatically at checkout</div>`,
    )
  }

  const valid = validityText(b)
  if (valid) parts.push(`<div style="${body};font-size:13px;line-height:20px;font-weight:500;color:${ctx.pal.text};padding-top:18px">${esc(valid)}</div>`)
  if (b.terms) parts.push(`<div style="${body};font-size:12px;line-height:18px;color:${ctx.pal.subtle};padding-top:${valid ? 4 : 18}px">${inline(b.terms, ctx)}</div>`)

  const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:32px 24px;text-align:center;border:1px solid ${ctx.pal.border};border-radius:${Math.min(ctx.radius, 12)}px">${parts.join('')}</td></tr></table>`
  return row(ctx, b, inner, [0, 36])
}

function quote(ctx: Ctx, b: QuoteBlock) {
  const inner = `<div style="text-align:center"><div style="font-family:${ctx.font.heading};font-size:${Math.round(24 * ctx.font.headingScale)}px;line-height:1.4;font-style:italic;font-weight:${Math.min(ctx.font.headingWeight, 500)};color:${ctx.pal.text}">&ldquo;${inline(b.text, ctx)}&rdquo;</div>${
    b.cite
      ? `<div style="padding-top:16px;font-family:${ctx.font.body};font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.pal.subtle}">${inline(b.cite, ctx)}</div>`
      : ''
  }</div>`
  return row(ctx, b, inner, [12, 44])
}

function footer(ctx: Ctx, b: FooterBlock) {
  const s = `font-family:${ctx.font.body};font-size:12px;line-height:19px;color:${ctx.pal.subtle}`
  const links = b.links.length
    ? `<div style="${s};padding-bottom:16px">${b.links
        .map((l) => `<a href="${safeUrl(l.value)}" style="color:${ctx.pal.muted};text-decoration:none;letter-spacing:0.06em">${esc(l.label)}</a>`)
        .join(`<span style="color:${ctx.pal.border}">&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>`)}</div>`
    : ''
  const name = ctx.doc.brand.name ? `<div style="${s};color:${ctx.pal.muted}">${esc(ctx.doc.brand.name)}</div>` : ''
  const address = b.address ? `<div style="${s}">${inline(b.address, ctx).replace(/\n/g, '<br>')}</div>` : ''
  const note = b.note ? `<div style="${s};padding-top:12px">${inline(b.note, ctx)}</div>` : ''
  const unsub = b.unsubscribe
    ? `<div style="${s};padding-top:12px"><a href="{{unsubscribe_url}}" style="color:${ctx.pal.subtle};text-decoration:underline">Unsubscribe</a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;<a href="{{preferences_url}}" style="color:${ctx.pal.subtle};text-decoration:underline">Email preferences</a></div>`
    : ''
  return row(ctx, b, `<div style="text-align:center">${links}${name}${address}${note}${unsub}</div>`, [36, 44], {
    extra: `border-top:1px solid ${ctx.pal.border}`,
  })
}

function renderBlock(ctx: Ctx, b: Block): string {
  switch (b.kind) {
    case 'header':
      return header(ctx, b)
    case 'image':
      return imageBlock(ctx, b)
    case 'illustration':
      return illustration(ctx, b)
    case 'text':
      return text(ctx, b)
    case 'button':
      return button(ctx, b)
    case 'gallery':
      return gallery(ctx, b)
    case 'split':
      return split(ctx, b)
    case 'divider':
      return divider(ctx, b)
    case 'spacer':
      return spacer(ctx, b)
    case 'details':
      return details(ctx, b)
    case 'order':
      return order(ctx, b)
    case 'code':
      return code(ctx, b)
    case 'offer':
      return offer(ctx, b)
    case 'tracking':
      return tracking(ctx, b)
    case 'quote':
      return quote(ctx, b)
    case 'footer':
      return footer(ctx, b)
  }
}

/** Preview only: what a blank email shows until its first block is added. */
function emptyState(ctx: Ctx) {
  return `<tr><td class="px" style="padding:96px ${G}px"><div style="border:1px dashed ${ctx.pal.border};padding:56px 24px;text-align:center;font-family:${ctx.font.body}"><div style="font-size:15px;line-height:22px;color:${ctx.pal.text};font-weight:500">This email is empty</div><div style="padding-top:6px;font-size:13px;line-height:20px;color:${ctx.pal.subtle}">Add blocks from the panel: an illustration, text, a button, a footer.</div></div></td></tr>`
}

/* ───────────────────────────── document ───────────────────────────── */

/**
 * Rules applied below 620px. Exported so the PNG/PDF exporter can apply them
 * unconditionally (scoped under `prefix`) to capture the mobile layout.
 */
export function mobileRules(doc: EmailDoc, prefix = '') {
  const font = fontPairById(doc.style.fonts)
  const p = prefix ? `${prefix} ` : ''
  return [
    `${p}.container{width:100%!important}`,
    `${p}.px{padding-left:${layout.gutterMobile}px!important;padding-right:${layout.gutterMobile}px!important}`,
    `${p}.col{display:block!important;max-width:100%!important;width:100%!important;margin:0 0 24px 0!important}`,
    // Stacked images grow to the full column at their own ratio (still no crop).
    `${p}.col img{width:100%!important;max-width:100%!important;height:auto!important}`,
    `${p}.split-text{padding:0!important}`,
    `${p}.frame{height:auto!important}`,
    `${p}.row-gap{height:0!important;line-height:0!important}`,
    `${p}.h-display{font-size:${Math.round(TEXT_SIZES.display.mobile * font.headingScale)}px!important}`,
    `${p}.h-title{font-size:${Math.round(TEXT_SIZES.title.mobile * font.headingScale)}px!important}`,
    `${p}.h-body{font-size:${Math.round(TEXT_SIZES.body.mobile * font.headingScale)}px!important}`,
    `${p}.outer{padding:0!important}`,
  ].join('\n')
}

export function renderEmail(doc: EmailDoc, opts: RenderOptions = { mode: 'export' }): string {
  const { theme } = doc.style
  const pal = palettes[theme]
  const acc = accentById(doc.style.accent)[theme]
  const font = fontPairById(doc.style.fonts)
  const ctx: Ctx = { doc, pal, accent: acc, font, radius: buttonRadius[doc.style.buttonShape], opts }

  const visible = doc.blocks.filter((b) => !b.hidden)
  const body = visible.length
    ? visible.map((b) => renderBlock(ctx, b)).join('\n')
    : opts.mode === 'preview'
      ? emptyState(ctx)
      : ''
  const fontLink = font.googleHref
    ? `<!--[if !mso]><!--><link href="${font.googleHref}" rel="stylesheet"><!--<![endif]-->`
    : ''
  const preheader = doc.preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${pal.canvas};opacity:0">${esc(doc.preheader)}${'&nbsp;&zwnj;'.repeat(60)}</div>`
    : ''

  const previewCss =
    opts.mode === 'preview'
      ? `[data-block]{cursor:pointer;transition:box-shadow .15s ease}
[data-block]:hover{box-shadow:inset 0 0 0 1px ${theme === 'dark' ? 'rgba(255,255,255,.28)' : 'rgba(17,17,17,.18)'}}
[data-selected="true"]{box-shadow:inset 0 0 0 2px ${theme === 'dark' ? '#fafafa' : '#181818'}!important}
html{scrollbar-width:thin}`
      : ''

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="${theme}">
<meta name="supported-color-schemes" content="${theme}">
<title>${esc(doc.subject)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
${fontLink}
<style>
:root{color-scheme:${theme};supported-color-schemes:${theme}}
body{margin:0!important;padding:0!important;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
table,td{mso-table-lspace:0pt;mso-table-rspace:0pt;border-collapse:collapse}
img{-ms-interpolation-mode:bicubic;border:0;outline:none;text-decoration:none}
a{color:inherit}
a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}
u + #body a{color:inherit;text-decoration:none}
@media only screen and (max-width:620px){
${mobileRules(doc)}
}
${previewCss}
</style>
</head>
<body id="body" style="margin:0;padding:0;background:${pal.canvas};word-spacing:normal">
${preheader}
<div role="article" aria-roledescription="email" aria-label="${esc(doc.subject)}" lang="en" style="background:${pal.canvas}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${pal.canvas}" style="background:${pal.canvas}">
<tr><td class="outer" align="center" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="${layout.width}" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
<table role="presentation" class="container" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${pal.surface}" style="width:100%;max-width:${layout.width}px;margin:0 auto;background:${pal.surface}">
${body}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</div>
</body>
</html>`
}
