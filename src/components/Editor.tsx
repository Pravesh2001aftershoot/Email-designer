import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BLOCK_LABELS, cloneBlock, createBlock } from '../email/blocks'
import { ILLUSTRATIONS, resolveIllustration } from '../email/illustrations'
import { renderEmail } from '../email/render'
import { validityText } from '../email/offer'
import type { Block, BlockKind, EmailDoc, OfferBlock, Purpose } from '../email/types'
import { useMediaQuery, type UiThemePref } from '../hooks/store'
import { BlockFields, OfferFields } from './BlockFields'
import { BrandFields, StyleFields } from './BrandStyleFields'
import { EmailFrame } from './EmailFrame'
import { ExportDialog } from './ExportDialog'
import { UiThemeToggle } from './UiThemeToggle'
import { Icon } from './ui/icons'
import { Button, Dialog, Eyebrow, Field, IconButton, Segmented, Switch, Tabs, TextInput } from './ui/primitives'

type Panel = 'content' | 'brand' | 'style'

/** Emails that may or may not carry a discount get a Discount section in the Content tab. */
const OFFER_PURPOSES: Purpose[] = ['automation', 'campaign', 'promotional']
/** Emails sent on a trigger or a schedule get a "Sends when" note. */
const TRIGGER_PURPOSES: Purpose[] = ['automation', 'campaign', 'migration']

/** Undo/redo over the whole doc. Rapid edits (typing) coalesce into one step. */
function useHistory(initial: EmailDoc) {
  const [state, setState] = useState({ past: [] as EmailDoc[], present: initial, future: [] as EmailDoc[] })
  const lastPush = useRef(0)
  const set = useCallback((next: EmailDoc | ((d: EmailDoc) => EmailDoc)) => {
    setState((s) => {
      const value = typeof next === 'function' ? next(s.present) : next
      const now = Date.now()
      const coalesce = now - lastPush.current < 600
      lastPush.current = now
      return {
        past: coalesce ? s.past : [...s.past.slice(-60), s.present],
        present: value,
        future: [],
      }
    })
  }, [])
  const undo = useCallback(
    () =>
      setState((s) => {
        if (!s.past.length) return s
        lastPush.current = 0
        return { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] }
      }),
    [],
  )
  const redo = useCallback(
    () =>
      setState((s) => {
        if (!s.future.length) return s
        lastPush.current = 0
        return { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) }
      }),
    [],
  )
  return { doc: state.present, set, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 }
}

/** Offered on an empty email: the blocks most emails are built from. */
const QUICK_ADD: BlockKind[] = ['header', 'illustration', 'image', 'text', 'button', 'footer']

function summary(b: Block): string {
  switch (b.kind) {
    case 'text':
      return b.heading || b.eyebrow || b.body
    case 'button':
      return b.label
    case 'header':
      return b.align === 'center' ? 'Centred' : 'Left aligned'
    case 'image':
      return b.image.alt
    case 'illustration':
      return ILLUSTRATIONS.find((i) => i.id === resolveIllustration(b.name))?.label ?? b.name
    case 'gallery':
      return `${b.items.length} images · ${b.columns} per row`
    case 'split':
      return b.heading
    case 'details':
      return b.title || `${b.rows.length} rows`
    case 'order':
      return `${b.items.length} items`
    case 'code':
      return b.code
    case 'offer':
      return [b.value, b.redeem === 'code' ? b.code : 'No code', validityText(b)].filter(Boolean).join(' · ')
    case 'tracking':
      return [b.carrier, b.number].filter(Boolean).join(' · ') || 'Tracking link'
    case 'quote':
      return b.text
    case 'footer':
      return b.address
    default:
      return ''
  }
}

export function Editor({
  initial,
  onSave,
  onSaveTemplate,
  onBack,
  uiTheme,
  setUiTheme,
}: {
  initial: EmailDoc
  onSave: (d: EmailDoc) => void
  /** Saves the email as a reusable template; pass the returned id back to update it. */
  onSaveTemplate: (d: EmailDoc, name: string, description: string, id?: string) => string
  onBack: () => void
  uiTheme: UiThemePref
  setUiTheme: (t: UiThemePref) => void
}) {
  const { doc, set, undo, redo, canUndo, canRedo } = useHistory(initial)
  const [panel, setPanel] = useState<Panel>('content')
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [selected, setSelected] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [savedAs, setSavedAs] = useState<{ id: string; name: string; description: string } | null>(null)
  const [justSaved, setJustSaved] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const isNarrow = useMediaQuery('(max-width: 900px)')
  const listRef = useRef<HTMLDivElement>(null)

  // Autosave every change as a draft (opening a template alone does not create one).
  useEffect(() => {
    if (doc !== initial) onSave(doc)
  }, [doc, initial, onSave])

  // Keyboard: ⌘Z / ⇧⌘Z
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, select')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo])

  const html = useMemo(() => renderEmail(doc, { mode: 'preview', selectedId: selected }), [doc, selected])

  const update = (p: Partial<EmailDoc>) => set((d) => ({ ...d, ...p }))
  const setBlocks = (fn: (b: Block[]) => Block[]) => set((d) => ({ ...d, blocks: fn(d.blocks) }))
  const updateBlock = (b: Block) => setBlocks((all) => all.map((x) => (x.id === b.id ? b : x)))
  const move = (i: number, dir: -1 | 1) =>
    setBlocks((all) => {
      const next = [...all]
      const j = i + dir
      if (j < 0 || j >= next.length) return all
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  const addBlock = (kind: BlockKind) => {
    const block = createBlock(kind)
    setBlocks((all) => {
      const at = selected ? all.findIndex((b) => b.id === selected) + 1 : all.findIndex((b) => b.kind === 'footer')
      const idx = at <= 0 ? all.length : at
      return [...all.slice(0, idx), block, ...all.slice(idx)]
    })
    setSelected(block.id)
    setAddOpen(false)
  }

  const selectFromPreview = (id: string) => {
    setSelected((cur) => (cur === id ? cur : id))
    setPanel('content')
    if (isNarrow) setSheetOpen(true)
    requestAnimationFrame(() => {
      listRef.current?.querySelector(`[data-card="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
  }

  const header = doc.blocks.find((b) => b.kind === 'header')

  // Discount: the first offer block. Switching it off hides the block so its settings come back when switched on.
  const offerBlock = doc.blocks.find((b): b is OfferBlock => b.kind === 'offer')
  const offerOn = !!offerBlock && !offerBlock.hidden
  const showOffer = OFFER_PURPOSES.includes(doc.purpose) || !!offerBlock
  const setOfferOn = (on: boolean) => {
    if (offerBlock) return updateBlock({ ...offerBlock, hidden: !on })
    if (!on) return
    const block = createBlock('offer')
    setBlocks((all) => {
      // Above the main button, so the offer is read before the call to action.
      let at = all.findIndex((b) => b.kind === 'button' && !b.hidden)
      if (at < 0) at = all.findIndex((b) => b.kind === 'footer')
      const idx = at < 0 ? all.length : at
      return [...all.slice(0, idx), block, ...all.slice(idx)]
    })
  }

  const panelBody = (
    <>
      <div className="panel__tabs">
        <Tabs<Panel>
          value={panel}
          onChange={setPanel}
          tabs={[
            { value: 'content', label: 'Content' },
            { value: 'brand', label: 'Brand' },
            { value: 'style', label: 'Style' },
          ]}
        />
      </div>
      <div className="panel__scroll" ref={listRef}>
        {panel === 'content' && (
          <div className="stack-5">
            <section className="stack-3">
              <Eyebrow>Inbox</Eyebrow>
              <Field label="Subject line" hint={`${doc.subject.length} characters${doc.subject.length > 60 ? ' — may be truncated on mobile' : ''}`}>
                <TextInput value={doc.subject} onChange={(subject) => update({ subject })} />
              </Field>
              <Field label="Preview text" hint="Shown after the subject in most inboxes.">
                <TextInput value={doc.preheader} onChange={(preheader) => update({ preheader })} />
              </Field>
              {(TRIGGER_PURPOSES.includes(doc.purpose) || doc.trigger) && (
                <Field label="Sends when" hint="A note for whoever sets up the send. Not shown in the email.">
                  <TextInput
                    value={doc.trigger ?? ''}
                    onChange={(trigger) => update({ trigger })}
                    placeholder={
                      doc.purpose === 'campaign'
                        ? 'e.g. Friday 27 November, 8:00 am'
                        : doc.purpose === 'migration'
                          ? 'e.g. When the migration is paused'
                          : 'e.g. 3 days before the gallery expires'
                    }
                  />
                </Field>
              )}
            </section>

            {showOffer && (
              <section className="stack-3">
                <Eyebrow>Discount</Eyebrow>
                <Switch
                  checked={offerOn}
                  onChange={setOfferOn}
                  label="Include a discount"
                  hint={offerOn ? 'With a coupon code or applied automatically, for a set time or open-ended.' : 'Off: the email carries no offer.'}
                />
                {offerOn && offerBlock && <OfferFields block={offerBlock} onChange={updateBlock} />}
                {offerBlock && (
                  <p className="field__hint">
                    {offerOn ? 'Mention the discount in the subject and headline too.' : 'Settings are kept. Check the subject and headline no longer mention a discount.'}
                  </p>
                )}
              </section>
            )}

            <section className="stack-3">
              <div className="row-between">
                <Eyebrow>Blocks</Eyebrow>
                <Button size="sm" variant="tertiary" onClick={() => setAddOpen(true)}>
                  <Icon.Plus size={14} /> Add block
                </Button>
              </div>
              {doc.blocks.length === 0 && (
                <div className="blocks-empty">
                  <p className="blocks-empty__title">Start building your email</p>
                  <p className="field__hint">Add blocks in order, top to bottom. You can move them later.</p>
                  <div className="blocks-empty__actions">
                    {QUICK_ADD.map((k) => (
                      <Button key={k} size="sm" onClick={() => addBlock(k)}>
                        <Icon.Plus size={14} /> {BLOCK_LABELS[k]}
                      </Button>
                    ))}
                    <Button size="sm" variant="tertiary" onClick={() => setAddOpen(true)}>
                      More blocks…
                    </Button>
                  </div>
                </div>
              )}
              <div className="block-list">
                {doc.blocks.map((b, i) => {
                  const open = selected === b.id
                  return (
                    <div key={b.id} data-card={b.id} className={`block-card${open ? ' is-open' : ''}${b.hidden ? ' is-hidden' : ''}`}>
                      <div className="block-card__head">
                        <button type="button" className="block-card__toggle" aria-expanded={open} onClick={() => setSelected(open ? null : b.id)}>
                          <span className="block-card__kind">{BLOCK_LABELS[b.kind]}</span>
                          <span className="block-card__summary">{summary(b)}</span>
                        </button>
                        <span className="block-card__actions">
                          <IconButton label={b.hidden ? 'Show block' : 'Hide block'} size="sm" onClick={() => updateBlock({ ...b, hidden: !b.hidden })}>
                            {b.hidden ? <Icon.EyeOff size={15} /> : <Icon.Eye size={15} />}
                          </IconButton>
                          <IconButton label="Move up" size="sm" onClick={() => move(i, -1)} disabled={i === 0}>
                            <Icon.Up size={15} />
                          </IconButton>
                          <IconButton label="Move down" size="sm" onClick={() => move(i, 1)} disabled={i === doc.blocks.length - 1}>
                            <Icon.Down size={15} />
                          </IconButton>
                        </span>
                      </div>
                      {open && (
                        <div className="block-card__body">
                          <BlockFields block={b} onChange={updateBlock} style={doc.style} />
                          <div className="block-card__foot">
                            <Button
                              size="sm"
                              variant="clear"
                              onClick={() => {
                                const copy = cloneBlock(b)
                                setBlocks((all) => [...all.slice(0, i + 1), copy, ...all.slice(i + 1)])
                                setSelected(copy.id)
                              }}
                            >
                              <Icon.Copy size={14} /> Duplicate
                            </Button>
                            <Button
                              size="sm"
                              variant="clear"
                              className="is-danger"
                              onClick={() => {
                                setBlocks((all) => all.filter((x) => x.id !== b.id))
                                setSelected(null)
                              }}
                            >
                              <Icon.Trash size={14} /> Delete
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        )}

        {panel === 'brand' && (
          <div className="stack-5">
            <BrandFields brand={doc.brand} onChange={(brand) => update({ brand })} />
            {header?.kind === 'header' && (
              <Field label="Header alignment">
                <Segmented
                  label="Header alignment"
                  stretch
                  size="sm"
                  value={header.align}
                  onChange={(align) => updateBlock({ ...header, align })}
                  options={[
                    { value: 'left', label: 'Left' },
                    { value: 'center', label: 'Centre' },
                  ]}
                />
              </Field>
            )}
            {!header && (
              <Button size="sm" variant="tertiary" onClick={() => setBlocks((all) => [createBlock('header'), ...all])}>
                <Icon.Plus size={14} /> Add a header to show the logo
              </Button>
            )}
          </div>
        )}

        {panel === 'style' && <StyleFields style={doc.style} onChange={(style) => update({ style })} />}
      </div>
    </>
  )

  const previewWidth = isNarrow ? undefined : device === 'mobile' ? 375 : 664

  return (
    <div className="editor">
      <header className="topbar topbar--editor">
        <div className="topbar__left">
          <IconButton label="Back to templates" onClick={onBack}>
            <Icon.ArrowLeft />
          </IconButton>
          <input className="doc-name" value={doc.name} aria-label="Email name" onChange={(e) => update({ name: e.target.value })} />
        </div>
        <div className="topbar__center">
          {!isNarrow && (
            <Segmented
              label="Preview device"
              size="sm"
              value={device}
              onChange={setDevice}
              options={[
                { value: 'desktop', label: <Icon.Monitor size={16} />, title: 'Desktop preview' },
                { value: 'mobile', label: <Icon.Phone size={16} />, title: 'Mobile preview' },
              ]}
            />
          )}
          <Segmented
            label="Email theme"
            size="sm"
            value={doc.style.theme}
            onChange={(theme) => update({ style: { ...doc.style, theme } })}
            options={[
              { value: 'light', label: <Icon.Sun size={16} />, title: 'Light email' },
              { value: 'dark', label: <Icon.Moon size={16} />, title: 'Dark email' },
            ]}
          />
        </div>
        <div className="topbar__right">
          <span className="hide-sm">
            <IconButton label="Undo (⌘Z)" onClick={undo} disabled={!canUndo}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
              </svg>
            </IconButton>
            <IconButton label="Redo (⇧⌘Z)" onClick={redo} disabled={!canRedo}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m15 14 5-5-5-5" />
                <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
              </svg>
            </IconButton>
          </span>
          <UiThemeToggle value={uiTheme} onChange={setUiTheme} compact />
          <Button size="sm" variant="tertiary" onClick={() => setSaveOpen(true)} title="Save this email to start new ones from">
            {justSaved ? <Icon.Check size={16} /> : <Icon.Copy size={16} />}
            <span className="hide-xs">{justSaved ? 'Saved' : savedAs ? 'Update template' : 'Save as template'}</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setExportOpen(true)}>
            <Icon.Download size={16} /> <span className="hide-xs">Export</span>
          </Button>
        </div>
      </header>

      <div className="editor__body">
        <main className={`preview preview--${isNarrow ? 'fluid' : device}`} onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
          <div className="preview__inbox" style={{ width: previewWidth }}>
            <div className="inbox-line">
              <span className="inbox-line__from">{doc.brand.name || 'Sender'}</span>
              <span className="inbox-line__subject">{doc.subject}</span>
              <span className="inbox-line__pre">{doc.preheader}</span>
            </div>
          </div>
          <div className="preview__device" style={{ width: previewWidth }}>
            <EmailFrame html={html} width={previewWidth ?? Math.min(window.innerWidth, 664)} onSelect={selectFromPreview} title="Email preview" />
          </div>
        </main>

        {!isNarrow && <aside className="panel">{panelBody}</aside>}
      </div>

      {isNarrow && (
        <>
          <div className="mobile-dock">
            <Button variant="primary" onClick={() => setSheetOpen(true)}>
              <Icon.Sliders size={16} /> Edit
            </Button>
          </div>
          {sheetOpen && (
            <div className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setSheetOpen(false)}>
              <div className="sheet panel" role="dialog" aria-label="Edit email">
                <div className="sheet-handle" aria-hidden />
                <div className="sheet__head">
                  <span className="dialog__title">Edit</span>
                  <IconButton label="Close" variant="muted" onClick={() => setSheetOpen(false)}>
                    <Icon.Close size={16} />
                  </IconButton>
                </div>
                {panelBody}
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Add block">
        <div className="add-grid">
          {(Object.keys(BLOCK_LABELS) as BlockKind[]).map((k) => (
            <button key={k} type="button" className="add-card" onClick={() => addBlock(k)}>
              {BLOCK_LABELS[k]}
            </button>
          ))}
        </div>
        <p className="field__hint" style={{ marginTop: 12 }}>
          {selected ? 'Inserted after the selected block.' : 'Inserted above the footer.'}
        </p>
      </Dialog>

      <SaveTemplateDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        initialName={savedAs?.name ?? doc.name}
        initialDescription={savedAs?.description ?? ''}
        updating={!!savedAs}
        onSave={(name, description, asNew) => {
          const id = onSaveTemplate(doc, name, description, asNew ? undefined : savedAs?.id)
          setSavedAs({ id, name, description })
          setSaveOpen(false)
          setJustSaved(true)
          setTimeout(() => setJustSaved(false), 2000)
        }}
      />

      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} doc={doc} />
    </div>
  )
}

/** Name and describe a template. Once saved, saving again updates it unless "Save as new" is chosen. */
function SaveTemplateDialog({
  open,
  onClose,
  initialName,
  initialDescription,
  updating,
  onSave,
}: {
  open: boolean
  onClose: () => void
  initialName: string
  initialDescription: string
  updating: boolean
  onSave: (name: string, description: string, asNew: boolean) => void
}) {
  const [name, setName] = useState(initialName)
  const [description, setDescription] = useState(initialDescription)
  // Start from the current values each time the dialog opens.
  useEffect(() => {
    if (!open) return
    setName(initialName)
    setDescription(initialDescription)
  }, [open, initialName, initialDescription])
  const ok = name.trim().length > 0
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={updating ? 'Update template' : 'Save as template'}
      footer={
        <>
          {updating && (
            <Button disabled={!ok} onClick={() => onSave(name.trim(), description.trim(), true)}>
              Save as new
            </Button>
          )}
          <Button variant="primary" disabled={!ok} onClick={() => onSave(name.trim(), description.trim(), false)}>
            {updating ? 'Update' : 'Save template'}
          </Button>
        </>
      }
    >
      <div className="stack-4">
        <p className="field__hint">Saves this email, with its blocks, style and brand, under My templates on the dashboard. New emails made from it start as a copy.</p>
        <Field label="Template name">
          <TextInput value={name} onChange={setName} placeholder="e.g. Wedding gallery, my version" />
        </Field>
        <Field label="Description" hint="Optional. Shown on the dashboard card.">
          <TextInput multiline rows={2} value={description} onChange={setDescription} placeholder="When to use it" />
        </Field>
      </div>
    </Dialog>
  )
}
