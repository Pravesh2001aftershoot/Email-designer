# Email Designer

A browser-based tool for designing premium, minimal client emails for photographers using **Aftershoot Galleries**. Describe what you are sending, pick from 19 templates (transactional, communication, promotional), make it yours, and export as **PNG**, **PDF** or **HTML**.

- **No photos required.** Client galleries are private, so every template leads with a detailed isometric illustration of what the email is about (a packed parcel for an order, an hourglass for an expiring gallery), coloured from your accent, instead of a photograph. Add an Image block only where sharing a picture is appropriate.
- **Photographer templates.** Gallery delivered, private gallery access, download ready, gallery expiring, selections received, print order, invoice, session booked, welcome letter, session reminder, sneak peek, review request, anniversary, studio news, mini sessions, print & album sale, gift a session, refer a friend, time for new photos.
- **Brief-driven browsing.** Type "wedding gallery is ready" or "autumn mini sessions". The dashboard detects the purpose and puts the best matches first.
- **Brand kit.** Upload your logo once; it previews across every template. Toggle the logo on or off on the dashboard or per email. A light version of the logo for dark emails is created automatically and can be replaced.
- **Light and dark** for the tool (light / dark / system) and, independently, for every email.
- **Any aspect ratio.** Images keep their natural ratio by default. Rows are justified (equal height, no crop). Uniform frames are optional, with letterboxing or a focal-point crop at the ratio that crops least.
- **Real email HTML.** 600px tables, inline styles, hybrid columns that stack on mobile, and Outlook fallbacks.
- **Mobile responsive.** On phones the preview fills the screen and editing happens in a bottom sheet.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Node 18 or newer is required. There is no backend; everything stays in your browser (`localStorage`).

## Using it

1. **Dashboard:** describe your email, or filter by *Transactional*, *Communication* or *Promotional*. Use the toolbar to preview all templates in **Light** or **Dark** and with the **Logo** on or off. Open **Brand kit** to set your logo, name, accent, typeface and button shape for all emails.
2. **Editor:**
   - **Content:** subject line, preview text, and the block list. Click any block in the preview to jump to its fields. Blocks can be hidden, reordered, duplicated, deleted or added.
   - **Brand:** show or hide the logo, upload or replace it (plus a dark-email version), set the logo height, brand name and header alignment.
   - **Style:** email theme, accent, typeface pair and button shape.
   - The top bar has a desktop/mobile preview toggle, the email light/dark switch, undo/redo (⌘Z / ⇧⌘Z) and the tool theme.
3. **Export:** choose PNG (desktop or mobile layout, at 1×, 2× or 3×), PDF (one long page or A4), or HTML (download or copy).

### Image tips

- Prefer **Natural**: nothing is ever cropped, whatever the shape of your photos.
- Use **Fit in frame** for product shots on white; it gives uniform tiles with no crop.
- Use **Crop** only when tiles must be full-bleed and uniform. Click the image to set its focal point, and use **Least crop** to pick the gentlest ratio.
- Images from other websites need cross-origin access to appear in PNG/PDF exports. Uploading the file always works.

### Before a real send

- Illustrations, uploaded and cropped images are embedded in the HTML as data URIs. Host them (CDN or your ESP's image library) and swap the URLs, since Gmail blocks data-URI images.
- Footer links use `{{unsubscribe_url}}` and `{{preferences_url}}` merge tags; map them to your ESP's syntax.
- Run the HTML through Litmus or Email on Acid once for your audience's clients.

## Brand kit config

All defaults live in [src/email/brand.config.ts](src/email/brand.config.ts): studio name, accent, typeface, button shape, footer links, address and footer notes. Templates never hard-code brand details. A kit saved in the browser (dashboard → Brand kit) overrides these defaults; clear `ed:brand-kit:v1` in localStorage to see config changes.

## Docs

- [architecture.md](architecture.md): how it works (data model, renderer, image maths, export pipeline, theming, limits)
- [designsystem.md](designsystem.md): tokens, typography, components and email styles, with their Storybook sources

Sample photography © the respective photographers on [Unsplash](https://unsplash.com), used under the Unsplash License.
