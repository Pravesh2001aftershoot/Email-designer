# Handover: Email Designer

Purpose of this file: give someone (or a future you) enough context to rebuild this feature set in another project, or port pieces of it, without reading all 15k lines. It covers **what the product does, the UI logic, the data model, and what is portable vs. coupled**.

Companion docs (still useful, but see "Stale docs" below): [README.md](README.md), [architecture.md](architecture.md), [designsystem.md](designsystem.md).

---

## 1. What it is

A browser-based tool for photographers using **Aftershoot Galleries** to design client emails and export them as **PNG, PDF or HTML**.

- Pick a template (36 of them) or describe the email in a sentence and let the dashboard rank templates.
- Edit blocks in a side panel with a live preview.
- Every template leads with a generated **isometric illustration** (client galleries are private, so no photos).
- Brand kit (logo, name, accent, fonts, button shape) is set once and applied everywhere.
- Optional account (Supabase email + password) syncs drafts, saved templates, brand kit and uploaded images across devices. Signed out, everything stays in `localStorage`.

Stack: React 18 + TypeScript + Vite 8. No router, no state library, no CSS framework. Deps: `@supabase/supabase-js`, `html-to-image`, `jspdf`.

Live: https://emaildesigner-one.vercel.app (Vercel, auto-deploys `main`; Supabase free plan).

---

## 2. The one idea to keep: one model, one renderer

```
Template ──createDoc()──▶ EmailDoc ──renderEmail()──▶ HTML string
                                        ├─ Editor preview   (iframe, mode 'preview')
                                        ├─ Dashboard thumbs (scaled iframe)
                                        └─ Exports          (bakeForExport → mode 'export')
                                              ├ HTML  download / copy
                                              ├ PNG   off-screen mount → html-to-image
                                              └ PDF   JPEG → jsPDF (one long page or A4)
```

Preview, thumbnails and all exports come from the **same** `renderEmail()`, so they cannot drift. `mode: 'preview'` only adds `data-block` attributes (click-to-select) and a hover outline.

`src/email/` imports **no React**. It is the portable core.

---

## 3. Source map

```
src/
  App.tsx                  Two screens: Dashboard or Editor. `open: EmailDoc | null` is the whole "router".
  email/                   ← framework-free core
    types.ts               EmailDoc, Block union (16 kinds), Brand, EmailStyle, Template, SavedTemplate, Purpose
    templates.ts           36 templates + blank; PURPOSES list (the 6 filter chips)
    doc.ts                 createDoc(), toSavedTemplate(), docFromSaved()
    blocks.ts              block factories, createBlock(kind), cloneBlock(), uid(), SAMPLE photos, BLOCK_LABELS
    brand.config.ts        DEFAULT_KIT + STUDIO (footer links/address/notes). THE file to maintain defaults.
    tokens.ts              email palettes (light/dark), 6 accents, 4 font pairs, layout constants (resolved hex)
    render.ts              EmailDoc → email-safe HTML (tables, inline styles, Outlook ghost tables)
    images.ts              ratio maths, justifyRow, leastCropRatio, bakeForExport, invertLogo (needs DOM/canvas)
    intent.ts              free-text brief → purpose + ranked templates (deterministic keyword scoring)
    offer.ts               offer validity text (dates / duration), date formatting
    links.ts               inline `[label](url)` helpers shared by editor + renderer
    illustrations.ts       lookup, sizes, colour resolution, SVG → data URI
    illustrations.generated.ts  GENERATED (do not edit)
    iso-style.ts           maps the drawings' tone classes → palette + accent
  components/
    Dashboard.tsx          brief box, purpose chips, grid, drafts, My templates, brand kit dialog, account dialog
    Editor.tsx             top bar, Content/Brand/Style panel, preview, undo/redo, mobile sheet, save-as-template
    BlockFields.tsx        one form per block kind (+ FitControl, OfferFields)
    BrandStyleFields.tsx   logo (+dark variant), name, theme, accent, fonts, button shape
    ImageInput.tsx         upload / URL / alt / focal-point picker
    LinkableText.tsx       text field with a "Link" button (select words → add URL)
    ExportDialog.tsx       PNG / PDF / HTML options
    EmailFrame.tsx         EmailFrame (live iframe) + EmailThumb (lazy, scaled)
    UiThemeToggle.tsx
    ui/primitives.tsx      Button, IconButton, Switch, Segmented, Tabs, Field, TextInput, Select, Slider, Swatches, Chip, Tag, Eyebrow, Dialog
    ui/icons.tsx
  export/exporters.ts      buildHtml, exportHtml, PNG/PDF pipelines
  hooks/
    store.ts               usePersistentState, useUiTheme, useBrandKit, useDrafts, useSavedTemplates, useMediaQuery
    cloud.ts               useSyncedList / useSyncedValue: localStorage ⇄ Supabase, image hoisting
    auth.ts                useAuth, signIn/signUp/sendPasswordReset/setNewPassword/signOut
  lib/supabase.ts          client or null when env vars are missing
  styles/                  tokens.css (tool tokens, light+dark), app.css (all component CSS)
scripts/illustrations/     build script + 23 figure modules + vendored Anatomy iso kit
supabase/migrations/       20261216000000_accounts.sql
```

---

## 4. Data model (what you must copy to reproduce behaviour)

All of it is in [src/email/types.ts](src/email/types.ts). Key shapes:

- **`EmailDoc`**: `id, templateId, name, purpose, trigger?, subject, preheader, style, brand, blocks[], updatedAt`.
- **`EmailStyle`**: `theme ('light'|'dark'), accent (ink|sand|clay|olive|navy|oxblood), fonts (editorial|modern|classic|websafe), buttonShape (square|soft|pill)`.
- **`Brand`**: `name, showLogo, logo, logoDark?, logoHeight`.
- **`Purpose`**: `transactional | automation | communication | promotional | campaign | migration`.
- **`Template`**: `{id, name, purpose, description, trigger?, tags[], subject, preheader, style?, blocks: () => Block[]}`. `blocks` is a **function** so every instantiation gets fresh ids.
- **`SavedTemplate`**: `{id, name, description, doc, updatedAt}` ("My templates").

**Blocks (16 kinds):** header, image, illustration, text, button, gallery, split, divider, spacer, details, order, code (otp | coupon), offer, tracking, quote, footer. All carry `id` and optional `hidden`.

To add a block kind, touch four places: the union in `types.ts`, a factory + `BLOCK_LABELS` + `createBlock` in `blocks.ts`, a renderer in `render.ts`, a form in `BlockFields.tsx` (plus a `summary()` case in `Editor.tsx` for the list row).

Backwards-compat conventions already in the model (copy the habit): new fields are optional and treated as a default when missing (`OrderBlock.show` missing → `'price'`); renamed illustration ids are mapped by `resolveIllustration()`.

---

## 5. UI logic

### 5.1 App shell ([App.tsx](src/App.tsx))
- `useUiTheme` (tool light/dark/system) → `data-theme` on `<html>`; an inline script in `index.html` sets it before first paint to avoid a flash.
- `useAuth` → `{user, ready, recovering}`. App renders **nothing until `ready`** so signed-in users never see local data first.
- Three synced stores: brand kit, drafts, saved templates. All take `user`.
- `open` set → `<Editor key={open.id}>`; else `<Dashboard>`. Editor is remounted per email (key) so undo history never leaks between emails.
- Sign-out first `flush()`es all pending debounced cloud writes.

### 5.2 Dashboard ([Dashboard.tsx](src/components/Dashboard.tsx))
- **Brief box** → `rankTemplates(brief)` (see 5.5). Detected purpose auto-selects the chip ("Looks like a promotional email"); chips can override. Top-scoring templates get a **Best match** tag.
- **Chips**: All + one per purpose, with counts. Clicking the active chip returns to All.
- **Toolbar**: preview Light/Dark and Logo on/off. These are carried into the email you open (`onOpenTemplate(t, {theme, showLogo})` → `createDoc(t, kit-with-showLogo, {theme})`).
- **Grid** of `EmailThumb`s. Thumbnails are `renderEmail(doc, {mode:'export'})` memoised per template/theme/logo/kit. Automation/campaign/migration cards show a clock row: "Sends: <trigger>" (campaigns say "Send:").
- Sections for **Drafts** (up to 30) and **My templates** (up to 100), each deletable.
- **Brand kit dialog** edits the kit (logo, name, accent, fonts, button shape).
- **Account dialog**: sign in / create account / forgot password; **NewPasswordDialog** opens automatically when `recovering` (user arrived via a reset link).

### 5.3 Editor ([Editor.tsx](src/components/Editor.tsx))
- **`useHistory`**: whole-doc undo/redo, max 60 steps, edits within 600 ms coalesce into one step (so typing is one undo). ⌘Z / ⇧⌘Z.
- Panel tabs: **Content** (subject, preheader, trigger note for automation/campaign/migration, block list, Add block), **Brand**, **Style**.
- Block list: click to expand its form; hide, reorder, duplicate (`cloneBlock` gives fresh ids), delete. Empty email shows `QUICK_ADD` (header, illustration, image, text, button, footer).
- **Click-to-select**: clicking a block in the preview (iframe `data-block`) selects it in the panel; on mobile it opens the sheet on that block. `renderEmail` is re-run with `selectedId` for the outline.
- Preview is `useMemo(renderEmail(doc, {mode:'preview', selectedId}))` → `EmailFrame`.
- **`EmailFrame`** rewrites the iframe document in place (`doc.open/write/close`, no `srcdoc` reload) so scroll position survives keystrokes; sizes the iframe to content height via `ResizeObserver` + image `load` + `fonts.ready`; blocks link navigation.
- **Autosave**: a draft is created on the **first edit**, not on open. `onSave` goes to `upsert` in the drafts store.
- **Save as template** dialog: saving again updates the same template (`savedAs.id`), or "Save as new".
- Top bar: back, desktop/mobile device toggle, email light/dark, undo/redo, tool theme, Export.

### 5.4 Responsive behaviour (tool)
| Width | Layout |
| --- | --- |
| > 1100px | 380px panel + preview, desktop/mobile device toggle |
| 900–1100px | 340px panel |
| ≤ 900px | preview fills the screen and renders the **mobile** email; panel becomes a bottom sheet behind a floating **Edit** button (`useMediaQuery('(max-width: 900px)')`) |
| ≤ 640px | dialogs become bottom sheets, 2-column template grid, single-column forms |

### 5.5 Brief → template ranking ([intent.ts](src/email/intent.ts))
Deterministic, offline, no model call.
1. `classifyPurpose`: count keyword hits per purpose (`PURPOSE_WORDS`). Highest wins; **ties resolve by object key order**, so narrow categories (migration, automation, campaign) are listed before broad ones they overlap with. Preserve that order if you port it.
2. `scoreTemplate`: each matching tag +2 (multi-word tag +3), name match +3, same-purpose +1.5.
3. "Best match" = score > 1.5 and ≥ half of the top score.
Single-word matching uses `\bword` (prefix match); multi-word and `%` use substring.

### 5.6 Per-field UI behaviours worth reproducing
- **Inline links in text** ([links.ts](src/email/links.ts), [LinkableText.tsx](src/components/LinkableText.tsx)): stored as `[label](url)`. Users never type the syntax: select words → Link → URL field. `addLink` trims whitespace, rejects overlaps/brackets/newlines, and re-uses an existing link if the selection is inside one. Body also supports `**bold**`; blank line = paragraph.
- **Images (3 fit modes)**: `natural` (default, never cropped; rows are *justified*: shared height, width ∝ ratio), `contain` (uniform frame, letterboxed), `cover` (uniform frame, crop around focal point). Switching to a framed mode defaults to `leastCropRatio()` (tries 1:1, 4:5, 3:4, 2:3, 4:3, 3:2, 16:9). Panel shows worst-case crop % and warns above 30%. Short last rows reuse the previous row height.
- **Offer block** ([offer.ts](src/email/offer.ts)): `redeem` = code | automatic; `validity` = none | dates | duration (hours/days). `validityText()` produces the plain-language line; `datesInverted()` drives a validation message. The same helpers are used by editor summary and renderer.
- **Order block**: `show: 'price' | 'quantity'`; lines can be **packages** (`includes[]` with ticked/muted parts), so the same block works for receipts, carts and "what's in this delivery".
- **Logo**: on upload an inverted variant (`invertLogo`) is made as `logoDark`; auto-used in dark emails, replaceable for multi-colour logos.
- **Uploads** are downscaled (images 1600px wide, logos 800px) to keep drafts small.
- **Tracking block**: `{label, carrier, number, estimate, buttonLabel, url}`. Added **hidden** to all 8 transactional templates (just above the footer), so a photographer turns it on with the block's show/hide toggle. `url` defaults to the `{{tracking_url}}` merge tag; the button is omitted if the URL is empty. It is also in Add block for any email.
- **Illustration block**: size `sm|md|lg` (200/300/420 px), align, backdrop `none|wash|panel`.

---

## 6. Rendering rules (email compatibility)

Implemented in [render.ts](src/email/render.ts); this is the part most worth lifting verbatim.

- Full-width canvas table → 600px card; Outlook gets an MSO ghost table at fixed 600px.
- **Hybrid columns** (gallery, split): `display:inline-block` + `max-width`, parent `font-size:0`, MSO conditional `<td>`s. Side by side when there is room, stacked via one media query; still wraps naturally if a client strips `<style>`. Split uses `dir="rtl"` to put the image right on desktop yet first when stacked.
- **Bulletproof buttons**: table cell + padded `<a>`, no VML/images.
- **All colours are resolved hex** (email clients ignore CSS variables). `color-scheme` / `supported-color-schemes` declare the theme so clients don't auto-invert dark designs.
- **Preheader**: hidden div padded with `&nbsp;&zwnj;` so inboxes don't pull body text.
- Text is HTML-escaped; only `**bold**` and `[label](url)` become markup. URLs get `https://` if missing; merge tags like `{{unsubscribe_url}}` pass through untouched.
- Fonts: Google Fonts inside `<!--[if !mso]>` with web-safe fallbacks (Georgia / Helvetica / Arial) chosen to keep the same character. Gmail/Outlook use the fallback.
- Footer uses `{{unsubscribe_url}}` / `{{preferences_url}}`; map to your ESP's syntax.
- Illustrations are decorative: `alt=""`.

### Export-only baking (`bakeForExport` in images.ts)
Before any export:
1. Cropped images are redrawn on a canvas into real pixels (Outlook/Gmail don't reliably honour `object-fit`).
2. Illustrations are rasterised from SVG to **3× PNG** (Gmail/Outlook don't render SVG). Preview uses the SVG data URI.

### PNG/PDF pitfalls (already solved, don't re-learn)
- Mount the email off-screen at fixed width (664 desktop, 375 mobile) with a **scoped copy of its CSS**; for mobile apply the mobile rules unconditionally (a media query would follow the app viewport).
- Reset the clone to `position: static` or the off-screen offset yields a blank image.
- PDF embeds the image **once** with an alias across A4 pages (~180 KB vs ~15 MB).
- Remote images need CORS for raster export; Google Fonts link has `crossorigin="anonymous"`. Uploads always work.

---

## 7. Illustrations pipeline

- 23 figures, one module per drawing in `scripts/illustrations/figures/<id>.mjs`, built with the vendored **Anatomy** iso kit (MIT).
- `npm run illustrations` regenerates `src/email/illustrations.generated.ts` (SVG body strings) and `scripts/illustrations/out/preview.html`. `node scripts/illustrations/build.mjs <id> --big` previews one without writing the generated file.
- Drawings carry only class names (4 side shades, a top, line tones `hi`→`faint`, one `lit` part). `iso-style.ts` resolves them per email from the palette; the `lit` part takes the **accent**. Changing accent/theme redraws everything.
- To add one: new figure module + add its id to `IllustrationId` in types.ts + rerun the script + point a template at it.
- 5 migration templates share the `gallery-migration` drawing.

---

## 8. Templates

36 templates in [templates.ts](src/email/templates.ts) plus a `blank`:

| Purpose | Count | Examples |
| --- | --- | --- |
| transactional | 8 | gallery-delivered, private-gallery-access, download-ready, selections-received, print-order, digital-download-purchase, session-invoice, session-booked |
| automation | 7 | gallery-live, gallery-expiring, gallery-final-day, early-bird, sale-live, sale-ending, cart-reminder |
| communication | 6 | welcome-client, session-prep, sneak-peek, review-request, anniversary, studio-news |
| promotional | 5 | mini-sessions, print-sale, gift-card, referral, rebook |
| campaign | 5 | black-friday, holiday-deadline, valentines-day, mothers-day, fathers-day |
| migration | 5 | request-received, in-progress, paused, cancelled, complete |

- `trigger` (when it sends) is shown on cards and in the editor for automation/campaign/migration; it is **reference only, never rendered** into the email.
- Templates are **brand-neutral**: no studio name/colour/font hard-coded. Everything visual comes from `brand.config.ts`.
- **Style precedence** in `createDoc`: template suggestion (accent/fonts only while the kit is still on defaults) → user's kit → explicit overrides (dashboard theme toggle). A customised kit always wins.
- New purpose checklist: add to `Purpose` type, `PURPOSES` array (label/hint/phrase), `PURPOSE_WORDS` in intent.ts (mind key order), `TRIGGER_PURPOSES` in Editor.tsx if it has triggers, and any purpose-based copy in Dashboard.

---

## 9. Persistence and accounts

### Signed out
`localStorage` keys: `ed:ui-theme`, `ed:brand-kit:v1`, `ed:drafts:v1` (≤30), `ed:saved-templates:v1` (≤100). Writes debounced 250 ms; on quota error the dashboard shows a notice rather than failing.

### Signed in (Supabase), [cloud.ts](src/hooks/cloud.ts)
- Tables `emails`, `saved_templates` (`user_id, id, name, data jsonb, updated_at`, PK `(user_id,id)`) and `brand_kits` (PK `user_id`). **RLS on; own rows only** for select/insert/update/delete.
- `useSyncedList(table, localKey, user, limit)` / `useSyncedValue(localKey, initial, user)`: same API as the local hooks, so components don't know which backend they use. Cloud writes are **debounced 800 ms per row**; `flush()` writes everything pending (used on sign-out).
- **First sign-in import**: local items missing from the account are pushed up once (`ed:imported:<table>:<userId>` flag). Brand kit: account starts with this browser's kit if none exists.
- **Image hoisting**: before each write, every `data:image/…` string inside the payload is uploaded to the public `email-images` bucket (path `<userId>/<sha256-32>.<ext>`, content-hash so the same image is stored once; 10 MB limit; png/jpeg/gif/webp/svg) and replaced with its public URL. This also solves the "host your images" problem for real sends.
- Bucket policies: authenticated users can insert/delete only inside their own `<userId>/` folder; bucket is public because recipients open emails without signing in.
- Auth ([auth.ts](src/hooks/auth.ts)): email + password; min password 8; friendly error mapping; sign-up detects an existing address (Supabase returns empty `identities`); `PASSWORD_RECOVERY` event flips `recovering`; auth state change keeps the `user` object stable across token refreshes so sync effects don't restart.
- [lib/supabase.ts](src/lib/supabase.ts): returns `null` when env vars are missing, and **the whole app degrades to local-only**. It also strips any path from `VITE_SUPABASE_URL` (a pasted `/rest/v1/` breaks sign-in). Key var: `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`).

### Schema change workflow
No Supabase CLI or Docker on the dev machine. Add a **new** migration file in `supabase/migrations/` (never edit the applied `20261216000000_accounts.sql`) and run it by hand in the Supabase SQL Editor. Test cloud flows with a mocked Supabase API in headless Chrome.

### Supabase dashboard settings the app depends on
- Auth → URL Configuration: Site URL = deployed origin; Redirect URLs include `<origin>/**` (and `http://localhost:5173/**`).
- Auth → Email provider: choose whether sign-up needs confirmation.
- Built-in mailer only reaches org members and is rate-limited; **custom SMTP not yet configured**.

---

## 10. Theming and design tokens

- **Tool UI**: CSS custom properties in [tokens.css](src/styles/tokens.css) (grey ramp L0 → semantic L1 roles, light + dark), mirroring the Aftershoot **storev3 Storybook** tokens (Geist UI font, `--radius: .75rem`). Components in [app.css](src/styles/app.css) read semantic roles only.
- **Emails**: the same grey ramp as resolved hex in `email/tokens.ts`. Two themes × six accents, each accent has a contrast-checked fill/on pair per theme.
- Tool theme and email theme are **independent** (dark tool can edit a light email).
- Design principles: quiet confidence (monochrome + one accent), generous whitespace (48px gutters), editorial type (light display serif + neutral sans), illustration before photography, hairlines over fills. Details in [designsystem.md](designsystem.md).

---

## 11. Portability guide

| Piece | Portable? | Notes |
| --- | --- | --- |
| `src/email/*` (types, blocks, templates, render, tokens, intent, offer, links, doc) | **Yes, as-is** | No React. Runs in Node for server-side rendering. |
| `images.ts` | Mostly | Ratio/justify maths are pure; `bakeForExport`, `invertLogo`, `loadImage` need DOM + canvas (browser or `node-canvas`). |
| `illustrations*.ts`, `iso-style.ts` | Yes | Pure strings. Rebuild requires Node + the vendored kit. |
| `exporters.ts` | Browser only | Needs DOM, `html-to-image`, `jspdf`. HTML export alone is server-safe. |
| `hooks/cloud.ts`, `auth.ts`, `lib/supabase.ts` | Portable to any React + Supabase app | Swap the table/bucket names. Requires the migration. |
| `hooks/store.ts` | Yes | Plain React. |
| `components/*` | React 18 | Depend on `ui/primitives.tsx` + `app.css` classes + `tokens.css`. To embed in another design system, replace primitives (same prop shapes) and map token names. |
| `EmailFrame` | Yes | Pure React + iframe. |

**Porting into another React app (recommended order)**
1. Copy `src/email/` untouched. Edit `brand.config.ts` for the new brand.
2. Copy `EmailFrame.tsx`; render `renderEmail(doc, {mode:'preview'})` into it.
3. Copy `BlockFields.tsx`, `LinkableText.tsx`, `ImageInput.tsx`, `BrandStyleFields.tsx` and replace `ui/primitives` imports with your design system.
4. Copy `useHistory` from Editor.tsx for undo/redo.
5. Add `exporters.ts` + `ExportDialog.tsx` if you need PNG/PDF.
6. Add `cloud.ts`/`auth.ts` + the migration only if you need accounts.

**Using it to render emails server-side**: import `renderEmail` and call it with `{mode:'export'}`. Replace `data:` images with hosted URLs first (see below). `bakeForExport` is the only step that needs a DOM.

**Related sibling code on this machine**: `/Users/praveshagrawal/Desktop/Live Canvas/canvas-composer/src/components/gallery` (gallery editor UI: `Canvas`, `GalleryEditor`, `LeftPanel`, `Rightsidepanel`, `templates/`). It was added as a working directory for this project; nothing in this repo imports it, so there is no code dependency, only a design-language relationship via the storev3 tokens.

---

## 12. Known limits / gotchas

1. **Data-URI images in exports.** Uploads, crops and baked illustrations are embedded as `data:` URIs in exported HTML. Gmail blocks them. Signed-in users get hosted URLs for saved data (hoisting), but the **export path still inlines** baked illustrations and crops. Production sends need an upload adapter (S3/CDN) that swaps URLs at export time. The export dialog counts inline images via `countInlineImages`.
2. **Not tested in Litmus / Email on Acid.** Patterns are standard, output is unverified across real clients.
3. **Inverted logos** suit single-colour marks only; others need the manual "Dark email version" replacement.
4. **Cross-origin images** without CORS headers break PNG/PDF (not HTML).
5. **Stale brand-kit cache**: a saved kit overrides `brand.config.ts`. Clear `ed:brand-kit:v1` to see config edits (or the account row when signed in).
6. **Drafts cap**: 30 drafts, 100 saved templates; oldest silently drop.
7. **Cloud conflict handling is last-write-wins** per row; no multi-tab merge or realtime.
8. **Email `trigger` is metadata only**; nothing sends mail. There is no ESP integration.
9. **Merge tags** (`{{unsubscribe_url}}`, `{{preferences_url}}`) are placeholders.
10. `vite.config.ts` loads LocatorJS (JSX source tags) in **dev only**.
11. Build: `npm run build` = `tsc -b && vite build`; `npm run typecheck` for types only. Node 18+.

### Stale docs
[README.md](README.md) and [architecture.md](architecture.md) were written before several features and are partly out of date: they say "19 templates", "14 block kinds", "client-only / no backend", and omit the **offer** block, **Automations / Campaigns / Gallery migration** purposes, and the persistence keys `ed:saved-templates:v1`. The README's Accounts section is current. Treat **this file** and the source as the truth; update the older docs if you keep them.

---

## 13. Quick start

```bash
npm install
cp .env.example .env.local   # optional: add VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY; omit for local-only mode
npm run dev                  # http://localhost:5173
npm run illustrations        # only after editing scripts/illustrations/figures/*
npm run build
```

Recent history (for orientation): accounts via Supabase added 2026-12-16; sign-in switched from emailed link to email + password; Gallery migration templates (received, in progress, paused, cancelled, complete) and their illustration added; "delivery" templates removed last.
