import { useRef, useState, type DragEvent, type PointerEvent } from 'react'
import { imageFromFile, imageFromUrl, ratioOf } from '../email/images'
import type { ImageRef } from '../email/types'
import { Icon } from './ui/icons'
import { Button, Field, TextInput } from './ui/primitives'

/**
 * Image picker: drop / upload / paste a URL, edit alt text, and (when the
 * slot crops) set a focal point by clicking the image — mirrors the DS
 * FocalPoint + FitThumb components.
 */
export function ImageInput({
  value,
  onChange,
  showFocal,
  frameRatio,
  compact,
  maxW,
}: {
  value: ImageRef
  onChange: (img: ImageRef) => void
  showFocal?: boolean
  frameRatio?: number
  compact?: boolean
  maxW?: number
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [over, setOver] = useState(false)

  const take = async (p: Promise<ImageRef>) => {
    setBusy(true)
    setError(null)
    try {
      const img = await p
      onChange({ ...img, alt: value.alt && !img.alt ? value.alt : img.alt || value.alt })
      setUrl('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load that image.')
    } finally {
      setBusy(false)
    }
  }

  const onFiles = (files: FileList | null) => {
    const f = files?.[0]
    if (f && f.type.startsWith('image/')) take(imageFromFile(f, maxW))
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    onFiles(e.dataTransfer.files)
  }

  const setFocal = (e: PointerEvent<HTMLDivElement>) => {
    if (!showFocal) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    onChange({ ...value, focal: { x: +x.toFixed(3), y: +y.toFixed(3) } })
  }

  const r = ratioOf(value)
  const fx = value.focal?.x ?? 0.5
  const fy = value.focal?.y ?? 0.5

  // Crop window preview for the current frame ratio, in % of the image box.
  let cropBox: { l: number; t: number; w: number; h: number } | null = null
  if (showFocal && frameRatio) {
    let w = 1
    let h = 1
    if (r > frameRatio) w = frameRatio / r
    else h = r / frameRatio
    const l = Math.min(1 - w, Math.max(0, fx - w / 2))
    const t = Math.min(1 - h, Math.max(0, fy - h / 2))
    cropBox = { l: l * 100, t: t * 100, w: w * 100, h: h * 100 }
  }

  return (
    <div className={`image-input${compact ? ' image-input--compact' : ''}`}>
      <div
        className={`image-input__stage${over ? ' is-over' : ''}${showFocal ? ' is-focal' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <div className="image-input__pic" style={{ aspectRatio: String(r) }} onPointerDown={setFocal}>
          <img src={value.src} alt={value.alt} draggable={false} />
          {cropBox && (
            <div
              className="image-input__crop"
              style={{ left: `${cropBox.l}%`, top: `${cropBox.t}%`, width: `${cropBox.w}%`, height: `${cropBox.h}%` }}
            />
          )}
          {showFocal && <span className="image-input__focal" style={{ left: `${fx * 100}%`, top: `${fy * 100}%` }} />}
        </div>
        <span className="image-input__meta">
          {value.w}×{value.h}
        </span>
      </div>
      {showFocal && <p className="field__hint">Click the image to set what stays in frame.</p>}

      <div className="image-input__actions">
        <Button size="sm" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Icon.Upload size={14} /> {busy ? 'Loading…' : 'Upload'}
        </Button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFiles(e.target.files)} />
        <form
          className="image-input__url"
          onSubmit={(e) => {
            e.preventDefault()
            if (url.trim()) take(imageFromUrl(url.trim()))
          }}
        >
          <input className="input input--sm" placeholder="or paste image URL" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Image URL" />
        </form>
      </div>
      {error && <p className="field__hint field__hint--error">{error} Remote images must allow cross-origin access to export as PNG/PDF.</p>}
      {!compact && (
        <Field label="Alt text">
          <TextInput value={value.alt} onChange={(alt) => onChange({ ...value, alt })} placeholder="Describe the image" />
        </Field>
      )}
    </div>
  )
}
