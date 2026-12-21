/**
 * Email document model.
 *
 * An email is an ordered list of blocks plus document-level settings
 * (theme, accent, fonts, brand). Every output — the live preview, the
 * dashboard thumbnails, and the PNG / PDF / HTML exports — is produced from
 * this one structure by `renderEmail()` so they can never drift apart.
 */

export type Purpose = 'transactional' | 'automation' | 'communication' | 'promotional' | 'campaign' | 'migration'
export type EmailTheme = 'light' | 'dark'
export type Align = 'left' | 'center'

export type FontPairId = 'editorial' | 'modern' | 'classic' | 'websafe'
export type AccentId = 'ink' | 'sand' | 'clay' | 'olive' | 'navy' | 'oxblood'
export type ButtonShape = 'square' | 'soft' | 'pill'

/**
 * How an image is placed in its slot.
 * - natural: shown at its own aspect ratio, never cropped (default)
 * - contain: placed inside a uniform frame, letterboxed, never cropped
 * - cover:   fills a uniform frame, cropped around the focal point
 */
export type ImageFit = 'natural' | 'contain' | 'cover'

export interface ImageRef {
  src: string
  alt: string
  /** Intrinsic pixel size; used for ratio maths. */
  w: number
  h: number
  /** Normalised focal point (0–1) used when the image is cropped. */
  focal?: { x: number; y: number }
}

export interface BlockBase {
  id: string
  hidden?: boolean
}

export interface HeaderBlock extends BlockBase {
  kind: 'header'
  align: Align
  linkLabel: string
  linkUrl: string
}

export interface ImageBlock extends BlockBase {
  kind: 'image'
  image: ImageRef
  /** Edge-to-edge (no side padding). */
  bleed: boolean
  fit: ImageFit
  /** Frame ratio (w / h) used by contain and cover. */
  ratio: number
  caption: string
  url: string
}

/** One isometric drawing per email purpose (see illustrations.ts). */
export type IllustrationId =
  | 'gallery-delivered'
  | 'private-gallery-access'
  | 'download-ready'
  | 'digital-download-purchase'
  | 'gallery-expiring'
  | 'selections-received'
  | 'print-order'
  | 'session-invoice'
  | 'session-booked'
  | 'welcome-client'
  | 'session-prep'
  | 'sneak-peek'
  | 'review-request'
  | 'anniversary'
  | 'studio-news'
  | 'mini-sessions'
  | 'print-sale'
  | 'gift-card'
  | 'referral'
  | 'rebook'
  | 'black-friday'
  | 'cart-reminder'
  | 'gallery-migration'

/**
 * What sits behind an illustration.
 * - none:  the drawing alone
 * - wash:  a soft accent-tinted circle
 * - panel: a full-width quiet panel, like a gallery cover without the photo
 */
export type IllustrationBackdrop = 'none' | 'wash' | 'panel'

/** A minimal vector drawing, used instead of photographs (see illustrations.ts). */
export interface IllustrationBlock extends BlockBase {
  kind: 'illustration'
  name: IllustrationId
  size: 'sm' | 'md' | 'lg'
  align: Align
  backdrop: IllustrationBackdrop
  /** Set only on export copies: the drawing rasterised to PNG for email clients. */
  baked?: ImageRef
}

export interface TextBlock extends BlockBase {
  kind: 'text'
  eyebrow: string
  heading: string
  body: string
  align: Align
  size: 'display' | 'title' | 'body' | 'small'
}

export interface ButtonBlock extends BlockBase {
  kind: 'button'
  label: string
  url: string
  align: Align
  variant: 'solid' | 'outline' | 'link'
  secondaryLabel: string
  secondaryUrl: string
}

export interface GalleryItem {
  image: ImageRef
  title: string
  meta: string
  url: string
}

export interface GalleryBlock extends BlockBase {
  kind: 'gallery'
  items: GalleryItem[]
  /** Items per row on desktop. Rows stack to one column on mobile. */
  columns: 1 | 2 | 3
  fit: ImageFit
  ratio: number
  align: Align
}

export interface SplitBlock extends BlockBase {
  kind: 'split'
  image: ImageRef
  side: 'left' | 'right'
  eyebrow: string
  heading: string
  body: string
  linkLabel: string
  linkUrl: string
}

export interface DividerBlock extends BlockBase {
  kind: 'divider'
}

export interface SpacerBlock extends BlockBase {
  kind: 'spacer'
  size: 'sm' | 'md' | 'lg'
}

export interface Row {
  label: string
  value: string
}

export interface DetailsBlock extends BlockBase {
  kind: 'details'
  title: string
  rows: Row[]
}

/** One product inside a package line. */
export interface PackagePart {
  title: string
  qty: string
  /** Short status, e.g. "In this email", "Ships separately". */
  note: string
  /** Delivered with this email (ticked); otherwise shown muted. */
  delivered: boolean
}

export interface OrderItem {
  image: ImageRef | null
  title: string
  meta: string
  qty: string
  price: string
  /** When set, the line is a package and these are its contents. */
  includes?: PackagePart[]
}

/**
 * What the right-hand column of an order summary shows.
 * - price:    each line's price, then the totals rows (receipts, invoices, carts)
 * - quantity: how many of each product the client receives, then a total
 *             item count; prices and totals are kept but not shown
 */
export type OrderShow = 'price' | 'quantity'

export interface OrderBlock extends BlockBase {
  kind: 'order'
  title: string
  items: OrderItem[]
  totals: Row[]
  /** Missing on drafts saved before this option existed: treated as 'price'. */
  show?: OrderShow
}

export interface CodeBlock extends BlockBase {
  kind: 'code'
  /** 'otp' renders spaced digits; 'coupon' renders a bordered promo code. */
  style: 'otp' | 'coupon'
  label: string
  code: string
  note: string
}

/**
 * A discount. Some offers need a coupon code and some are applied
 * automatically; some run between fixed dates, some for a set time after the
 * email arrives (automations), and some never expire.
 */
export type OfferRedeem = 'code' | 'automatic'
export type OfferValidity = 'none' | 'dates' | 'duration'

export interface OfferBlock extends BlockBase {
  kind: 'offer'
  /** Small label above the value, e.g. "Black Friday". */
  label: string
  /** The headline, e.g. "25% off". */
  value: string
  /** What it applies to, e.g. "Prints, albums and wall art". */
  appliesTo: string
  redeem: OfferRedeem
  code: string
  validity: OfferValidity
  /** ISO dates (YYYY-MM-DD); either may be empty. Used when validity is 'dates'. */
  startsOn: string
  endsOn: string
  /** Used when validity is 'duration'. */
  duration: number
  durationUnit: 'hours' | 'days'
  /** Fine print, e.g. "One use per client. Not valid on sessions." */
  terms: string
}

/**
 * A shipment or delivery tracking panel: carrier, tracking number and a
 * button to the carrier's tracking page. Transactional templates include one
 * hidden, so turning it on is one click.
 */
export interface TrackingBlock extends BlockBase {
  kind: 'tracking'
  /** Small label above the panel, e.g. "Shipment". */
  label: string
  carrier: string
  number: string
  /** Optional line such as "Estimated delivery: 12 December". */
  estimate: string
  buttonLabel: string
  /** Tracking page. Merge tags like {{tracking_url}} pass through. */
  url: string
}

export interface QuoteBlock extends BlockBase {
  kind: 'quote'
  text: string
  cite: string
}

export interface FooterBlock extends BlockBase {
  kind: 'footer'
  links: Row[]
  address: string
  note: string
  unsubscribe: boolean
}

export type Block =
  | HeaderBlock
  | ImageBlock
  | IllustrationBlock
  | TextBlock
  | ButtonBlock
  | GalleryBlock
  | SplitBlock
  | DividerBlock
  | SpacerBlock
  | DetailsBlock
  | OrderBlock
  | CodeBlock
  | OfferBlock
  | TrackingBlock
  | QuoteBlock
  | FooterBlock

export type BlockKind = Block['kind']

export interface Brand {
  name: string
  showLogo: boolean
  logo: ImageRef | null
  /** Variant used in dark emails. Auto-generated (inverted) on upload; replaceable. */
  logoDark?: ImageRef | null
  /** Rendered logo height in px. */
  logoHeight: number
}

export interface EmailStyle {
  theme: EmailTheme
  accent: AccentId
  fonts: FontPairId
  buttonShape: ButtonShape
}

export interface EmailDoc {
  id: string
  templateId: string
  name: string
  purpose: Purpose
  /** Automations and campaigns: when the email is sent. For reference only; not rendered. */
  trigger?: string
  subject: string
  preheader: string
  style: EmailStyle
  brand: Brand
  blocks: Block[]
  updatedAt: number
}

export interface Template {
  id: string
  name: string
  purpose: Purpose
  description: string
  /** Automations and campaigns: when the email is sent, e.g. "3 days before the gallery expires". */
  trigger?: string
  /** Words used to match a free-text brief to this template. */
  tags: string[]
  subject: string
  preheader: string
  /** Suggested defaults; the user's brand kit and choices override them. */
  style?: Partial<EmailStyle>
  blocks: () => Block[]
}

/** An email the user saved to start new ones from ("My templates"). */
export interface SavedTemplate {
  id: string
  name: string
  description: string
  /** The email as it was saved: blocks, style, brand, subject. */
  doc: EmailDoc
  updatedAt: number
}
