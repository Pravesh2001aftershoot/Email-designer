import { useState } from 'react'
import type { EmailDoc } from '../email/types'
import { buildHtml, countInlineImages, exportHtml, exportPdf, exportPng, type ExportWidth, type PdfLayout } from '../export/exporters'
import { Icon } from './ui/icons'
import { Button, Dialog, Eyebrow, Segmented } from './ui/primitives'

type Format = 'png' | 'pdf' | 'html'

const FORMATS: { id: Format; title: string; desc: string; icon: JSX.Element }[] = [
  { id: 'png', title: 'PNG image', desc: 'For decks, reviews and social previews.', icon: <Icon.Image size={20} /> },
  { id: 'pdf', title: 'PDF document', desc: 'For sign-off and print. One long page or A4.', icon: <Icon.File size={20} /> },
  { id: 'html', title: 'HTML template', desc: 'Email-client-safe code for your ESP.', icon: <Icon.Code size={20} /> },
]

export function ExportDialog({ open, onClose, doc }: { open: boolean; onClose: () => void; doc: EmailDoc }) {
  const [format, setFormat] = useState<Format>('png')
  const [width, setWidth] = useState<ExportWidth>('desktop')
  const [scale, setScale] = useState<'1' | '2' | '3'>('2')
  const [pdfLayout, setPdfLayout] = useState<PdfLayout>('single')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)

  const run = async (action: () => Promise<string | void>) => {
    setBusy(true)
    setStatus(null)
    try {
      const msg = await action()
      setStatus({ tone: 'ok', text: msg || 'Exported — check your downloads.' })
    } catch (e) {
      console.error(e)
      setStatus({
        tone: 'error',
        text: 'Export failed. If you used an image URL from another site, it must allow cross-origin access — upload the file instead.',
      })
    } finally {
      setBusy(false)
    }
  }

  const doExport = () =>
    run(async () => {
      if (format === 'png') await exportPng(doc, width, Number(scale))
      else if (format === 'pdf') await exportPdf(doc, width, pdfLayout)
      else {
        const html = await exportHtml(doc)
        const n = countInlineImages(html)
        return n
          ? `HTML downloaded. ${n} image${n > 1 ? 's are' : ' is'} embedded inline (uploads or crops) — host ${n > 1 ? 'them' : 'it'} on your CDN before sending.`
          : 'HTML downloaded. Merge tags like {{unsubscribe_url}} are left for your ESP.'
      }
    })

  const copyHtml = () =>
    run(async () => {
      const html = await buildHtml(doc)
      await navigator.clipboard.writeText(html)
      return 'HTML copied to clipboard.'
    })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Export"
      footer={
        <>
          {format === 'html' && (
            <Button variant="secondary" onClick={copyHtml} disabled={busy}>
              <Icon.Copy size={16} /> Copy HTML
            </Button>
          )}
          <Button variant="primary" onClick={doExport} disabled={busy}>
            {busy ? <span className="spinner" aria-hidden /> : <Icon.Download size={16} />}
            {busy ? 'Preparing…' : `Download ${format.toUpperCase()}`}
          </Button>
        </>
      }
    >
      <div className="stack-5">
        <div className="format-grid" role="radiogroup" aria-label="Export format">
          {FORMATS.map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={format === f.id} className="format-card" onClick={() => setFormat(f.id)}>
              <span className="format-card__icon">{f.icon}</span>
              <span className="format-card__title">{f.title}</span>
              <span className="format-card__desc">{f.desc}</span>
              {format === f.id && (
                <span className="format-card__check">
                  <Icon.Check size={12} />
                </span>
              )}
            </button>
          ))}
        </div>

        {format !== 'html' && (
          <div className="grid-2">
            <div className="stack-2">
              <Eyebrow>Layout</Eyebrow>
              <Segmented
                label="Layout width"
                stretch
                size="sm"
                value={width}
                onChange={setWidth}
                options={[
                  { value: 'desktop', label: 'Desktop · 600' },
                  { value: 'mobile', label: 'Mobile · 375' },
                ]}
              />
            </div>
            {format === 'png' ? (
              <div className="stack-2">
                <Eyebrow>Resolution</Eyebrow>
                <Segmented
                  label="Resolution"
                  stretch
                  size="sm"
                  value={scale}
                  onChange={setScale}
                  options={[
                    { value: '1', label: '1×' },
                    { value: '2', label: '2×' },
                    { value: '3', label: '3×' },
                  ]}
                />
              </div>
            ) : (
              <div className="stack-2">
                <Eyebrow>Pages</Eyebrow>
                <Segmented
                  label="PDF pages"
                  stretch
                  size="sm"
                  value={pdfLayout}
                  onChange={setPdfLayout}
                  options={[
                    { value: 'single', label: 'One long page' },
                    { value: 'a4', label: 'A4 pages' },
                  ]}
                />
              </div>
            )}
          </div>
        )}

        {format === 'html' && (
          <ul className="checklist">
            <li>Table-based, inline styles, 600px — tested patterns for Gmail, Apple Mail and Outlook.</li>
            <li>Columns stack on mobile; Outlook gets fixed-width fallbacks.</li>
            <li>Cropped images are baked to real pixels — no CSS cropping clients would ignore.</li>
            <li>
              Theme: <strong>{doc.style.theme}</strong>, declared with <code>color-scheme</code>.
            </li>
          </ul>
        )}

        {status && (
          <p className={`notice notice--${status.tone}`} role="status">
            {status.text}
          </p>
        )}
      </div>
    </Dialog>
  )
}
