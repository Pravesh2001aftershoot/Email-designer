import { STUDIO } from './brand.config'
import type {
  Block,
  BlockKind,
  ButtonBlock,
  CodeBlock,
  DetailsBlock,
  FooterBlock,
  GalleryBlock,
  GalleryItem,
  HeaderBlock,
  IllustrationBlock,
  ImageBlock,
  ImageRef,
  OfferBlock,
  OrderBlock,
  QuoteBlock,
  TrackingBlock,
  SpacerBlock,
  SplitBlock,
  TextBlock,
} from './types'

/** Block factories with sensible defaults. Templates and "Add block" both use these. */

let counter = 0
export const uid = () => `b${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

const u = (id: string, w: number, h: number, alt: string): ImageRef => ({
  src: `https://images.unsplash.com/photo-${id}?w=1200&q=80&auto=format`,
  alt,
  w,
  h,
})

/** Sample photography (Unsplash, CORS-enabled). Deliberately mixed aspect ratios. */
export const SAMPLE = {
  watch: u('1523275335684-37898b6baf30', 1200, 872, 'Minimal white smartwatch'),
  sneaker: u('1491553895911-0055eca6402d', 1200, 1200, 'Black running shoe'),
  camera: u('1526170375885-4d8ecf77b99f', 1200, 800, 'Instant camera on grey'),
  rail: u('1490481651871-ab68de25d43d', 1200, 800, 'Neutral clothing on a rail'),
  armchair: u('1586023492125-27b2c045efd7', 1200, 1059, 'Interior with a mustard armchair'),
  house: u('1600585154340-be6161a56a0c', 1200, 800, 'Modern house at dusk'),
  sofa: u('1493663284031-b7e3aefcae8e', 1200, 800, 'Living room with grey sofa'),
  skincare: u('1556228578-8c89e6adf883', 1200, 1800, 'Skincare bottle on sand'),
  cosmetics: u('1522335789203-aabd1fc54bc9', 1200, 785, 'Cosmetics on marble'),
  coffee: u('1495474472287-4d71bcdd2085', 1200, 800, 'Two coffees from above'),
  phone: u('1511707171634-5f897ff02aa9', 1200, 1200, 'Smartphone on a desk'),
  knit: u('1434389677669-e08b4cac3105', 1200, 1722, 'Cream knit on a hanger'),
  shopping: u('1483985988355-763728e1935b', 1200, 800, 'Woman carrying shopping bags'),
  winter: u('1487412720507-e7ab37603c6f', 1200, 800, 'Portrait in winter knitwear'),
  linen: u('1506629082955-511b1aa562c8', 1200, 1800, 'Detail of linen trousers'),
  studio: u('1519710164239-da123dc03ef4', 1200, 1800, 'White interior with a round table'),
  corridor: u('1497366216548-37526070297c', 1200, 801, 'Quiet office corridor'),
  lounge: u('1524758631624-e2822e304c36', 1200, 800, 'Bright lounge with designer lamp'),
  store: u('1441986300917-64674bd600d8', 1200, 801, 'Boutique interior'),
} satisfies Record<string, ImageRef>

export const header = (p: Partial<HeaderBlock> = {}): HeaderBlock => ({
  id: uid(),
  kind: 'header',
  align: 'center',
  linkLabel: '',
  linkUrl: '{{view_in_browser_url}}',
  ...p,
})

export const image = (img: ImageRef, p: Partial<ImageBlock> = {}): ImageBlock => ({
  id: uid(),
  kind: 'image',
  image: img,
  bleed: false,
  fit: 'natural',
  ratio: 4 / 5,
  caption: '',
  url: '',
  ...p,
})

export const illustration = (name: IllustrationBlock['name'], p: Partial<IllustrationBlock> = {}): IllustrationBlock => ({
  id: uid(),
  kind: 'illustration',
  name,
  size: 'md',
  align: 'center',
  backdrop: 'wash',
  ...p,
})

export const text = (p: Partial<TextBlock> = {}): TextBlock => ({
  id: uid(),
  kind: 'text',
  eyebrow: '',
  heading: '',
  body: '',
  align: 'center',
  size: 'title',
  ...p,
})

export const button = (p: Partial<ButtonBlock> = {}): ButtonBlock => ({
  id: uid(),
  kind: 'button',
  label: 'Continue',
  url: 'https://example.com',
  align: 'center',
  variant: 'solid',
  secondaryLabel: '',
  secondaryUrl: '',
  ...p,
})

export const item = (img: ImageRef, title = '', meta = '', url = ''): GalleryItem => ({ image: img, title, meta, url })

export const gallery = (items: GalleryItem[], p: Partial<GalleryBlock> = {}): GalleryBlock => ({
  id: uid(),
  kind: 'gallery',
  items,
  columns: Math.min(3, Math.max(1, items.length)) as 1 | 2 | 3,
  fit: 'natural',
  ratio: 4 / 5,
  align: 'left',
  ...p,
})

export const split = (img: ImageRef, p: Partial<SplitBlock> = {}): SplitBlock => ({
  id: uid(),
  kind: 'split',
  image: img,
  side: 'left',
  eyebrow: '',
  heading: 'Heading',
  body: 'A short supporting line.',
  linkLabel: '',
  linkUrl: 'https://example.com',
  ...p,
})

export const divider = (): Block => ({ id: uid(), kind: 'divider' })
export const spacer = (size: SpacerBlock['size'] = 'md'): SpacerBlock => ({ id: uid(), kind: 'spacer', size })

export const details = (rows: DetailsBlock['rows'], title = ''): DetailsBlock => ({ id: uid(), kind: 'details', title, rows })

export const order = (p: Partial<OrderBlock> = {}): OrderBlock => ({
  id: uid(),
  kind: 'order',
  title: 'Order summary',
  items: [],
  totals: [],
  ...p,
})

export const code = (p: Partial<CodeBlock> = {}): CodeBlock => ({
  id: uid(),
  kind: 'code',
  style: 'otp',
  label: '',
  code: '000000',
  note: '',
  ...p,
})

export const offer = (p: Partial<OfferBlock> = {}): OfferBlock => ({
  id: uid(),
  kind: 'offer',
  label: '',
  value: '20% off',
  appliesTo: '',
  redeem: 'code',
  code: 'SAVE20',
  validity: 'none',
  startsOn: '',
  endsOn: '',
  duration: 7,
  durationUnit: 'days',
  terms: '',
  ...p,
})

export const tracking = (p: Partial<TrackingBlock> = {}): TrackingBlock => ({
  id: uid(),
  kind: 'tracking',
  label: 'Shipment',
  carrier: '',
  number: '',
  estimate: '',
  buttonLabel: 'Track your package',
  url: '{{tracking_url}}',
  ...p,
})

export const quote = (textValue: string, cite = ''): QuoteBlock => ({ id: uid(), kind: 'quote', text: textValue, cite })

export const footer = (p: Partial<FooterBlock> = {}): FooterBlock => ({
  id: uid(),
  kind: 'footer',
  links: structuredClone(STUDIO.links),
  address: STUDIO.address,
  note: '',
  unsubscribe: true,
  ...p,
})

/** Default block for the "Add block" menu. */
export function createBlock(kind: BlockKind): Block {
  switch (kind) {
    case 'header':
      return header()
    case 'image':
      return image(SAMPLE.lounge)
    case 'illustration':
      return illustration('gallery-delivered')
    case 'text':
      return text({ heading: 'A new heading', body: 'Write something short and considered.' , size: 'body' })
    case 'button':
      return button()
    case 'gallery':
      return gallery([item(SAMPLE.knit, 'Item one', '$120'), item(SAMPLE.linen, 'Item two', '$95')], { columns: 2 })
    case 'split':
      return split(SAMPLE.armchair, { heading: 'Feature', body: 'Explain one idea in two lines.', linkLabel: 'Read more' })
    case 'divider':
      return divider()
    case 'spacer':
      return spacer()
    case 'details':
      return details([{ label: 'Label', value: 'Value' }], 'Details')
    case 'order':
      return order({
        items: [{ image: SAMPLE.watch, title: 'Product', meta: 'Variant', qty: '1', price: '$0.00' }],
        totals: [{ label: 'Total', value: '$0.00' }],
      })
    case 'code':
      return code({ label: 'Your code', code: '482 913' })
    case 'offer':
      return offer({ appliesTo: 'Prints, albums and wall art', validity: 'duration' })
    case 'tracking':
      return tracking({ carrier: 'Carrier name', number: '1Z 999 AA1 0123 456 784' })
    case 'quote':
      return quote('A line worth repeating.', 'Name')
    case 'footer':
      return footer()
  }
}

export const BLOCK_LABELS: Record<BlockKind, string> = {
  header: 'Header',
  image: 'Image',
  illustration: 'Illustration',
  text: 'Text',
  button: 'Button',
  gallery: 'Image row / grid',
  split: 'Image + text',
  divider: 'Divider',
  spacer: 'Spacer',
  details: 'Details list',
  order: 'Order summary',
  code: 'Code / passcode',
  offer: 'Discount offer',
  tracking: 'Tracking link',
  quote: 'Quote',
  footer: 'Footer',
}

/** Deep-clone blocks with fresh ids (duplicating, instantiating templates). */
export function cloneBlock<T extends Block>(b: T): T {
  return { ...structuredClone(b), id: uid() }
}
