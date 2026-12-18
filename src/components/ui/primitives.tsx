import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Icon } from './icons'

/**
 * UI primitives mapped 1:1 to Storybook components:
 * Button, IconButton, Switch, Segmented, Tabs, TextField, Select, Slider,
 * Swatches, Chip, Tag, Eyebrow, Dialog / BottomSheet.
 */

type BtnVariant = 'primary' | 'secondary' | 'tertiary' | 'clear'

export function Button({
  variant = 'secondary',
  size = 'md',
  block,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; block?: boolean }) {
  return <button type="button" className={`btn btn--${variant} btn--${size}${block ? ' btn--block' : ''} ${className}`} {...rest} />
}

export function IconButton({
  label,
  variant = 'ghost',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; variant?: 'ghost' | 'outline' | 'muted' | 'pressed'; size?: 'sm' | 'md' }) {
  return (
    <button type="button" aria-label={label} title={label} className={`icon-btn icon-btn--${variant} icon-btn--${size} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode }) {
  const id = useId()
  return (
    <label className="switch-row" htmlFor={id}>
      <span className="switch-row__text">
        <span className="switch-row__label">{label}</span>
        {hint && <span className="switch-row__hint">{hint}</span>}
      </span>
      <button id={id} type="button" role="switch" aria-checked={checked} className="switch" onClick={() => onChange(!checked)}>
        <span className="switch__thumb" />
      </button>
    </label>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  size = 'md',
  stretch,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode; title?: string }[]
  label: string
  size?: 'sm' | 'md'
  stretch?: boolean
}) {
  return (
    <div className={`seg seg--${size}${stretch ? ' seg--stretch' : ''}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          title={o.title}
          className="seg__opt"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: string }[] }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" aria-selected={t.value === value} className="tab" onClick={() => onChange(t.value)}>
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, hint, children, inline }: { label?: ReactNode; hint?: ReactNode; children: ReactNode; inline?: boolean }) {
  return (
    <label className={`field${inline ? ' field--inline' : ''}`}>
      {label && <span className="field__label">{label}</span>}
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

export function TextInput({ value, onChange, placeholder, multiline, rows = 3, ...rest }: { value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; rows?: number; 'aria-label'?: string; type?: string; autoComplete?: string }) {
  if (multiline)
    return <textarea className="input input--area" value={value} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} {...rest} />
  return <input className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} {...rest} />
}

export function Select<T extends string>({ value, onChange, options, ...rest }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; 'aria-label'?: string }) {
  return (
    <span className="select">
      <select value={value} onChange={(e) => onChange(e.target.value as T)} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon.ChevronDown size={16} />
    </span>
  )
}

export function Slider({ value, onChange, min, max, step = 1, label, unit = '' }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; label: string; unit?: string }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="slider">
      <div className="slider__head">
        <span className="field__label">{label}</span>
        <span className="slider__value">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        style={{ ['--pct' as string]: `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export function Swatches<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; color: string; label: string }[]; label: string }) {
  return (
    <div className="swatches" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          aria-label={o.label}
          title={o.label}
          className="swatch"
          style={{ ['--swatch' as string]: o.color }}
          onClick={() => onChange(o.value)}
        >
          {o.value === value && <Icon.Check size={14} />}
        </button>
      ))}
    </div>
  )
}

export function Chip({ selected, onClick, children, count }: { selected?: boolean; onClick?: () => void; children: ReactNode; count?: number }) {
  return (
    <button type="button" className="chip" aria-pressed={!!selected} onClick={onClick}>
      {children}
      {count !== undefined && <span className="chip__count">{count}</span>}
    </button>
  )
}

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'dark' | 'muted' | 'success' }) {
  return <span className={`tag tag--${tone}`}>{children}</span>
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="eyebrow">{children}</span>
}

/** Centred dialog on desktop, bottom sheet on small screens (one component, CSS decides). */
export function Dialog({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  // Callers often pass a new onClose each render. Reading it from a ref keeps
  // the effect below tied to opening and closing only, so re-renders don't
  // pull focus out of the field being typed in.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current()
    window.addEventListener('keydown', onKey)
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open])
  if (!open) return null
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`dialog${wide ? ' dialog--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="sheet-handle" aria-hidden />
        <header className="dialog__head">
          <h2 className="dialog__title">{title}</h2>
          <IconButton label="Close" variant="muted" onClick={onClose}>
            <Icon.Close size={16} />
          </IconButton>
        </header>
        <div className="dialog__body">{children}</div>
        {footer && <footer className="dialog__foot">{footer}</footer>}
      </div>
    </div>
  )
}
