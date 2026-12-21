import { useRef } from 'react'
import { SAMPLE, item as makeItem } from '../email/blocks'
import { ILLUSTRATIONS, illustrationColors, illustrationSvg, svgDataUri } from '../email/illustrations'
import { COMMON_RATIOS, cropLoss, leastCropRatio, ratioLabel, ratioOf } from '../email/images'
import { datesInverted, validityText } from '../email/offer'
import { lineQuantity } from '../email/render'
import type { Align, Block, EmailStyle, GalleryBlock, IllustrationBlock, ImageFit, ImageRef, OfferBlock, OrderItem, OrderShow, PackagePart, Row } from '../email/types'
import { ImageInput } from './ImageInput'
import { keepSelection, LINK_SHORTCUT, LinkableText, useLinks } from './LinkableText'
import { Icon } from './ui/icons'
import { Button, Field, IconButton, Segmented, Select, Switch, TextInput } from './ui/primitives'

/** Form for one block. Every kind gets a hand-written form — clearer than a schema. */
export function BlockFields({ block, onChange, style }: { block: Block; onChange: (b: Block) => void; style: EmailStyle }) {
  const set = <T extends Block>(p: Partial<T>) => onChange({ ...block, ...p } as Block)

  switch (block.kind) {
    case 'header':
      return (
        <div className="stack-4">
          <AlignField value={block.align} onChange={(align) => set({ align })} />
          <div className="grid-2">
            <Field label="Link label">
              <TextInput value={block.linkLabel} onChange={(linkLabel) => set({ linkLabel })} placeholder="e.g. View online" />
            </Field>
            <Field label="Link URL">
              <TextInput value={block.linkUrl} onChange={(linkUrl) => set({ linkUrl })} />
            </Field>
          </div>
          <p className="field__hint">Logo and brand name are set in the Brand tab.</p>
        </div>
      )

    case 'text':
      return (
        <div className="stack-4">
          <LinkableText label="Eyebrow" value={block.eyebrow} onChange={(eyebrow) => set({ eyebrow })} placeholder="Small label above the heading" />
          <LinkableText label="Heading" multiline rows={2} value={block.heading} onChange={(heading) => set({ heading })} />
          <LinkableText label="Body" hint="Blank line = new paragraph. **bold** is supported. To add a link, select words and press Link." multiline rows={5} value={block.body} onChange={(body) => set({ body })} />
          <div className="grid-2">
            <Field label="Size">
              <Select
                value={block.size}
                onChange={(size) => set({ size })}
                options={[
                  { value: 'display', label: 'Display' },
                  { value: 'title', label: 'Title' },
                  { value: 'body', label: 'Heading' },
                  { value: 'small', label: 'Small print' },
                ]}
              />
            </Field>
            <AlignField value={block.align} onChange={(align) => set({ align })} />
          </div>
        </div>
      )

    case 'button':
      return (
        <div className="stack-4">
          <div className="grid-2">
            <Field label="Label">
              <TextInput value={block.label} onChange={(label) => set({ label })} />
            </Field>
            <Field label="URL">
              <TextInput value={block.url} onChange={(url) => set({ url })} />
            </Field>
          </div>
          <Field label="Style">
            <Segmented
              label="Button style"
              stretch
              size="sm"
              value={block.variant}
              onChange={(variant) => set({ variant })}
              options={[
                { value: 'solid', label: 'Solid' },
                { value: 'outline', label: 'Outline' },
                { value: 'link', label: 'Text link' },
              ]}
            />
          </Field>
          <div className="grid-2">
            <Field label="Secondary link">
              <TextInput value={block.secondaryLabel} onChange={(secondaryLabel) => set({ secondaryLabel })} placeholder="Optional" />
            </Field>
            <Field label="Secondary URL">
              <TextInput value={block.secondaryUrl} onChange={(secondaryUrl) => set({ secondaryUrl })} />
            </Field>
          </div>
          <AlignField value={block.align} onChange={(align) => set({ align })} />
        </div>
      )

    case 'image':
      return (
        <div className="stack-4">
          <ImageInput value={block.image} onChange={(image) => set({ image })} showFocal={block.fit === 'cover'} frameRatio={block.ratio} />
          <FitControl fit={block.fit} ratio={block.ratio} images={[block.image]} onChange={(fit, ratio) => set({ fit, ratio })} />
          <Switch checked={block.bleed} onChange={(bleed) => set({ bleed })} label="Full width" hint="Edge to edge, no side margins" />
          <div className="grid-2">
            <LinkableText label="Caption" value={block.caption} onChange={(caption) => set({ caption })} placeholder="Optional" />
            <Field label="Link URL">
              <TextInput value={block.url} onChange={(url) => set({ url })} placeholder="Optional" />
            </Field>
          </div>
        </div>
      )

    case 'gallery':
      return <GalleryFields block={block} onChange={onChange} />

    case 'illustration':
      return <IllustrationFields block={block} onChange={onChange} style={style} />

    case 'split':
      return (
        <div className="stack-4">
          <ImageInput value={block.image} onChange={(image) => set({ image })} compact />
          <Field label="Image side">
            <Segmented
              label="Image side"
              stretch
              size="sm"
              value={block.side}
              onChange={(side) => set({ side })}
              options={[
                { value: 'left', label: 'Left' },
                { value: 'right', label: 'Right' },
              ]}
            />
          </Field>
          <LinkableText label="Eyebrow" value={block.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
          <LinkableText label="Heading" value={block.heading} onChange={(heading) => set({ heading })} />
          <LinkableText label="Body" multiline value={block.body} onChange={(body) => set({ body })} />
          <div className="grid-2">
            <Field label="Link label">
              <TextInput value={block.linkLabel} onChange={(linkLabel) => set({ linkLabel })} />
            </Field>
            <Field label="Link URL">
              <TextInput value={block.linkUrl} onChange={(linkUrl) => set({ linkUrl })} />
            </Field>
          </div>
          <p className="field__hint">Image keeps its own ratio. On mobile the image stacks above the text.</p>
        </div>
      )

    case 'divider':
      return <p className="field__hint">A hairline rule in the border colour.</p>

    case 'spacer':
      return (
        <Field label="Height">
          <Segmented
            label="Spacer height"
            stretch
            size="sm"
            value={block.size}
            onChange={(size) => set({ size })}
            options={[
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
            ]}
          />
        </Field>
      )

    case 'details':
      return (
        <div className="stack-4">
          <LinkableText label="Title" value={block.title} onChange={(title) => set({ title })} placeholder="Optional" />
          <RowsEditor rows={block.rows} onChange={(rows) => set({ rows })} labelA="Label" labelB="Value" linkable />
          <p className="field__hint">To link words in a row, select them and press the link button ({LINK_SHORTCUT}).</p>
        </div>
      )

    case 'order':
      return (
        <div className="stack-4">
          <LinkableText label="Title" value={block.title} onChange={(title) => set({ title })} />
          <Field label="Show">
            <Segmented<OrderShow>
              label="Show prices or quantities"
              stretch
              size="sm"
              value={block.show ?? 'price'}
              onChange={(show) => set({ show })}
              options={[
                { value: 'price', label: 'Prices and totals', title: 'Each line’s price, then the totals rows' },
                { value: 'quantity', label: 'Quantities', title: 'How many of each product the client receives, then the total count' },
              ]}
            />
          </Field>
          <OrderItemsEditor items={block.items} onChange={(items) => set({ items })} byQuantity={block.show === 'quantity'} />
          {block.show === 'quantity' ? (
            <p className="field__hint">
              Shows {block.items.reduce((n, it) => n + lineQuantity(it), 0)} items in total, counted from the quantities above (a package counts its contents). Prices are kept but not shown.
            </p>
          ) : (
            <>
              <span className="field__label">Totals (last row is emphasised)</span>
              <RowsEditor rows={block.totals} onChange={(totals) => set({ totals })} labelA="Label" labelB="Amount" />
            </>
          )}
        </div>
      )

    case 'code':
      return (
        <div className="stack-4">
          <Field label="Style">
            <Segmented
              label="Code style"
              stretch
              size="sm"
              value={block.style}
              onChange={(style) => set({ style })}
              options={[
                { value: 'otp', label: 'Passcode' },
                { value: 'coupon', label: 'Coupon' },
              ]}
            />
          </Field>
          <div className="grid-2">
            <LinkableText label="Label" value={block.label} onChange={(label) => set({ label })} />
            <Field label="Code">
              <TextInput value={block.code} onChange={(code) => set({ code })} />
            </Field>
          </div>
          <LinkableText label="Note" value={block.note} onChange={(note) => set({ note })} />
        </div>
      )

    case 'offer':
      return <OfferFields block={block} onChange={onChange} />

    case 'tracking':
      return (
        <div className="stack-4">
          <div className="grid-2">
            <LinkableText label="Label" value={block.label} onChange={(label) => set({ label })} placeholder="e.g. Shipment" />
            <LinkableText label="Carrier" value={block.carrier} onChange={(carrier) => set({ carrier })} placeholder="e.g. UPS, DHL, Royal Mail" />
          </div>
          <Field label="Tracking number">
            <TextInput value={block.number} onChange={(number) => set({ number })} placeholder="e.g. 1Z 999 AA1 0123 456 784" />
          </Field>
          <LinkableText label="Delivery estimate" value={block.estimate} onChange={(estimate) => set({ estimate })} placeholder="Optional, e.g. Estimated delivery: 12 December" />
          <div className="grid-2">
            <LinkableText label="Button label" value={block.buttonLabel} onChange={(buttonLabel) => set({ buttonLabel })} />
            <Field label="Tracking link" hint={block.url.trim() ? 'Paste the carrier’s tracking page, or keep {{tracking_url}} to fill it when sending.' : 'Without a link the button is left out.'}>
              <TextInput value={block.url} onChange={(url) => set({ url })} placeholder="https://" />
            </Field>
          </div>
        </div>
      )

    case 'quote':
      return (
        <div className="stack-4">
          <LinkableText label="Quote" multiline value={block.text} onChange={(text) => set({ text })} />
          <LinkableText label="Attribution" value={block.cite} onChange={(cite) => set({ cite })} />
        </div>
      )

    case 'footer':
      return (
        <div className="stack-4">
          <span className="field__label">Links</span>
          <RowsEditor rows={block.links} onChange={(links) => set({ links })} labelA="Label" labelB="URL" />
          <LinkableText label="Address" multiline rows={2} value={block.address} onChange={(address) => set({ address })} />
          <LinkableText label="Note" multiline rows={2} value={block.note} onChange={(note) => set({ note })} />
          <Switch
            checked={block.unsubscribe}
            onChange={(unsubscribe) => set({ unsubscribe })}
            label="Unsubscribe links"
            hint="Required for marketing email. Uses {{unsubscribe_url}} merge tags."
          />
        </div>
      )
  }
}

/**
 * Discount editor. How it is redeemed (code or automatic) and how long it
 * lasts (fixed dates, a set time after sending, or no expiry) are separate
 * choices, so a code with no expiry and a no-code weekend sale both fit.
 */
export function OfferFields({ block, onChange }: { block: OfferBlock; onChange: (b: Block) => void }) {
  const set = (p: Partial<OfferBlock>) => onChange({ ...block, ...p })
  const summary = validityText(block)
  return (
    <div className="stack-4">
      <div className="grid-2">
        <LinkableText label="Discount" value={block.value} onChange={(value) => set({ value })} placeholder="e.g. 25% off" />
        <LinkableText label="Label" value={block.label} onChange={(label) => set({ label })} placeholder="e.g. Black Friday" />
      </div>
      <LinkableText label="Applies to" value={block.appliesTo} onChange={(appliesTo) => set({ appliesTo })} placeholder="e.g. Prints, albums and wall art" />

      <Field label="How clients redeem it">
        <Segmented
          label="How clients redeem it"
          stretch
          size="sm"
          value={block.redeem}
          onChange={(redeem) => set({ redeem })}
          options={[
            { value: 'code', label: 'Coupon code' },
            { value: 'automatic', label: 'Automatic' },
          ]}
        />
      </Field>
      {block.redeem === 'code' ? (
        <Field label="Coupon code" hint={block.code.trim() ? 'Must match the code set up in your store.' : 'Add a code, or switch to Automatic.'}>
          <TextInput value={block.code} onChange={(code) => set({ code: code.toUpperCase().replace(/\s+/g, '') })} placeholder="e.g. FRIDAY25" />
        </Field>
      ) : (
        <p className="field__hint">No code is shown. The email says the discount is applied automatically at checkout.</p>
      )}

      <Field label="Valid">
        <Segmented
          label="Validity"
          stretch
          size="sm"
          value={block.validity}
          onChange={(validity) => set({ validity })}
          options={[
            { value: 'dates', label: 'Between dates', title: 'A fixed start and end date' },
            { value: 'duration', label: 'For a set time', title: 'A period after the email is sent; suits automations' },
            { value: 'none', label: 'No expiry' },
          ]}
        />
      </Field>
      {block.validity === 'dates' && (
        <div className="grid-2">
          <Field label="Starts">
            <TextInput type="date" value={block.startsOn} onChange={(startsOn) => set({ startsOn })} aria-label="Start date" />
          </Field>
          <Field label="Ends">
            <TextInput type="date" value={block.endsOn} onChange={(endsOn) => set({ endsOn })} aria-label="End date" />
          </Field>
        </div>
      )}
      {block.validity === 'duration' && (
        <div className="grid-2">
          <Field label="Length">
            <TextInput
              type="number"
              value={String(block.duration)}
              onChange={(v) => set({ duration: Math.max(1, Math.min(999, Math.round(Number(v) || 1))) })}
              aria-label="Length"
            />
          </Field>
          <Field label="Unit">
            <Segmented
              label="Unit"
              stretch
              size="sm"
              value={block.durationUnit}
              onChange={(durationUnit) => set({ durationUnit })}
              options={[
                { value: 'hours', label: 'Hours' },
                { value: 'days', label: 'Days' },
              ]}
            />
          </Field>
        </div>
      )}
      {block.validity !== 'none' && (
        <p className={`field__hint${datesInverted(block) ? ' field__hint--warn' : ''}`}>
          {datesInverted(block)
            ? 'The end date is before the start date.'
            : summary
              ? `Shown as: “${summary}”`
              : 'Pick at least one date.'}
        </p>
      )}

      <LinkableText label="Terms" hint="Optional fine print." multiline rows={2} value={block.terms} onChange={(terms) => set({ terms })} placeholder="e.g. One use per client. Not valid on sessions." />
    </div>
  )
}

/** Picker grid drawn in the email's own colours, plus size and backdrop. */
function IllustrationFields({ block, onChange, style }: { block: IllustrationBlock; onChange: (b: Block) => void; style: EmailStyle }) {
  const set = (p: Partial<IllustrationBlock>) => onChange({ ...block, ...p })
  const colors = illustrationColors(style)
  return (
    <div className="stack-4">
      <div className="illo-grid" role="radiogroup" aria-label="Illustration" data-theme-email={style.theme}>
        {ILLUSTRATIONS.map((il) => (
          <button
            key={il.id}
            type="button"
            role="radio"
            aria-checked={block.name === il.id}
            className="illo-card"
            style={{ background: colors.paper }}
            onClick={() => set({ name: il.id })}
            title={il.label}
          >
            <img src={svgDataUri(illustrationSvg(il.id, colors, 'none'))} alt="" />
            <span className="illo-card__name">{il.label}</span>
          </button>
        ))}
      </div>
      <Field label="Backdrop">
        <Segmented
          label="Backdrop"
          stretch
          size="sm"
          value={block.backdrop}
          onChange={(backdrop) => set({ backdrop })}
          options={[
            { value: 'none', label: 'None' },
            { value: 'wash', label: 'Soft circle' },
            { value: 'panel', label: 'Panel' },
          ]}
        />
      </Field>
      <div className="grid-2">
        <Field label="Size">
          <Segmented
            label="Illustration size"
            stretch
            size="sm"
            value={block.size}
            onChange={(size) => set({ size })}
            options={[
              { value: 'sm', label: 'S' },
              { value: 'md', label: 'M' },
              { value: 'lg', label: 'L' },
            ]}
          />
        </Field>
        <AlignField value={block.align} onChange={(align) => set({ align })} />
      </div>
      <p className="field__hint">Drawn in your accent colour, for emails without photos. Exported as a PNG so it shows in Gmail and Outlook.</p>
    </div>
  )
}

function AlignField({ value, onChange }: { value: Align; onChange: (a: Align) => void }) {
  return (
    <Field label="Alignment">
      <Segmented
        label="Alignment"
        stretch
        size="sm"
        value={value}
        onChange={onChange}
        options={[
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Centre' },
        ]}
      />
    </Field>
  )
}

/**
 * Natural / Contain / Crop + frame ratio. Shows how much each image would
 * lose to cropping so the user can keep it "as little as possible".
 */
function FitControl({ fit, ratio, images, onChange }: { fit: ImageFit; ratio: number; images: ImageRef[]; onChange: (fit: ImageFit, ratio: number) => void }) {
  const best = leastCropRatio(images)
  const maxLoss = Math.max(0, ...images.map((img) => cropLoss(ratioOf(img), ratio)))
  const ratioValue = COMMON_RATIOS.find((r) => Math.abs(r.value - ratio) < 0.01)?.label ?? '1:1'
  return (
    <div className="stack-3 fit-control">
      <Field label="Image fit">
        <Segmented<ImageFit>
          label="Image fit"
          stretch
          size="sm"
          value={fit}
          onChange={(f) => onChange(f, f === 'natural' ? ratio : best)}
          options={[
            { value: 'natural', label: 'Natural', title: 'Original aspect ratio, no cropping' },
            { value: 'contain', label: 'Fit in frame', title: 'Uniform frame, letterboxed, no cropping' },
            { value: 'cover', label: 'Crop', title: 'Uniform frame, cropped around a focal point' },
          ]}
        />
      </Field>
      {fit === 'natural' && <p className="field__hint">Shown at the original ratio — nothing is cropped.</p>}
      {fit !== 'natural' && (
        <>
          <Field label="Frame ratio">
            <div className="ratio-row">
              <Select
                value={ratioValue}
                onChange={(label) => onChange(fit, COMMON_RATIOS.find((r) => r.label === label)!.value)}
                options={COMMON_RATIOS.map((r) => ({ value: r.label, label: r.label }))}
              />
              <Button size="sm" variant="tertiary" onClick={() => onChange(fit, best)} title="Pick the ratio that crops the least">
                <Icon.Sparkle size={14} /> Least crop ({ratioLabel(best)})
              </Button>
            </div>
          </Field>
          {fit === 'cover' ? (
            <p className={`field__hint${maxLoss > 0.3 ? ' field__hint--warn' : ''}`}>
              {maxLoss < 0.01 ? 'No cropping at this ratio.' : `Crops up to ${Math.round(maxLoss * 100)}% of an image. Set focal points so the subject stays in frame.`}
            </p>
          ) : (
            <p className="field__hint">Images sit inside equal frames on a soft background — nothing is cropped.</p>
          )}
        </>
      )}
    </div>
  )
}

function GalleryFields({ block, onChange }: { block: GalleryBlock; onChange: (b: Block) => void }) {
  const set = (p: Partial<GalleryBlock>) => onChange({ ...block, ...p })
  const setItem = (i: number, p: Partial<GalleryBlock['items'][number]>) =>
    set({ items: block.items.map((it, j) => (j === i ? { ...it, ...p } : it)) })
  const move = (i: number, d: -1 | 1) => {
    const items = [...block.items]
    const j = i + d
    if (j < 0 || j >= items.length) return
    ;[items[i], items[j]] = [items[j], items[i]]
    set({ items })
  }
  return (
    <div className="stack-4">
      <div className="grid-2">
        <Field label="Per row">
          <Segmented
            label="Items per row"
            stretch
            size="sm"
            value={String(block.columns) as '1' | '2' | '3'}
            onChange={(v) => set({ columns: Number(v) as 1 | 2 | 3 })}
            options={[
              { value: '1', label: '1' },
              { value: '2', label: '2' },
              { value: '3', label: '3' },
            ]}
          />
        </Field>
        <Field label="Caption align">
          <Segmented
            label="Caption alignment"
            stretch
            size="sm"
            value={block.align}
            onChange={(align) => set({ align })}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Centre' },
            ]}
          />
        </Field>
      </div>
      <FitControl fit={block.fit} ratio={block.ratio} images={block.items.map((i) => i.image)} onChange={(fit, ratio) => set({ fit, ratio })} />
      {block.fit === 'natural' && block.columns > 1 && (
        <p className="field__hint">Each row is justified: images share one height and keep their own widths, so mixed portrait and landscape shots fit without cropping.</p>
      )}
      <div className="stack-3">
        {block.items.map((it, i) => (
          <div className="sub-card" key={i}>
            <div className="sub-card__head">
              <span className="field__label">Item {i + 1}</span>
              <span className="sub-card__actions">
                <IconButton label="Move up" size="sm" onClick={() => move(i, -1)} disabled={i === 0}>
                  <Icon.Up size={14} />
                </IconButton>
                <IconButton label="Move down" size="sm" onClick={() => move(i, 1)} disabled={i === block.items.length - 1}>
                  <Icon.Down size={14} />
                </IconButton>
                <IconButton label="Remove item" size="sm" onClick={() => set({ items: block.items.filter((_, j) => j !== i) })} disabled={block.items.length <= 1}>
                  <Icon.Trash size={14} />
                </IconButton>
              </span>
            </div>
            <ImageInput value={it.image} onChange={(image) => setItem(i, { image })} showFocal={block.fit === 'cover'} frameRatio={block.ratio} compact />
            <div className="grid-2">
              <LinkableText label="Title" value={it.title} onChange={(title) => setItem(i, { title })} placeholder="Optional" />
              <LinkableText label="Meta / price" value={it.meta} onChange={(meta) => setItem(i, { meta })} placeholder="Optional" />
            </div>
            <Field label="Link URL">
              <TextInput value={it.url} onChange={(url) => setItem(i, { url })} placeholder="Optional" />
            </Field>
          </div>
        ))}
        <Button size="sm" variant="tertiary" onClick={() => set({ items: [...block.items, makeItem(SAMPLE.lounge)] })} disabled={block.items.length >= 9}>
          <Icon.Plus size={14} /> Add image
        </Button>
      </div>
    </div>
  )
}

function RowsEditor({ rows, onChange, labelA, labelB, linkable }: { rows: Row[]; onChange: (r: Row[]) => void; labelA: string; labelB: string; linkable?: boolean }) {
  const setRow = (i: number, p: Partial<Row>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...p } : r)))
  const remove = (i: number) => onChange(rows.filter((_, j) => j !== i))
  return (
    <div className="rows-editor">
      {rows.map((r, i) =>
        linkable ? (
          <LinkableRow key={i} row={r} onChange={(p) => setRow(i, p)} onRemove={() => remove(i)} labelA={labelA} labelB={labelB} />
        ) : (
          <div className="rows-editor__row" key={i}>
            <input className="input input--sm" aria-label={labelA} placeholder={labelA} value={r.label} onChange={(e) => setRow(i, { label: e.target.value })} />
            <input className="input input--sm" aria-label={labelB} placeholder={labelB} value={r.value} onChange={(e) => setRow(i, { value: e.target.value })} />
            <IconButton label="Remove row" size="sm" onClick={() => remove(i)}>
              <Icon.Close size={14} />
            </IconButton>
          </div>
        ),
      )}
      <Button size="sm" variant="tertiary" onClick={() => onChange([...rows, { label: '', value: '' }])}>
        <Icon.Plus size={14} /> Add row
      </Button>
    </div>
  )
}

/**
 * A label / value row whose words can be linked. The link button acts on
 * whichever of the two inputs was used last (the value, until the label is
 * focused); each side lists its own links and URL fields under the row.
 */
function LinkableRow({ row, onChange, onRemove, labelA, labelB }: { row: Row; onChange: (p: Partial<Row>) => void; onRemove: () => void; labelA: string; labelB: string }) {
  const label = useLinks(row.label, (v) => onChange({ label: v }))
  const value = useLinks(row.value, (v) => onChange({ value: v }))
  const last = useRef<'label' | 'value'>('value')
  return (
    <div className="rows-editor__group">
      <div className="rows-editor__row rows-editor__row--link">
        <input
          ref={label.inputRef}
          className="input input--sm"
          aria-label={labelA}
          placeholder={labelA}
          value={row.label}
          onFocus={() => (last.current = 'label')}
          onKeyDown={label.onKeyDown}
          onChange={(e) => onChange({ label: e.target.value })}
        />
        <input
          ref={value.inputRef}
          className="input input--sm"
          aria-label={labelB}
          placeholder={labelB}
          value={row.value}
          onFocus={() => (last.current = 'value')}
          onKeyDown={value.onKeyDown}
          onChange={(e) => onChange({ value: e.target.value })}
        />
        <IconButton label={`Make the selected words a link (${LINK_SHORTCUT})`} size="sm" {...keepSelection} onClick={() => (last.current === 'label' ? label : value).makeLink()}>
          <Icon.Link size={14} />
        </IconButton>
        <IconButton label="Remove row" size="sm" onClick={onRemove}>
          <Icon.Close size={14} />
        </IconButton>
      </div>
      {label.panel}
      {value.panel}
    </div>
  )
}

const newPart = (delivered: boolean): PackagePart => ({
  title: 'Product',
  qty: '1',
  note: delivered ? 'In this email' : 'Ships separately',
  delivered,
})

function PackagePartsEditor({ parts, onChange }: { parts: PackagePart[]; onChange: (p: PackagePart[]) => void }) {
  const setPart = (i: number, p: Partial<PackagePart>) => onChange(parts.map((it, j) => (j === i ? { ...it, ...p } : it)))
  return (
    <div className="stack-3">
      {parts.map((p, i) => (
        <div className="sub-card" key={i}>
          <div className="sub-card__head">
            <span className="field__label">Package item {i + 1}</span>
            <span className="sub-card__actions">
              <IconButton label="Remove item" size="sm" onClick={() => onChange(parts.filter((_, j) => j !== i))} disabled={parts.length <= 1}>
                <Icon.Trash size={14} />
              </IconButton>
            </span>
          </div>
          <LinkableText label="Product" value={p.title} onChange={(title) => setPart(i, { title })} />
          <div className="grid-2">
            <Field label="Qty">
              <TextInput value={p.qty} onChange={(qty) => setPart(i, { qty })} />
            </Field>
            <LinkableText label="Status" value={p.note} onChange={(note) => setPart(i, { note })} placeholder="e.g. Ships separately" />
          </div>
          <Switch
            label="Delivered with this email"
            checked={p.delivered}
            onChange={(delivered) =>
              setPart(i, {
                delivered,
                // swap the default status along with the switch; keep anything custom
                note: p.note === newPart(!delivered).note ? newPart(delivered).note : p.note,
              })
            }
          />
        </div>
      ))}
      <Button size="sm" variant="tertiary" onClick={() => onChange([...parts, newPart(false)])}>
        <Icon.Plus size={14} /> Add package item
      </Button>
    </div>
  )
}

function OrderItemsEditor({ items, onChange, byQuantity }: { items: OrderItem[]; onChange: (i: OrderItem[]) => void; byQuantity?: boolean }) {
  const setItem = (i: number, p: Partial<OrderItem>) => onChange(items.map((it, j) => (j === i ? { ...it, ...p } : it)))
  return (
    <div className="stack-3">
      {items.map((it, i) => (
        <div className="sub-card" key={i}>
          <div className="sub-card__head">
            <span className="field__label">Line {i + 1}</span>
            <span className="sub-card__actions">
              <IconButton label={it.image ? 'Remove image' : 'Add image'} size="sm" onClick={() => setItem(i, { image: it.image ? null : SAMPLE.watch })}>
                <Icon.Image size={14} />
              </IconButton>
              <IconButton label="Remove line" size="sm" onClick={() => onChange(items.filter((_, j) => j !== i))}>
                <Icon.Trash size={14} />
              </IconButton>
            </span>
          </div>
          {it.image && <ImageInput value={it.image} onChange={(image) => setItem(i, { image })} compact maxW={400} />}
          <div className="grid-2">
            <LinkableText label="Title" value={it.title} onChange={(title) => setItem(i, { title })} />
            <LinkableText label="Variant" value={it.meta} onChange={(meta) => setItem(i, { meta })} />
            <Field label="Qty">
              <TextInput value={it.qty} onChange={(qty) => setItem(i, { qty })} />
            </Field>
            {!byQuantity && (
              <Field label="Price">
                <TextInput value={it.price} onChange={(price) => setItem(i, { price })} />
              </Field>
            )}
          </div>
          <Switch
            label="Package"
            hint="List what the package contains and which items arrive with this email."
            checked={!!it.includes}
            onChange={(on) => setItem(i, { includes: on ? [newPart(true), newPart(false)] : undefined })}
          />
          {it.includes && <PackagePartsEditor parts={it.includes} onChange={(includes) => setItem(i, { includes })} />}
        </div>
      ))}
      <Button size="sm" variant="tertiary" onClick={() => onChange([...items, { image: null, title: 'Item', meta: '', qty: '1', price: '$0.00' }])}>
        <Icon.Plus size={14} /> Add line
      </Button>
    </div>
  )
}
