# Design system

Two surfaces share one design language:

1. **The tool**: dashboard and editor, styled with CSS tokens in `src/styles/tokens.css`.
2. **The emails**: generated with resolved hex values from `src/email/tokens.ts`, because email clients don't support CSS variables.

## Sources

- **Storybook (primary):** [storev3 Storybook → Gallery editor / CoverEditor](https://storev3-pi.vercel.app/storybook/?path=/docs/gallery-editor-covereditor--docs). Token values were read from the compiled Storybook CSS: the grey ramp, semantic roles (`surface-*`, `type-*`, `edge-*`, `primary`), `--radius: .75rem`, Geist as UI font, and Fraunces / Cormorant Garamond as display fonts.
- **Mood board:** [Pinterest — Email design](https://pin.it/5JGjHGZlD). The board needs a Pinterest login, so only the pins visible behind the login wall could be reviewed (an editorial serif "Dear …" welcome letter, quiet architectural and interior photography). These set the email direction below.

## Principles

1. **Quiet confidence.** Monochrome first; colour is reserved for one accent.
2. **Whitespace is the luxury.** Generous gutters (48px), tall section rhythm (32–44px), no boxes around content unless the box is the content (codes, frames).
3. **Editorial type.** A light display serif for headings with a neutral sans for body, small uppercase tracked eyebrows, and no bold display weights.
4. **Illustration before photography.** Client photos are private; emails lead with an isometric drawing of what the email announces, in the email's own greys with one accent part, never a stock photo.
5. **Images are never forced.** Natural aspect ratios by default; justified rows instead of crops (see architecture.md → Images).
6. **Hairlines over fills.** 1px `border` rules separate content; fills are kept for frames and codes.
7. **Same roles in light and dark.** Every component reads semantic tokens; themes only swap values.

## Tokens: tool

### L0: grey ramp (exact Storybook values)

| Token | Hex | Token | Hex |
| --- | --- | --- | --- |
| `grey-0` | `#ffffff` | `grey-500` | `#777777` |
| `grey-50` | `#fafafa` | `grey-550` | `#71717a` |
| `grey-75` | `#f6f6f6` | `grey-600` | `#5e5e5e` |
| `grey-100` | `#f4f4f5` | `grey-650` | `#52525b` |
| `grey-150` | `#e4e4e7` | `grey-700` | `#474747` |
| `grey-200` | `#e2e2e2` | `grey-750` | `#3f3f46` |
| `grey-250` | `#d4d4d8` | `grey-800` | `#303030` |
| `grey-300` | `#c6c6c6` | `grey-850` | `#242424` |
| `grey-350` | `#ababab` | `grey-900` | `#181818` |
| `grey-400` | `#a1a1aa` | `grey-925` | `#171717` |
| `grey-450` | `#919191` | `grey-950` | `#111111` |
|  |  | `grey-1000` | `#09090b` |

Status colours, used sparingly: `red-600 #dc2626` (error), `green-700 #15803d` (success), `amber-700 #b45309` (warning).

### L1: semantic roles

| Role | Light (Storybook) | Dark (derived) | Use |
| --- | --- | --- | --- |
| `surface-0` | grey-50 | grey-950 | App background |
| `surface-1` | grey-0 | grey-900 | Panels, cards, inputs |
| `surface-2` | grey-75 | grey-850 | Muted fills, chips, segmented track |
| `surface-3` | grey-150 | grey-800 | Hover on muted fills |
| `type-0` | grey-900 | grey-50 | Primary text |
| `type-1` | grey-700 | grey-300 | Secondary text, labels |
| `type-2` | grey-550 | grey-400 | Tertiary text, inactive tabs |
| `type-3` | grey-450 | grey-500 | Hints, placeholders |
| `primary` / `primary-foreground` | grey-900 / grey-50 | grey-50 / grey-900 | Primary buttons, selected chips, switch on |
| `edge-4` (`border`) | grey-150 | grey-800 | Hairlines, input borders |
| `edge-3` | grey-450 | grey-600 | Hover borders |
| `edge-focus` | grey-900 | grey-50 | Focus and selection outlines |
| `focus-halo` | grey-950 @ 5% | white @ 8% | 4px soft ring around focused inputs |

### Dark theme

The Storybook only ships light values. The dark theme is derived by mirroring the same ramp. Surfaces step up in lightness from `grey-950` (background) through `grey-900` (panels) to `grey-850` and `grey-800` (raised and muted), and text steps down from `grey-50`. The roles are unchanged, so no component has a dark-only style. The only exceptions are the switch thumb and the selected segment, which need extra contrast.

### Typography

| Token | Value |
| --- | --- |
| `font-sans` (UI) | **Geist**, then system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial |
| `font-serif` (display) | **Fraunces**, then Georgia, Times New Roman |
| `font-mono` | ui-monospace, SF Mono, Menlo, Consolas |

| Step | Size | Use |
| --- | --- | --- |
| 11 | 0.6875rem | Eyebrows (uppercase, +0.12em), tags |
| 12 | 0.75rem | Labels, hints |
| 13 | 0.8125rem | Small buttons, chips, card copy |
| 14 | 0.875rem | Body, inputs, buttons |
| 16 | 1rem | Dialog titles, hero sub, section titles |
| Display | clamp(2.25rem, 6vw, 3.5rem) | Dashboard hero, Fraunces 400, tracking −0.03em |

Weights: 400 body, 500 labels and buttons, 600 titles.

### Shape, space, depth, motion

| Token | Value | Use |
| --- | --- | --- |
| `radius` | 12px | Cards, block cards, inputs' containers |
| `radius-sm` | 8px | Inputs, selects |
| `radius-2xl` | 16px | Template cards, sheets, preview device |
| `radius-3xl` | 24px | Desktop dialogs |
| `radius-pill` | 999px | Buttons, chips, segmented, switch |
| Space | 4px grid: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 | |
| `shadow-1` | `0 1px 3px #00000026` (Storybook) | Switch thumb, selected segment |
| `shadow-2` | soft 24px lift | Brief input, card hover, preview |
| `shadow-3` | deep 64px lift | Dialogs, sheets, mobile dock |
| `ease-out` | cubic-bezier(0, 0, .2, 1) (Storybook) | Colour and opacity |
| `ease-spring` | cubic-bezier(.32, .72, 0, 1) | Sheets, card lift, switch |
| Durations | 120 / 200 / 320ms | fast / default / slow |

All motion is disabled under `prefers-reduced-motion`.

## Components: tool

Each primitive in `src/components/ui/primitives.tsx` maps to a Storybook story.

| Component | Storybook reference | Notes |
| --- | --- | --- |
| `Button` (primary, secondary, tertiary, clear; sm/md/lg) | Foundations / Button | Pill shape; tertiary = outlined surface-1 |
| `IconButton` (ghost, outline, muted, pressed) | Foundations / IconButton | 28 / 36px circles |
| `Switch` | Gallery editor / Switch | 36×20, spring thumb |
| `Segmented` | Gallery editor / Segmented | Pill track on surface-2, raised selected segment |
| `Tabs` | Foundations / Tabs | 2px primary indicator |
| `Field` + `TextInput` | Gallery editor / TextField | 40px, 8px radius, focus halo |
| `Select` | Foundations / Select | Native select, custom caret |
| `Slider` | Gallery editor / Slider | Filled track to value |
| `Swatches` | Gallery editor / Swatches | 32px dots, focus-ring selection |
| `Chip` (with count) | Foundations / Chip, CountBadge | Selected = primary fill |
| `Tag` (neutral, muted, dark, success) | Foundations / Tag | 22px, 6px radius |
| `Eyebrow` | Foundations / Eyebrow | 11px uppercase, +0.12em |
| `Dialog` | Primitives / BottomSheet | Centred dialog on desktop, bottom sheet ≤ 640px |
| `ImageInput` focal picker | Gallery editor / FocalPoint, FitThumb | Click to set focal point; crop window preview |
| Editor panel | Gallery editor / CoverEditor, EditorPane, SectionEditor | Tabbed panel, collapsible block cards |

## Tokens: emails

### Palettes (`src/email/tokens.ts`)

| Role | Light | Dark |
| --- | --- | --- |
| `canvas` (around the card) | `#f6f6f6` grey-75 | `#09090b` grey-1000 |
| `surface` (card) | `#ffffff` | `#171717` grey-925 |
| `surfaceAlt` (frames, codes) | `#f4f4f5` | `#242424` |
| `text` | `#181818` | `#fafafa` |
| `muted` (body) | `#52525b` | `#c6c6c6` |
| `subtle` (eyebrows, footer) | `#919191` | `#919191` |
| `border` | `#e4e4e7` | `#303030` |

### Accents

One accent per email, used for solid buttons only. Each has a light and dark pair chosen for AA contrast with its label.

| Accent | Light fill / label | Dark fill / label |
| --- | --- | --- |
| Ink (default) | `#181818` / `#fafafa` | `#fafafa` / `#181818` |
| Sand | `#8a7356` / white | `#d6c6ae` / `#181818` |
| Clay | `#9a5b40` / white | `#dba68b` / `#181818` |
| Olive | `#4f5a3c` / white | `#b5bf9c` / `#181818` |
| Navy | `#1e2a44` / white | `#a9b8d9` / `#181818` |
| Oxblood | `#6b1f2a` / white | `#d39aa2` / `#181818` |

### Typefaces (globally available, with web-safe fallbacks)

| Pair | Headings | Body | Fallback when web fonts are blocked |
| --- | --- | --- | --- |
| **Editorial** (default) | Cormorant Garamond 500 (×1.18 size) | Helvetica Neue / Helvetica / Arial | Georgia + Helvetica/Arial |
| **Modern** | Geist 500 | Geist | Helvetica / Arial |
| **Classic** | Fraunces 400 | Georgia | Georgia |
| **Web-safe** | Helvetica / Arial 600 | Helvetica / Arial | n/a (no web fonts) |

All web fonts are free Google Fonts. Every stack ends in fonts installed on effectively all devices (Georgia, Helvetica, Arial), so the design holds where web fonts aren't supported, for example in Gmail and Outlook.

### Email type scale

| Style | Desktop | Mobile | Line height | Tracking |
| --- | --- | --- | --- | --- |
| Display | 44px | 34px | 1.08 | −0.02em |
| Title | 30px | 26px | 1.18 | −0.01em |
| Heading | 22px | 20px | 1.3 | 0 |
| Small heading | 17px | 17px | 1.4 | 0 |
| Body | 15 / 25px | same | | |
| Small print | 13 / 20px | same | | |
| Eyebrow | 11px uppercase | same | | +0.18em |
| Footer | 12 / 19px | same | | links +0.06em |

Heading sizes are multiplied by the pair's scale (Cormorant ×1.18).

### Email layout

| Token | Value |
| --- | --- |
| Card width | 600px |
| Gutter | 48px desktop / 24px mobile |
| Column gap | 12px (images), 32px (split) |
| Section rhythm | 32–44px below blocks; 36–40px header padding |
| Buttons | 16×32px padding, 14px/500, +0.04em; Square 0 / Soft 8px / Pill 999px |
| Rules | 1px `border` |
| Order thumbnails | 72px square frame, image letterboxed (never cropped) |

## Writing style for templates

- Sentence case everywhere except eyebrows (uppercase via CSS).
- Short and calm: one idea per block and one primary action per email.
- Avoid exclamation marks and urgency clichés; for limited offers, state the deadline plainly ("Ends Sunday at midnight").
- Placeholder brand is "Maison Atelier"; replace it via the brand kit.
