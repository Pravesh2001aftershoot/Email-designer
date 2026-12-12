# Architecture

Email Designer is a client-only React app. It has no backend: templates, drafts and the brand kit live in the browser, and every export is produced in the browser.

## Stack

| Concern | Choice | Why |
| --- | --- | --- |
| UI | React 18 + TypeScript, Vite | Fast dev loop, small surface, no framework lock-in |
| Styling (tool) | Plain CSS with design tokens (`src/styles/tokens.css`) | Mirrors the Storybook token layers 1:1; no utility framework needed |
| Styling (emails) | Inline styles generated in TypeScript | Email clients ignore external CSS and custom properties |
| PNG | `html-to-image` | Rasterises the real email DOM, including web fonts |
| PDF | `jsPDF` (lazy-loaded) | Places the raster in a single long page or A4 pages |
| HTML | Own renderer (`src/email/render.ts`) | Full control over email-client-safe markup |
| Persistence | `localStorage` | Drafts and brand kit survive reloads with no account |

## One model, one renderer

```
Template ──createDoc()──▶ EmailDoc ──renderEmail()──▶ HTML string
   (catalogue)          (blocks + style      │
                         + brand)            ├─▶ Editor preview (iframe, mode: 'preview')
                                             ├─▶ Dashboard thumbnails (scaled iframe)
                                             └─▶ Exports (bakeForExport → mode: 'export')
                                                    ├─ HTML: download / copy
                                                    ├─ PNG:  mount off-screen → html-to-image
                                                    └─ PDF:  PNG/JPEG → jsPDF
```

There is exactly one renderer, so the preview, thumbnails and all three export formats cannot drift apart. `mode: 'preview'` only adds `data-block` attributes (click-to-select) and a hover outline. Everything else is identical.

## Source map

```
src/
  email/                 ← framework-free core (no React)
    types.ts             EmailDoc, Block union, Brand, EmailStyle, Template
    tokens.ts            Email palettes (light/dark), accents, font pairs, layout constants
    brand.config.ts      Brand kit defaults and studio footer details (the file to maintain)
    blocks.ts            Block factories, sample photography, "Add block" defaults
    illustrations.ts     16 line illustrations as SVG, drawn in the email's palette + accent
    templates.ts         19 photographer → client templates across transactional / communication / promotional
    doc.ts               createDoc(): template + brand kit + overrides → EmailDoc
    intent.ts            Free-text brief → purpose + ranked templates
    images.ts            Ratio maths, justified rows, least-crop ratio, crop/invert via canvas
    render.ts            EmailDoc → email-safe HTML document
  export/
    exporters.ts         HTML / PNG / PDF pipelines
  components/
    Dashboard.tsx        Brief input, purpose filters, light/dark + logo toggles, grid, drafts, brand kit
    Editor.tsx           Top bar, Content / Brand / Style panel, live preview, undo/redo, mobile sheet
    BlockFields.tsx      Per-block forms, FitControl (natural / fit in frame / crop)
    BrandStyleFields.tsx Logo (incl. dark variant), brand name, theme, accent, typeface, button shape
    ImageInput.tsx       Upload / URL / alt text / focal point picker
    ExportDialog.tsx     PNG, PDF and HTML options
    EmailFrame.tsx       Live preview iframe + lazy scaled thumbnail
    ui/                  Primitives mapped to Storybook components
  hooks/store.ts         localStorage state, UI theme, drafts, media queries
  styles/                tokens.css (L0/L1 tokens, light + dark), app.css (components, layout)
```

`src/email/` imports nothing from React. It can move unchanged into a Node service (for example server-side HTML rendering) apart from the canvas helpers in `images.ts`, which need a DOM.

## Data model

- **`EmailDoc`**: `subject`, `preheader`, `style` (theme, accent, fonts, buttonShape), `brand` (name, showLogo, logo, logoDark, logoHeight) and an ordered `blocks[]`.
- **Blocks** (14 kinds): header, image, illustration, text, button, gallery, split, divider, spacer, details, order, code (OTP or coupon), quote, footer. Each kind has a factory in `blocks.ts`, a render function in `render.ts` and a form in `BlockFields.tsx`. To add a new kind, touch those three places plus the union in `types.ts`.
- **Templates** are functions returning fresh blocks, so ids are always unique. A template may suggest a theme, accent or font. `createDoc` applies those suggestions only while the user's brand kit is still on defaults, so a custom kit always wins.

### How each choice is applied

| Setting | Where it is chosen | Scope |
| --- | --- | --- |
| Brand kit (logo, name, accent, typeface, button shape) | Dashboard → Brand kit | Every thumbnail and every new email |
| Light / dark preview | Dashboard toolbar | Thumbnails; carried into the email you open |
| Logo on/off | Dashboard toolbar, or Editor → Brand | Per email (`brand.showLogo`) |
| Everything else | Editor | That email only |

## Template selection from a brief

`intent.ts` scores the brief deterministically. There is no network or model call.

1. **Purpose:** the brief is matched against keyword lists for transactional, communication and promotional. The purpose with most hits wins and becomes the active filter. The user can still override it with the chips.
2. **Ranking:** each template's `tags` and name are matched against the brief (multi-word tags score higher). Templates of the detected purpose get a small boost. Templates scoring at least half of the top score are marked "Best match".

## Images: any aspect ratio, minimal cropping

All logic is in `images.ts` and the gallery/image renderers.

| Mode | Behaviour | Crop |
| --- | --- | --- |
| **Natural** (default) | Single image: `width:100%; height:auto`. Row of images: justified, so every image in the row shares one height and its width is proportional to its own ratio (`justifyRow`). | None |
| **Fit in frame** | Uniform frames; each image is scaled inside a soft `surfaceAlt` frame (`containSize`). | None |
| **Crop** | Uniform frames filled around a user-set focal point. | Only what the ratio requires |

- **Least crop:** `leastCropRatio()` tries the common ratios (1:1, 4:5, 3:4, 2:3, 4:3, 3:2, 16:9) and picks the one with the smallest total crop loss across the images in the block. It is the default when switching to a framed mode, and is available as a one-click button.
- The fit panel shows the worst-case crop percentage, and warns above 30%.
- **Short last rows** (for example 2 images in a 3-per-row grid) reuse the previous row's height so items don't blow up.
- **Mobile:** columns stack and every image takes the full width at its own ratio, so there is still no crop.
- **Crop is baked for export.** The preview uses CSS `object-fit`. Before any export, `bakeForExport()` draws each cropped image to a canvas and replaces it with real pixels, because Outlook and Gmail don't reliably support `object-fit`.
- **Uploads** are read as data URIs and downscaled to 1600px wide (logos to 800px) to keep drafts small.

## Illustrations

Client galleries are private, so templates do not rely on photographs. `illustrations.ts` draws 16 minimal line illustrations (gallery, lock, download, hourglass, heart, print, album, receipt, check, calendar, camera, aperture, envelope, star, sun, gift) on one 160×120 canvas with one stroke weight.

- **Colours** are resolved per email: lines in the text colour, paper fills in the surface colour, one accent detail, and an optional wash (the accent at 10%, or 16% in dark emails). Changing the accent or theme redraws every illustration.
- **Backdrop:** `none`, `wash` (soft tinted circle) or `panel` (full-width `surfaceAlt` panel, like a gallery cover without the photo).
- **Preview** uses an SVG data URI. **Export** rasterises to PNG in `bakeForExport`, because Gmail and Outlook do not render SVG. The PNG is a data URI like uploads, so host it before a real send.
- Illustrations are decorative and rendered with `alt=""`.

## Email HTML

`render.ts` follows established email-development practice:

- A full-width canvas table holds a 600px card. Outlook gets an MSO ghost table at a fixed 600px.
- Multi-column rows (gallery, split) use the hybrid pattern: `display:inline-block` columns with `max-width`, a `font-size:0` parent to kill whitespace, and MSO conditional `<td>`s for Outlook. Columns sit side by side wherever there is room and stack on mobile via one media query. If a client strips the `<style>` block, they still wrap naturally.
- In a split block, `dir="rtl"` puts the image on the right on desktop while keeping it first when stacked.
- Buttons are bulletproof: a table cell plus a padded `<a>`, with no images or VML needed.
- All colours are resolved hex values. `color-scheme` and `supported-color-schemes` declare the chosen theme, so clients don't auto-invert a designed dark email.
- The preheader is a hidden div padded with `&nbsp;&zwnj;` so inbox previews don't pull in body text.
- Body text supports `**bold**` and `[label](url)`. Everything else is HTML-escaped, and URLs are normalised (`https://` is added when missing; merge tags like `{{unsubscribe_url}}` pass through).
- Fonts: each pair loads Google Fonts inside `<!--[if !mso]>`, with web-safe fallbacks (Georgia, Helvetica, Arial). Clients that block web fonts (Gmail, Outlook) get the fallback, which was chosen to keep the same character.

## Export pipeline (`exporters.ts`)

1. `bakeForExport(doc)` turns cropped images into real pixels and rasterises every illustration to a 3× PNG.
2. `renderEmail(baked, { mode: 'export' })` produces the final HTML.
3. Then, by format:
   - **HTML:** downloaded as `<name>.html` or copied to the clipboard. The dialog counts inline `data:` images (uploads and crops), which need hosting on a CDN before a real send.
   - **PNG:** the email body is mounted off-screen in the app document at a fixed width: 664px for desktop (600px card plus canvas), 375px for mobile. Its CSS is replaced with a scoped copy, and for the mobile capture the mobile rules are applied unconditionally rather than through a media query (which would follow the app's viewport, not the capture width). It is captured with `html-to-image` at 1×, 2× or 3×. The clone is reset to `position: static`; otherwise the off-screen offset produces a blank image.
   - **PDF:** the same capture as JPEG (quality 0.9) goes into jsPDF, either as one continuous page sized to the email or sliced into A4 pages. The image is embedded once and shared across pages (`alias`), which keeps files small: about 180 KB for a typical email, against about 15 MB when a PNG was embedded per page.

### Cross-origin images

PNG and PDF read image pixels, so remote images must send `Access-Control-Allow-Origin`. The bundled Unsplash samples do. Uploaded files always work. For a URL that doesn't allow it, the export dialog says so and suggests uploading the file instead. The Google Fonts stylesheet is loaded with `crossorigin="anonymous"` so fonts can be embedded in the raster.

## Theming

- **Tool UI:** `data-theme="light|dark"` on `<html>`, set before first paint from the saved choice (light, dark or system) in an inline script in `index.html`, then kept in sync by `useUiTheme`.
- **Emails:** `style.theme` picks `palettes.light` or `palettes.dark` and each accent's light or dark pair. The two themes are independent: a dark UI can edit a light email and vice versa.
- **Logos in dark emails:** on upload, `invertLogo()` creates a light version (colour inverted, alpha kept) as `brand.logoDark`. It is used automatically for dark emails and can be replaced with a hand-made one.

## Responsiveness (tool)

| Width | Layout |
| --- | --- |
| > 1100px | 380px panel + preview, desktop/mobile device toggle |
| 900–1100px | 340px panel |
| ≤ 900px | Preview fills the screen and renders the mobile email; the panel moves into a bottom sheet behind a floating **Edit** button; clicking a block in the preview opens the sheet on that block |
| ≤ 640px | Dialogs become bottom sheets, two-column template grid, single-column forms |

## Persistence

| Key | Contents |
| --- | --- |
| `ed:ui-theme` | `light` \| `dark` \| `system` |
| `ed:brand-kit:v1` | `BrandKit` (brand + style defaults) |
| `ed:drafts:v1` | Up to 30 `EmailDoc`s, most recent first |

Writes are debounced (250ms). If storage is full (usually large uploads), the dashboard shows a notice instead of failing. A draft is created on the first edit; opening a template alone does not create one.

## Known limits and next steps

- **Hosting images:** uploads and crops are embedded as data URIs in exported HTML. Gmail blocks data-URI images, so production sends need these hosted. Next step: an upload adapter (S3 or a CDN) that swaps URLs at export time.
- **Inverted logos:** inversion suits single-colour marks. Multi-colour logos should use the "Dark email version → Replace" slot.
- **Client testing:** the patterns used are standard, but the output has not been run through a rendering service (Litmus or Email on Acid). Do that before the first production send.
- **Collaboration:** drafts are per-browser. A backend (or an export/import of `EmailDoc` JSON) would be needed to share them.
