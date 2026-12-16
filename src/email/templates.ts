import { STUDIO } from './brand.config'
import { button, code, details, divider, footer, header, illustration, order, quote, text } from './blocks'
import type { Purpose, Template } from './types'

/**
 * Template catalogue for client emails sent from Aftershoot Galleries.
 *
 * Client galleries are private, so no template depends on a photograph:
 * each one leads with a minimal illustration drawn in the brand accent
 * (see illustrations.ts). A photographer can still add an Image block where
 * sharing a picture is appropriate.
 *
 * Templates are brand-neutral. Studio name, logo, accent, fonts and footer
 * details all come from brand.config.ts / the user's brand kit. Each template
 * is a function returning fresh blocks so every instance gets unique ids.
 */

const service = () => footer({ note: STUDIO.serviceNote, unsubscribe: false })
const marketing = () => footer({ note: STUDIO.marketingNote, unsubscribe: true })

export const templates: Template[] = [
  /* ───────────── Transactional: galleries, orders, bookings ───────────── */
  {
    id: 'gallery-delivered',
    name: 'Gallery delivered',
    purpose: 'transactional',
    description: 'The big one: the full gallery is ready, with a download PIN.',
    tags: ['gallery', 'delivered', 'delivery', 'ready', 'photos', 'wedding', 'final', 'share', 'view', 'gallery ready', 'photos are ready'],
    subject: 'Your gallery is ready, Maya & Jordan',
    preheader: '486 photos from your wedding day, ready to view and download.',
    blocks: () => [
      header(),
      illustration('gallery-delivered', { backdrop: 'panel', size: 'lg' }),
      text({
        eyebrow: 'Your gallery is ready',
        heading: 'Maya & Jordan,\nyour photos are here',
        body: 'It was a joy to photograph your day. Your full gallery is ready to view, download and share with the people you love.',
        size: 'title',
      }),
      button({ label: 'View your gallery' }),
      details([
        { label: 'Gallery', value: 'The Wedding · 12 October 2026' },
        { label: 'Photos', value: '486' },
        { label: 'Available until', value: '12 March 2027' },
      ]),
      code({ style: 'otp', label: 'Download PIN', code: '4826', note: 'You need this PIN to download. Please keep it private.' }),
      text({ body: 'Tip: tap the heart on your favourites. It helps when we design your album together.', size: 'small' }),
      service(),
    ],
  },
  {
    id: 'private-gallery-access',
    name: 'Private gallery access',
    purpose: 'transactional',
    description: 'Password-protected gallery link with security guidance.',
    tags: ['private', 'password', 'protected', 'access', 'secure', 'security', 'pin', 'locked', 'invite', 'guest'],
    subject: 'Your private gallery and password',
    preheader: 'Only people with this password can see your photos.',
    blocks: () => [
      header(),
      illustration('private-gallery-access'),
      text({
        heading: 'Your private gallery',
        body: 'This gallery is password protected, so only the people you choose can see it. Use the password below the first time you open it.',
        size: 'title',
      }),
      code({ style: 'otp', label: 'Gallery password', code: 'MAPLE47', note: 'Passwords are case sensitive.' }),
      button({ label: 'Open your gallery' }),
      divider(),
      text({
        body: 'Please do not forward this email: anyone with the link and password can see your photos. [Lost your password?](https://example.com)',
        size: 'small',
      }),
      service(),
    ],
  },
  {
    id: 'download-ready',
    name: 'Download ready',
    purpose: 'transactional',
    description: 'Full-resolution files packaged, with size and link expiry.',
    tags: ['download', 'full resolution', 'high resolution', 'files', 'zip', 'link', 'save', 'hi-res', 'originals'],
    subject: 'Your photos are ready to download',
    preheader: 'Full-resolution files, available for 14 days.',
    blocks: () => [
      header(),
      illustration('download-ready'),
      text({
        heading: 'Your photos are ready to download',
        body: 'We have packaged your full-resolution files. The download link stays active for 14 days.',
        size: 'title',
      }),
      details([
        { label: 'Files', value: '486 photos · JPEG' },
        { label: 'Size', value: '9.2 GB' },
        { label: 'Link expires', value: '26 December 2026' },
      ]),
      button({ label: 'Download all photos', secondaryLabel: 'Favourites only', secondaryUrl: 'https://example.com' }),
      text({ body: 'Downloading on a phone? Connect to Wi-Fi first. Large galleries can take a while.', size: 'small' }),
      service(),
    ],
  },
  {
    id: 'gallery-expiring',
    name: 'Gallery expiring',
    purpose: 'transactional',
    description: 'Gentle reminder before a gallery is archived.',
    tags: ['expiring', 'expire', 'expires', 'expiry', 'reminder', 'closing', 'archive', 'archived', 'last chance', 'deadline'],
    subject: 'Your gallery closes in 7 days',
    preheader: 'Download your photos before 19 December.',
    blocks: () => [
      header(),
      illustration('gallery-expiring'),
      text({
        eyebrow: 'A gentle reminder',
        heading: 'Your gallery closes in 7 days',
        body: 'On 19 December your gallery will be archived. Download your photos now, or let us know if you need a little more time.',
        size: 'title',
      }),
      details([
        { label: 'Gallery', value: 'The Wedding' },
        { label: 'Closes', value: 'Friday, 19 December 2026' },
      ]),
      button({ label: 'Download your photos', secondaryLabel: 'Ask for more time', secondaryUrl: 'mailto:hello@example.com' }),
      service(),
    ],
  },
  {
    id: 'selections-received',
    name: 'Selections received',
    purpose: 'transactional',
    description: 'Proofing: the client has submitted their favourites.',
    tags: ['proofing', 'favourites', 'favorites', 'selections', 'selected', 'picks', 'shortlist', 'album selection', 'submitted', 'hearts'],
    subject: 'We have your favourites',
    preheader: '64 photos selected. Final editing starts now.',
    blocks: () => [
      header(),
      illustration('selections-received', { backdrop: 'panel' }),
      text({
        eyebrow: 'Proofing',
        heading: 'We have your favourites',
        body: 'Thank you for choosing your selections. We will begin final editing now and let you know as soon as they are ready.',
        size: 'title',
      }),
      details([
        { label: 'Photos selected', value: '64 of 486' },
        { label: 'Album spreads', value: '30' },
        { label: 'Ready by', value: '9 January 2027' },
      ]),
      button({ label: 'Review your selections', variant: 'outline' }),
      service(),
    ],
  },
  {
    id: 'print-order',
    name: 'Print order confirmed',
    purpose: 'transactional',
    description: 'Prints, albums and wall art, with totals and delivery.',
    tags: ['print', 'prints', 'order', 'album', 'canvas', 'wall art', 'frame', 'store', 'purchase', 'confirmation'],
    subject: 'Your print order is confirmed',
    preheader: 'Order PR-2041: two prints, an album and a wall art package.',
    blocks: () => [
      header({ linkLabel: 'Order PR-2041' }),
      illustration('print-order', { backdrop: 'panel' }),
      text({
        eyebrow: 'Order confirmed',
        heading: 'Your prints are in production',
        body: 'Every piece is printed by our lab and checked by hand before it ships. We will email tracking details the day it leaves.',
        size: 'title',
      }),
      order({
        items: [
          { image: null, title: 'Fine art print, 8 × 10 in', meta: 'Cotton rag · Matte', qty: '2', price: '$90.00' },
          { image: null, title: 'Layflat album, 10 × 10 in', meta: '30 spreads · Linen cover', qty: '1', price: '$640.00' },
          {
            image: null,
            title: 'Wall art package',
            meta: 'Package · 3 items',
            qty: '',
            price: '$780.00',
            includes: [
              { title: 'Canvas, 16 × 24 in', qty: '1', note: 'In this shipment', delivered: true },
              { title: 'Framed print, 11 × 14 in', qty: '2', note: 'Ships 12 January', delivered: false },
              { title: 'Digital files of all three', qty: '1', note: 'Sent by email', delivered: false },
            ],
          },
        ],
        totals: [
          { label: 'Subtotal', value: '$1,510.00' },
          { label: 'Shipping', value: 'Complimentary' },
          { label: 'Total', value: '$1,510.00' },
        ],
      }),
      details([
        { label: 'Estimated delivery', value: '2 – 3 weeks' },
        { label: 'Shipping to', value: 'Maya Chen\n48 Alder Street\nPortland, OR 97205' },
      ]),
      button({ label: 'View your order', variant: 'outline' }),
      service(),
    ],
  },
  {
    id: 'digital-download-purchase',
    name: 'Digital downloads purchased',
    purpose: 'transactional',
    description: 'Receipt for purchased digital files, with a download button.',
    tags: ['digital', 'digital download', 'digital downloads', 'digital files', 'purchase', 'purchased', 'bought', 'receipt', 'download', 'high resolution', 'print release', 'order'],
    subject: 'Your digital downloads are ready',
    preheader: 'Order DL-1187: 70 high-resolution files, ready to download.',
    blocks: () => [
      header({ linkLabel: 'Order DL-1187' }),
      illustration('digital-download-purchase', { backdrop: 'panel', size: 'lg' }),
      text({
        eyebrow: 'Purchase complete',
        heading: 'Thank you, Maya.\nYour files are ready',
        body: 'Your digital downloads are ready. Save them to your computer or phone, and keep a backup somewhere safe.',
        size: 'title',
      }),
      button({ label: 'Download your files' }),
      order({
        title: 'Purchase summary',
        items: [
          { image: null, title: 'Individual digital files', meta: 'High resolution · JPEG', qty: '20', price: '$300.00' },
          {
            image: null,
            title: 'Heirloom package',
            meta: 'Package · 4 items',
            qty: '',
            price: '$1,200.00',
            includes: [
              { title: 'High-resolution digital files', qty: '50', note: 'In this email', delivered: true },
              { title: 'Personal print release', qty: '1', note: 'In this email', delivered: true },
              { title: 'Layflat album, 10 × 10 in', qty: '1', note: 'Ships separately', delivered: false },
              { title: 'Fine art print, 8 × 10 in', qty: '2', note: 'Ships separately', delivered: false },
            ],
          },
        ],
        totals: [
          { label: 'Subtotal', value: '$1,500.00' },
          { label: 'Tax', value: '$120.00' },
          { label: 'Total paid', value: '$1,620.00' },
        ],
      }),
      details([
        { label: 'Order', value: 'DL-1187 · 16 December 2026' },
        { label: 'Paid with', value: 'Visa ending 4242' },
        { label: 'Files', value: '70 photos · 3.9 GB' },
        { label: 'Link expires', value: '15 January 2027' },
      ]),
      text({
        body: 'The album and prints from your package are made to order and ship separately. We will email tracking details when they leave. If a download stops partway through, open the link again to restart it.',
        size: 'small',
      }),
      service(),
    ],
  },
  {
    id: 'session-invoice',
    name: 'Invoice',
    purpose: 'transactional',
    description: 'Session or package invoice with a pay button.',
    tags: ['invoice', 'payment', 'pay', 'balance', 'due', 'retainer', 'deposit', 'bill', 'receipt', 'paid'],
    subject: 'Invoice INV-0318: $1,250.00 due 5 January',
    preheader: 'Your remaining balance for the wedding collection.',
    blocks: () => [
      header({ align: 'left', linkLabel: 'INV-0318' }),
      illustration('session-invoice', { size: 'sm', align: 'left', backdrop: 'none' }),
      text({ eyebrow: 'Due 5 January 2027', heading: '$1,250.00', body: 'Your remaining balance for the wedding collection.', align: 'left', size: 'display' }),
      order({
        title: 'Summary',
        items: [
          {
            image: null,
            title: 'Wedding collection, balance',
            meta: 'Package · 3 items',
            qty: '',
            price: '$1,000.00',
            includes: [
              { title: 'Wedding day coverage, 8 hours', qty: '1', note: 'Completed', delivered: true },
              { title: 'Online gallery, 486 photos', qty: '1', note: 'Delivered', delivered: true },
              { title: 'Layflat album, 10 × 10 in', qty: '1', note: 'In production', delivered: false },
            ],
          },
          { image: null, title: 'Engagement session', meta: '60 minutes · 40 edited photos', qty: '', price: '$250.00' },
        ],
        totals: [
          { label: 'Retainer paid', value: '−$500.00' },
          { label: 'Package total', value: '$1,750.00' },
          { label: 'Amount due', value: '$1,250.00' },
        ],
      }),
      button({ label: 'Pay invoice', align: 'left', secondaryLabel: 'Download PDF', secondaryUrl: 'https://example.com' }),
      text({ body: 'Questions about this invoice? Just reply to this email.', align: 'left', size: 'small' }),
      service(),
    ],
  },
  {
    id: 'session-booked',
    name: 'Session booked',
    purpose: 'transactional',
    description: 'Booking confirmation with date, time and place.',
    tags: ['booking', 'booked', 'session', 'confirmed', 'confirmation', 'appointment', 'shoot', 'schedule', 'reservation', 'contract'],
    subject: 'You are booked: Saturday 18 October',
    preheader: 'Your family session is confirmed. Here are the details.',
    blocks: () => [
      header(),
      illustration('session-booked'),
      text({ eyebrow: 'Booking confirmed', heading: 'We cannot wait to\nphotograph your family', size: 'title' }),
      details([
        { label: 'Session', value: 'Family · 60 minutes' },
        { label: 'Date', value: 'Saturday, 18 October 2026' },
        { label: 'Time', value: '4:30 – 5:30 pm' },
        { label: 'Location', value: 'Laurelhurst Park, Portland' },
        { label: 'Retainer', value: 'Paid · $150' },
      ]),
      button({ label: 'Add to calendar', secondaryLabel: 'Reschedule', secondaryUrl: 'https://example.com' }),
      service(),
    ],
  },

  /* ───────────── Communication: the client relationship ───────────── */
  {
    id: 'welcome-client',
    name: 'Welcome letter',
    purpose: 'communication',
    description: 'A personal, letter-style welcome after a client books.',
    tags: ['welcome', 'onboarding', 'new client', 'booked', 'hello', 'introduction', 'thank you for booking', 'letter'],
    subject: 'Welcome, Maya & Jordan',
    preheader: 'A short note from us, and what happens next.',
    blocks: () => [
      header(),
      illustration('welcome-client', { backdrop: 'none', size: 'sm' }),
      text({
        heading: 'Dear Maya & Jordan,',
        body: 'Thank you for trusting us with your wedding. We know how much this day means, and we are honoured to be part of it.\n\nOver the coming months we will plan your timeline together, scout the light at your venue, and make sure nothing about the day feels rushed.\n\nYour welcome guide has everything you need for now.',
        size: 'title',
      }),
      quote('With warmth, Elena'),
      button({ label: 'Read your welcome guide', variant: 'outline' }),
      service(),
    ],
  },
  {
    id: 'session-prep',
    name: 'Session reminder',
    purpose: 'communication',
    description: 'What to wear and bring, a few days before the shoot.',
    tags: ['reminder', 'prepare', 'preparation', 'what to wear', 'session', 'tips', 'guide', 'shoot', 'upcoming', 'before'],
    subject: 'See you Saturday: a few things before your session',
    preheader: 'What to wear, what to bring, and our rain plan.',
    blocks: () => [
      header(),
      illustration('session-prep'),
      text({ eyebrow: 'See you Saturday', heading: 'A few things before your session', size: 'title' }),
      text({
        body: '**Golden hour.** We start at 4:30 pm, when the light is softest.\n\n**What to wear.** Soft, muted tones photograph beautifully. Avoid large logos and neon.\n\n**What to bring.** A favourite blanket, snacks for little ones, and shoes you can walk in.',
        align: 'left',
        size: 'body',
      }),
      details([
        { label: 'Date', value: 'Saturday, 18 October · 4:30 pm' },
        { label: 'Meet at', value: 'Laurelhurst Park, east entrance' },
        { label: 'If it rains', value: 'We will text you by noon' },
      ]),
      button({ label: 'Open the style guide', variant: 'outline' }),
      service(),
    ],
  },
  {
    id: 'sneak-peek',
    name: 'Sneak peek',
    purpose: 'communication',
    description: 'A first look, shared while the full gallery is in the edit.',
    tags: ['sneak peek', 'preview', 'first look', 'teaser', 'highlights', 'peek', 'favourites', 'edit'],
    subject: 'A first look at your wedding day',
    preheader: 'A handful of favourites while we finish your gallery.',
    blocks: () => [
      header(),
      illustration('sneak-peek', { backdrop: 'panel', size: 'lg' }),
      text({
        eyebrow: 'Sneak peek',
        heading: 'A first look at your day',
        body: 'Your full gallery is still in the edit, but we could not wait to share a handful of favourites with you.',
        size: 'title',
      }),
      button({ label: 'See your sneak peek' }),
      text({ body: 'Your full gallery will arrive within six weeks of your wedding.', size: 'small' }),
      service(),
    ],
  },
  {
    id: 'review-request',
    name: 'Review request',
    purpose: 'communication',
    description: 'Thank-you after delivery, asking for a review.',
    tags: ['review', 'testimonial', 'feedback', 'thank you', 'thanks', 'rating', 'google review', 'recommend', 'kind words'],
    subject: 'Would you share a few words?',
    preheader: 'Two minutes from you means the world to a small studio.',
    blocks: () => [
      header(),
      illustration('review-request'),
      text({
        heading: 'Would you share a few words?',
        body: 'We hope you have loved reliving your day. Most of our couples find us through kind words from people like you, so a short review means a great deal to a small studio.',
        size: 'title',
      }),
      button({ label: 'Leave a review', secondaryLabel: 'Reply instead', secondaryUrl: 'mailto:hello@example.com' }),
      quote('We cried looking through our gallery. Every moment we forgot was there.', 'Priya & Sam, 2025'),
      service(),
    ],
  },
  {
    id: 'anniversary',
    name: 'Anniversary',
    purpose: 'communication',
    description: 'One year on: revisit the gallery, gently mention prints.',
    tags: ['anniversary', 'one year', 'year ago', 'memories', 'revisit', 'remember', 'milestone', 'celebrate'],
    subject: 'One year ago today',
    preheader: 'Happy anniversary from all of us.',
    blocks: () => [
      header(),
      illustration('anniversary', { backdrop: 'panel' }),
      text({
        eyebrow: 'One year ago today',
        heading: 'Happy anniversary,\nMaya & Jordan',
        body: 'A year ago we watched you say yes beneath the oaks. Your gallery is still here whenever you want to go back to that day.\n\nIf you have been meaning to print a few favourites, our lab is ready when you are.',
        size: 'title',
      }),
      button({ label: 'Revisit your gallery', variant: 'outline', secondaryLabel: 'Browse prints and albums', secondaryUrl: 'https://example.com' }),
      service(),
    ],
  },
  {
    id: 'studio-news',
    name: 'Studio news',
    purpose: 'communication',
    description: 'One clear update: new dates, a new studio, time away.',
    tags: ['news', 'announcement', 'update', 'newsletter', 'availability', 'dates', 'booking open', 'holiday', 'closed', 'studio'],
    subject: '2027 dates are now open',
    preheader: 'Past clients get first pick, until 15 January.',
    blocks: () => [
      header(),
      illustration('studio-news'),
      text({ eyebrow: 'Studio news', heading: '2027 dates are\nnow open', size: 'display' }),
      text({
        body: 'Before we open the calendar to everyone, we wanted past clients to have first pick. Weddings, family sessions and portraits are all available until 15 January.',
        size: 'body',
      }),
      button({ label: 'See available dates', variant: 'link' }),
      marketing(),
    ],
  },

  /* ───────────── Promotional ───────────── */
  {
    id: 'mini-sessions',
    name: 'Mini sessions',
    purpose: 'promotional',
    description: 'Seasonal minis with dates, location and price.',
    tags: ['mini', 'mini session', 'minis', 'seasonal', 'autumn', 'fall', 'holiday', 'christmas', 'spring', 'slots', 'limited'],
    subject: 'Autumn mini sessions: 12 slots only',
    preheader: 'Twenty minutes, golden light, ten edited photos.',
    blocks: () => [
      header(),
      illustration('mini-sessions', { backdrop: 'panel' }),
      text({ eyebrow: 'Autumn mini sessions', heading: 'Twenty minutes,\ngolden light', body: 'Short, relaxed sessions for families, couples and anyone who needs a fresh photo before the holidays.', size: 'display' }),
      details([
        { label: 'Dates', value: 'Sat 18 & Sun 19 October' },
        { label: 'Location', value: 'Laurelhurst Park, Portland' },
        { label: 'Session', value: '20 minutes · 10 edited photos' },
        { label: 'Investment', value: '$225' },
      ]),
      button({ label: 'Book your slot' }),
      text({ body: 'Only 12 slots. A $75 retainer holds your time.', size: 'small' }),
      marketing(),
    ],
  },
  {
    id: 'print-sale',
    name: 'Print & album sale',
    purpose: 'promotional',
    description: 'Time-limited code for prints and albums from any gallery.',
    tags: ['sale', 'prints', 'print sale', 'album', 'discount', 'offer', 'code', 'coupon', 'off', 'wall art', 'promo'],
    subject: 'This week only: 20% off prints and albums',
    preheader: 'Your photos deserve to live off the screen.',
    blocks: () => [
      header(),
      illustration('print-sale'),
      text({ eyebrow: 'This week only', heading: '20% off prints\nand albums', body: 'Your photos deserve to live off the screen. Order from any gallery in your account.', size: 'display' }),
      code({ style: 'coupon', label: 'Use code at checkout', code: 'PRINTS20', note: 'Ends Sunday at 11:59 pm. Applies to every gallery.' }),
      button({ label: 'Shop your prints' }),
      marketing(),
    ],
  },
  {
    id: 'gift-card',
    name: 'Gift a session',
    purpose: 'promotional',
    description: 'Holiday gift cards for sessions and prints.',
    tags: ['gift', 'gift card', 'voucher', 'holiday', 'christmas', 'present', 'mothers day', 'valentine', 'give'],
    subject: 'Give a session, not a thing',
    preheader: 'Gift cards for sessions and prints, delivered instantly.',
    blocks: () => [
      header(),
      illustration('gift-card', { backdrop: 'panel' }),
      text({
        eyebrow: 'Holiday gift cards',
        heading: 'Give a session,\nnot a thing',
        body: 'A portrait session or a set of prints is a gift that ends up on the wall, not in a drawer.',
        size: 'title',
      }),
      details([
        { label: 'Values', value: '$100 – $500' },
        { label: 'Valid for', value: '12 months' },
        { label: 'Delivery', value: 'Instantly, by email' },
      ]),
      button({ label: 'Buy a gift card' }),
      marketing(),
    ],
  },
  {
    id: 'referral',
    name: 'Refer a friend',
    purpose: 'promotional',
    description: 'Give-and-get referral with a shareable code.',
    tags: ['referral', 'refer', 'friend', 'recommend', 'share', 'reward', 'credit', 'engaged', 'word of mouth'],
    subject: 'Know someone getting married?',
    preheader: 'Send them our way. You both get $100 toward prints.',
    blocks: () => [
      header(),
      illustration('referral'),
      text({
        eyebrow: 'Refer a friend',
        heading: 'Know someone\ngetting married?',
        body: 'Send them our way. When they book, you both get $100 toward prints or an album.',
        size: 'title',
      }),
      code({ style: 'coupon', label: 'Your referral code', code: 'MAYA-100', note: '' }),
      button({ label: 'Share with a friend' }),
      marketing(),
    ],
  },
  {
    id: 'rebook',
    name: 'Time for new photos',
    purpose: 'promotional',
    description: 'Re-engage past clients for a yearly update session.',
    tags: ['rebook', 'win back', 'come back', 'returning', 'yearly', 'update', 'family', 'past client', 'miss you', 're-engagement'],
    subject: 'It has been a year. Time for new photos?',
    preheader: 'Returning clients get 15% off their next session.',
    blocks: () => [
      header(),
      illustration('rebook'),
      text({
        heading: 'It has been a year',
        body: 'Little ones grow fast and a year goes by quickly. If you would like to capture where your family is now, returning clients get 15% off their next session.',
        size: 'title',
      }),
      code({ style: 'coupon', label: 'Returning client', code: 'AGAIN15', note: 'Valid on any session booked before 31 January.' }),
      button({ label: 'Book your session' }),
      marketing(),
    ],
  },
]

export const PURPOSES: { id: Purpose; label: string; hint: string }[] = [
  { id: 'transactional', label: 'Transactional', hint: 'Galleries, downloads, purchases, bookings' },
  { id: 'communication', label: 'Communication', hint: 'Welcome, reminders, reviews, news' },
  { id: 'promotional', label: 'Promotional', hint: 'Mini sessions, print sales, gift cards' },
]

export const templateById = (id: string) => templates.find((t) => t.id === id)
