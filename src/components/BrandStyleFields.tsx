import { useRef, useState } from 'react'
import { imageFromFile, invertLogo } from '../email/images'
import { accents, fontPairs } from '../email/tokens'
import type { Brand, ButtonShape, EmailStyle } from '../email/types'
import { Icon } from './ui/icons'
import { Button, Eyebrow, Field, Segmented, Slider, Swatches, Switch, TextInput } from './ui/primitives'

/** Logo + brand name. Used per-email (Brand tab) and in the dashboard brand kit. */
export function BrandFields({ brand, onChange }: { brand: Brand; onChange: (b: Brand) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const darkRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const set = (p: Partial<Brand>) => onChange({ ...brand, ...p })

  const uploadDark = async (file?: File) => {
    if (!file) return
    try {
      const img = await imageFromFile(file, 800)
      set({ logoDark: { ...img, alt: brand.name || img.alt } })
    } catch {
      setError('That file could not be read as an image.')
    }
  }

  const upload = async (file?: File) => {
    if (!file) return
    setError(null)
    try {
      const logo = await imageFromFile(file, 800)
      const named = { ...logo, alt: brand.name || logo.alt }
      // Auto light version for dark emails; replaceable below.
      const logoDark = await invertLogo(named).catch(() => null)
      set({ logo: named, logoDark, showLogo: true })
    } catch {
      setError('That file could not be read as an image.')
    }
  }

  return (
    <div className="stack-4">
      <Switch
        checked={brand.showLogo}
        onChange={(showLogo) => set({ showLogo })}
        label="Show logo"
        hint={brand.logo ? 'Your logo appears in the header' : 'Uses your brand name as a wordmark until you upload a logo'}
      />

      <div className={`logo-drop${brand.showLogo ? '' : ' is-off'}`}>
        <button
          type="button"
          className="logo-drop__stage"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            upload(e.dataTransfer.files[0])
          }}
        >
          {brand.logo ? (
            <img src={brand.logo.src} alt={brand.logo.alt} />
          ) : (
            <span className="logo-drop__empty">
              <Icon.Upload size={18} />
              <span>Drop a logo or click to upload</span>
              <span className="field__hint">SVG or transparent PNG works best</span>
            </span>
          )}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
        {brand.logo && (
          <div className="logo-drop__actions">
            <Button size="sm" onClick={() => fileRef.current?.click()}>
              Replace
            </Button>
            <Button size="sm" variant="clear" onClick={() => set({ logo: null, logoDark: null })}>
              Remove
            </Button>
          </div>
        )}
        {brand.logo && (
          <div className="logo-dark">
            <span className="logo-dark__pic">{brand.logoDark ? <img src={brand.logoDark.src} alt="" /> : <span className="field__hint">None</span>}</span>
            <span className="logo-dark__text">
              <span className="field__label">Dark email version</span>
              <span className="field__hint">Auto-created by inverting your logo. Replace it with your own light logo if needed.</span>
            </span>
            <Button size="sm" variant="tertiary" onClick={() => darkRef.current?.click()}>
              Replace
            </Button>
            <input ref={darkRef} type="file" accept="image/*" hidden onChange={(e) => uploadDark(e.target.files?.[0])} />
          </div>
        )}
        {error && <p className="field__hint field__hint--error">{error}</p>}
      </div>

      {brand.showLogo && brand.logo && (
        <Slider label="Logo height" value={brand.logoHeight} min={16} max={72} step={2} unit="px" onChange={(logoHeight) => set({ logoHeight })} />
      )}

      <Field label="Brand name" hint="Used as the wordmark, in the footer and as logo alt text">
        <TextInput value={brand.name} onChange={(name) => set({ name })} placeholder="Your brand" />
      </Field>
    </div>
  )
}

/** Theme, accent, fonts and button shape. */
export function StyleFields({ style, onChange, hideTheme }: { style: EmailStyle; onChange: (s: EmailStyle) => void; hideTheme?: boolean }) {
  const set = (p: Partial<EmailStyle>) => onChange({ ...style, ...p })
  return (
    <div className="stack-5">
      {!hideTheme && (
        <div className="stack-2">
          <Eyebrow>Email theme</Eyebrow>
          <Segmented
            label="Email theme"
            stretch
            value={style.theme}
            onChange={(theme) => set({ theme })}
            options={[
              { value: 'light', label: (<><Icon.Sun size={15} /> Light</>) },
              { value: 'dark', label: (<><Icon.Moon size={15} /> Dark</>) },
            ]}
          />
        </div>
      )}

      <div className="stack-2">
        <Eyebrow>Accent</Eyebrow>
        <Swatches
          label="Accent colour"
          value={style.accent}
          onChange={(accent) => set({ accent })}
          options={accents.map((a) => ({ value: a.id, label: a.label, color: a[style.theme].fill }))}
        />
      </div>

      <div className="stack-2">
        <Eyebrow>Typeface</Eyebrow>
        <div className="font-grid" role="radiogroup" aria-label="Typeface">
          {fontPairs.map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={style.fonts === f.id} className="font-card" onClick={() => set({ fonts: f.id })}>
              <span className="font-card__sample" style={{ fontFamily: f.heading, fontWeight: f.headingWeight, fontSize: 26 * f.headingScale }}>
                Aa
              </span>
              <span className="font-card__name">{f.label}</span>
              <span className="font-card__hint">{f.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="stack-2">
        <Eyebrow>Buttons</Eyebrow>
        <Segmented<ButtonShape>
          label="Button shape"
          stretch
          value={style.buttonShape}
          onChange={(buttonShape) => set({ buttonShape })}
          options={[
            { value: 'square', label: 'Square' },
            { value: 'soft', label: 'Soft' },
            { value: 'pill', label: 'Pill' },
          ]}
        />
      </div>
    </div>
  )
}
