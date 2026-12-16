import { useMemo, useState } from 'react'
import { createDoc, type BrandKit } from '../email/doc'
import { rankTemplates } from '../email/intent'
import { renderEmail } from '../email/render'
import { blankTemplate, PURPOSES, templates } from '../email/templates'
import type { EmailDoc, EmailTheme, Purpose, Template } from '../email/types'
import type { UiThemePref } from '../hooks/store'
import { BrandFields, StyleFields } from './BrandStyleFields'
import { EmailThumb } from './EmailFrame'
import { UiThemeToggle } from './UiThemeToggle'
import { Icon } from './ui/icons'
import { Button, Chip, Dialog, Eyebrow, IconButton, Segmented, Switch, Tag } from './ui/primitives'

const SUGGESTIONS = ['Wedding gallery is ready', 'Gallery expires next week', 'Early bird discount', 'Sale is live', 'Black Friday sale', "Mother's Day", 'Autumn mini sessions', 'Ask for a review']

const purposeOf = (p: Purpose) => PURPOSES.find((x) => x.id === p) ?? PURPOSES[0]
const purposeLabel = (p: Purpose) => purposeOf(p).label

function timeAgo(t: number) {
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function Dashboard({
  kit,
  setKit,
  drafts,
  onOpenTemplate,
  onOpenDraft,
  onDeleteDraft,
  uiTheme,
  setUiTheme,
  storageError,
}: {
  kit: BrandKit
  setKit: (k: BrandKit) => void
  drafts: EmailDoc[]
  onOpenTemplate: (t: Template, opts: { theme: EmailTheme; showLogo: boolean }) => void
  onOpenDraft: (d: EmailDoc) => void
  onDeleteDraft: (id: string) => void
  uiTheme: UiThemePref
  setUiTheme: (t: UiThemePref) => void
  storageError: string | null
}) {
  const [brief, setBrief] = useState('')
  const [filter, setFilter] = useState<Purpose | 'all'>('all')
  const [previewTheme, setPreviewTheme] = useState<EmailTheme>(kit.style.theme)
  const [showLogo, setShowLogo] = useState(kit.brand.showLogo)
  const [kitOpen, setKitOpen] = useState(false)

  const { purpose: detected, ranked, matches } = useMemo(() => rankTemplates(brief), [brief])

  // Typing a brief auto-selects the detected purpose; the chips still let the user override.
  const activeFilter = filter === 'all' && detected && brief ? detected : filter
  const visible = ranked.filter((t) => activeFilter === 'all' || t.purpose === activeFilter)

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: templates.length }
    for (const t of templates) c[t.purpose] = (c[t.purpose] ?? 0) + 1
    return c
  }, [])

  // Thumbnails reflect the brand kit + the dashboard's theme / logo toggles.
  const thumbs = useMemo(() => {
    const out = new Map<string, string>()
    for (const t of templates) {
      const doc = createDoc(t, { ...kit, brand: { ...kit.brand, showLogo } }, { theme: previewTheme })
      out.set(t.id, renderEmail(doc, { mode: 'export' }))
    }
    return out
  }, [kit, previewTheme, showLogo])

  return (
    <div className="dash">
      <header className="topbar">
        <div className="topbar__left">
          <span className="wordmark">
            <span className="wordmark__mark" aria-hidden>
              <Icon.Logo size={16} />
            </span>
            Email Designer
          </span>
        </div>
        <div className="topbar__center" />
        <div className="topbar__right">
          <Button size="sm" variant="tertiary" onClick={() => setKitOpen(true)}>
            {kit.brand.logo ? <img className="kit-logo" src={kit.brand.logo.src} alt="" /> : <Icon.Logo size={15} />}
            <span className="hide-xs">Brand kit</span>
          </Button>
          <UiThemeToggle value={uiTheme} onChange={setUiTheme} />
        </div>
      </header>

      <section className="hero">
        <Eyebrow>Client emails for photographers</Eyebrow>
        <h1 className="hero__title">What are you sending?</h1>
        <p className="hero__sub">Describe the email and we will surface the right layouts — transactional, automations, communication, promotional or seasonal campaigns.</p>
        <div className="brief">
          <Icon.Sparkle size={18} />
          <input
            className="brief__input"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="e.g. Wedding gallery is ready, or autumn mini sessions in the park"
            aria-label="Describe your email"
          />
          {brief && (
            <IconButton label="Clear" size="sm" onClick={() => setBrief('')}>
              <Icon.Close size={14} />
            </IconButton>
          )}
        </div>
        {brief ? (
          <p className="hero__detected" role="status">
            {detected ? (
              <>
                Looks like <strong>{purposeOf(detected).phrase}</strong>
                {matches.size > 0 && <> · {matches.size} best {matches.size === 1 ? 'match' : 'matches'} first</>}
              </>
            ) : (
              'No clear match — showing everything. Try words like “gallery”, “reminder” or “prints”.'
            )}
          </p>
        ) : (
          <div className="suggestions">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="suggestion" onClick={() => setBrief(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
      </section>

      {storageError && <p className="notice notice--error dash__notice">{storageError}</p>}

      {drafts.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Your drafts</h2>
            <span className="section__meta">Saved in this browser</span>
          </div>
          <div className="drafts">
            {drafts.map((d) => (
              <div key={d.id} className="draft">
                <button type="button" className="draft__open" onClick={() => onOpenDraft(d)}>
                  <span className="draft__name">{d.name}</span>
                  <span className="draft__meta">
                    {purposeLabel(d.purpose)} · {d.style.theme} · {timeAgo(d.updatedAt)}
                  </span>
                </button>
                <IconButton label={`Delete draft ${d.name}`} size="sm" onClick={() => onDeleteDraft(d.id)}>
                  <Icon.Trash size={14} />
                </IconButton>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="toolbar">
          <div className="chips" role="group" aria-label="Filter by purpose">
            <Chip selected={activeFilter === 'all'} onClick={() => setFilter('all')} count={counts.all}>
              All
            </Chip>
            {PURPOSES.map((p) => (
              <Chip key={p.id} selected={activeFilter === p.id} onClick={() => setFilter(filter === p.id ? 'all' : p.id)} count={counts[p.id]}>
                {p.label}
              </Chip>
            ))}
          </div>
          <div className="toolbar__controls">
            <Segmented
              label="Template preview theme"
              size="sm"
              value={previewTheme}
              onChange={setPreviewTheme}
              options={[
                { value: 'light', label: (<><Icon.Sun size={15} /> Light</>) },
                { value: 'dark', label: (<><Icon.Moon size={15} /> Dark</>) },
              ]}
            />
            <div className="toolbar__switch">
              <Switch checked={showLogo} onChange={setShowLogo} label="Logo" />
            </div>
          </div>
        </div>

        <div className="grid">
          <article className="card">
            <button type="button" className="card__open" onClick={() => onOpenTemplate(blankTemplate, { theme: previewTheme, showLogo })} aria-label="Start a blank email">
              <div className="thumb thumb--blank" aria-hidden>
                <span className="thumb--blank__plus">
                  <Icon.Plus size={22} />
                </span>
                <span className="thumb--blank__bar" style={{ width: '46%' }} />
                <span className="thumb--blank__bar" style={{ width: '70%' }} />
                <span className="thumb--blank__bar thumb--blank__bar--btn" />
              </div>
              <span className="card__cta">
                <Icon.Plus size={14} /> Start blank
              </span>
            </button>
            <div className="card__body">
              <div className="card__row">
                <h3 className="card__title">{blankTemplate.name}</h3>
                <Tag tone="muted">From scratch</Tag>
              </div>
              <p className="card__desc">{blankTemplate.description}</p>
            </div>
          </article>
          {visible.map((t) => (
            <article key={t.id} className={`card${matches.has(t.id) ? ' is-match' : ''}`}>
              <button type="button" className="card__open" onClick={() => onOpenTemplate(t, { theme: previewTheme, showLogo })} aria-label={`Customise ${t.name}`}>
                <EmailThumb html={thumbs.get(t.id)!} title={t.name} />
                <span className="card__cta">
                  <Icon.Edit size={14} /> Customise
                </span>
              </button>
              <div className="card__body">
                <div className="card__row">
                  <h3 className="card__title">{t.name}</h3>
                  {matches.has(t.id) ? <Tag tone="dark">Best match</Tag> : <Tag tone="muted">{purposeLabel(t.purpose)}</Tag>}
                </div>
                <p className="card__desc">{t.description}</p>
                {t.trigger && (
                  <p className="card__trigger">
                    <Icon.Clock size={12} /> {t.purpose === 'campaign' ? 'Send' : 'Sends'}: {t.trigger}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
        {visible.length === 0 && (
          <div className="empty">
            <p>No templates in this category.</p>
            <Button size="sm" onClick={() => setFilter('all')}>
              Show all
            </Button>
          </div>
        )}
      </section>

      <footer className="dash__foot">Light & dark · PNG, PDF & HTML export · Email-client-safe HTML</footer>

      <Dialog
        open={kitOpen}
        onClose={() => setKitOpen(false)}
        title="Brand kit"
        wide
        footer={
          <Button variant="primary" onClick={() => setKitOpen(false)}>
            Done
          </Button>
        }
      >
        <p className="field__hint" style={{ marginBottom: 20 }}>
          Applied to every template preview and to each new email. You can still change anything per email.
        </p>
        <div className="kit-grid">
          <BrandFields
            brand={kit.brand}
            onChange={(brand) => {
              setKit({ ...kit, brand })
              setShowLogo(brand.showLogo)
            }}
          />
          <StyleFields
            style={kit.style}
            onChange={(style) => {
              setKit({ ...kit, style })
              setPreviewTheme(style.theme)
            }}
          />
        </div>
      </Dialog>
    </div>
  )
}
