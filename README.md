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

Node 18 or newer is required. Without a Supabase project everything stays in your browser (`localStorage`). To let people sign in and keep their work in an account, see [Accounts](#accounts-supabase).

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

## Accounts (Supabase)

Signing in is optional. Signed out, the app works as before and saves to the browser. Signed in, drafts, **My templates**, the brand kit and uploaded images are saved to the person's account and follow them to any computer. The first time someone signs in on a browser, what that browser had saved is copied to their account.

People create an account with an email and password (**Sign in → Create account**) and sign in with the same. **Forgot password?** emails a link to choose a new one.

**Set up a project once:**

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [supabase/migrations/20261216000000_accounts.sql](supabase/migrations/20261216000000_accounts.sql). It creates the `emails`, `saved_templates` and `brand_kits` tables with row level security (each user sees only their own rows) and a public `email-images` storage bucket where each user can only add files to their own folder.
3. In **Authentication → URL Configuration**, set the Site URL to where the app runs and add it under Redirect URLs with `/**` on the end (for local work: `http://localhost:5173/**`). Confirmation and password-reset links send people back there.
4. In **Authentication → Sign In / Providers → Email**, choose whether new accounts must confirm their email. Off: sign-up is instant and needs no email at all. On: people must open a confirmation link before their first sign-in, which proves they own the address.
5. Copy `.env.example` to `.env.local` and fill in the project URL and anon (publishable) key from **Project Settings → API**. Restart `npm run dev`.

The anon key is safe to ship in the browser; row level security is what keeps data private. Never put the `service_role` key in this app.

Supabase's built-in email sender only delivers to members of your Supabase organisation, a few emails an hour. It is enough for password resets within the team. For confirmation emails, or resets for anyone else, add your own SMTP server under **Authentication → Emails**.

**Templates:** in the editor, **Save as template** stores the current email (blocks, style, brand, subject) under **My templates** on the dashboard. Saving again updates it, or choose **Save as new**. Opening one starts a new email as a copy, so the template itself never changes.

**Images:** when signed in, uploaded images and logos are stored in the `email-images` bucket and the email uses their public URLs, which is also what a real send needs.

## Brand kit config

All defaults live in [src/email/brand.config.ts](src/email/brand.config.ts): studio name, accent, typeface, button shape, footer links, address and footer notes. Templates never hard-code brand details. A kit saved in the browser (dashboard → Brand kit) overrides these defaults; clear `ed:brand-kit:v1` in localStorage to see config changes.

## Docs

- [architecture.md](architecture.md): how it works (data model, renderer, image maths, export pipeline, theming, limits)
- [designsystem.md](designsystem.md): tokens, typography, components and email styles, with their Storybook sources

Sample photography © the respective photographers on [Unsplash](https://unsplash.com), used under the Unsplash License.
