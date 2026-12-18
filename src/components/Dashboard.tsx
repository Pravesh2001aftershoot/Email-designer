import type { User } from '@supabase/supabase-js'
import { useMemo, useState, type FormEvent } from 'react'
import { createDoc, type BrandKit } from '../email/doc'
import { rankTemplates } from '../email/intent'
import { renderEmail } from '../email/render'
import { blankTemplate, PURPOSES, templates } from '../email/templates'
import type { EmailDoc, EmailTheme, Purpose, SavedTemplate, Template } from '../email/types'
import { MIN_PASSWORD, sendPasswordReset, setNewPassword, signIn, signUp } from '../hooks/auth'
import { supabase } from '../lib/supabase'
import type { UiThemePref } from '../hooks/store'
import { BrandFields, StyleFields } from './BrandStyleFields'
import { EmailThumb } from './EmailFrame'
import { UiThemeToggle } from './UiThemeToggle'
import { Icon } from './ui/icons'
import { Button, Chip, Dialog, Eyebrow, Field, IconButton, Segmented, Switch, Tag, TextInput } from './ui/primitives'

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
  draftsLoading,
  saved,
  user,
  recovering,
  onRecovered,
  onSignOut,
  onOpenTemplate,
  onOpenSaved,
  onDeleteSaved,
  onOpenDraft,
  onDeleteDraft,
  uiTheme,
  setUiTheme,
  storageError,
}: {
  kit: BrandKit
  setKit: (k: BrandKit) => void
  drafts: EmailDoc[]
  draftsLoading: boolean
  saved: SavedTemplate[]
  user: User | null
  /** Arrived from a password-reset link: ask for a new password. */
  recovering: boolean
  onRecovered: () => void
  onSignOut: () => Promise<void>
  onOpenTemplate: (t: Template, opts: { theme: EmailTheme; showLogo: boolean }) => void
  onOpenSaved: (t: SavedTemplate) => void
  onDeleteSaved: (id: string) => void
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
  const [accountOpen, setAccountOpen] = useState(false)
  const where = user ? 'Saved to your account' : 'Saved in this browser'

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

  // Saved templates are shown as they were saved: their own style and brand.
  const savedThumbs = useMemo(() => new Map(saved.map((t) => [t.id, renderEmail(t.doc, { mode: 'export' })])), [saved])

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
          {supabase && (
            <Button size="sm" variant="tertiary" onClick={() => setAccountOpen(true)} title={user?.email ?? 'Sign in to save your work to an account'}>
              {user ? (
                <>
                  <span className="avatar" aria-hidden>
                    {(user.email ?? '?').charAt(0).toUpperCase()}
                  </span>
                  <span className="hide-xs">Account</span>
                </>
              ) : (
                'Sign in'
              )}
            </Button>
          )}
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

      {draftsLoading && <p className="section section__meta">Loading your emails…</p>}

      {saved.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">My templates</h2>
            <span className="section__meta">{where}</span>
          </div>
          <div className="grid">
            {saved.map((t) => (
              <article key={t.id} className="card">
                <button type="button" className="card__open" onClick={() => onOpenSaved(t)} aria-label={`Use template ${t.name}`}>
                  <EmailThumb html={savedThumbs.get(t.id)!} title={t.name} />
                  <span className="card__cta">
                    <Icon.Edit size={14} /> Use template
                  </span>
                </button>
                <div className="card__body">
                  <div className="card__row">
                    <h3 className="card__title">{t.name}</h3>
                    <IconButton label={`Delete template ${t.name}`} size="sm" onClick={() => confirm(`Delete the template “${t.name}”? Emails made from it are kept.`) && onDeleteSaved(t.id)}>
                      <Icon.Trash size={14} />
                    </IconButton>
                  </div>
                  {t.description && <p className="card__desc">{t.description}</p>}
                  <p className="card__trigger">
                    <Icon.Clock size={12} /> Saved {timeAgo(t.updatedAt)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {drafts.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Your drafts</h2>
            <span className="section__meta">{where}</span>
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

      <AccountDialog open={accountOpen} onClose={() => setAccountOpen(false)} user={user} onSignOut={onSignOut} />
      <NewPasswordDialog open={recovering && !!user} onDone={onRecovered} />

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

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim())

type AuthMode = 'signin' | 'signup' | 'forgot'

/**
 * Sign in or create an account with email and password, or ask for a
 * password-reset email. Signed in, shows the account and a sign-out button.
 */
function AccountDialog({ open, onClose, user, onSignOut }: { open: boolean; onClose: () => void; user: User | null; onSignOut: () => Promise<void> }) {
  const [mode, setMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** Set once an email has gone out (confirmation or reset): shown instead of the form. */
  const [sent, setSent] = useState<string | null>(null)

  const switchTo = (m: AuthMode) => {
    setMode(m)
    setError(null)
    setSent(null)
  }
  const close = () => {
    switchTo('signin')
    setPassword('')
    setBusy(false)
    onClose()
  }

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const addr = email.trim()
    if (!isEmail(addr)) return setError('Enter a valid email address.')
    if (mode === 'forgot')
      return run(async () => {
        await sendPasswordReset(addr)
        setSent(`We sent a link to ${addr}. Open it to choose a new password.`)
      })
    if (mode === 'signup' && password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`)
    if (!password) return setError('Enter your password.')
    return run(async () => {
      if (mode === 'signin') {
        await signIn(addr, password)
        close()
        return
      }
      const { confirm } = await signUp(addr, password)
      if (confirm) setSent(`We sent a confirmation link to ${addr}. Open it to finish creating your account, then sign in.`)
      else close()
    })
  }

  if (user) {
    return (
      <Dialog
        open={open}
        onClose={close}
        title="Account"
        footer={
          <Button
            disabled={busy}
            onClick={() =>
              run(async () => {
                await onSignOut()
                close()
              })
            }
          >
            {busy ? 'Saving and signing out…' : 'Sign out'}
          </Button>
        }
      >
        <div className="stack-3">
          <p className="account__email">{user.email}</p>
          <p className="field__hint">Your drafts, templates, brand kit and uploaded images are saved to this account, so they are there on any computer you sign in on.</p>
        </div>
      </Dialog>
    )
  }

  const title = mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Reset password' : 'Sign in'
  return (
    <Dialog open={open} onClose={close} title={title}>
      {sent ? (
        <div className="stack-3">
          <p className="account__email">Check your email</p>
          <p className="field__hint">{sent}</p>
          <Button size="sm" variant="tertiary" onClick={() => switchTo('signin')}>
            Back to sign in
          </Button>
        </div>
      ) : (
        <form className="stack-4" onSubmit={submit} noValidate>
          {mode !== 'forgot' && (
            <Segmented<AuthMode>
              label="Sign in or create an account"
              stretch
              size="sm"
              value={mode}
              onChange={switchTo}
              options={[
                { value: 'signin', label: 'Sign in' },
                { value: 'signup', label: 'Create account' },
              ]}
            />
          )}
          <p className="field__hint">
            {mode === 'forgot'
              ? 'Enter the email you signed up with and we’ll send a link to choose a new password.'
              : 'Keep your drafts, templates and brand kit in an account and open them on any computer.'}
          </p>
          <Field label="Email">
            <TextInput type="email" value={email} onChange={setEmail} placeholder="you@studio.com" autoComplete="email" />
          </Field>
          {mode !== 'forgot' && (
            <Field label="Password" hint={mode === 'signup' ? `At least ${MIN_PASSWORD} characters.` : undefined}>
              <TextInput type="password" value={password} onChange={setPassword} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
            </Field>
          )}
          {error && (
            <p className="field__hint field__hint--error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? 'One moment…' : mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Sign in'}
          </Button>
          {mode === 'signin' && (
            <button type="button" className="text-link" onClick={() => switchTo('forgot')}>
              Forgot password?
            </button>
          )}
          {mode === 'signup' && <p className="field__hint">Emails already saved in this browser are copied to your new account.</p>}
          {mode === 'forgot' && (
            <button type="button" className="text-link" onClick={() => switchTo('signin')}>
              Back to sign in
            </button>
          )}
        </form>
      )}
    </Dialog>
  )
}

/** After a password-reset link: the person is signed in and picks a new password. */
function NewPasswordDialog({ open, onDone }: { open: boolean; onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`)
    setBusy(true)
    setError(null)
    try {
      await setNewPassword(password)
      setPassword('')
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the password. Try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onClose={onDone} title="Choose a new password">
      <form className="stack-4" onSubmit={submit} noValidate>
        <Field label="New password" hint={`At least ${MIN_PASSWORD} characters.`}>
          <TextInput type="password" value={password} onChange={setPassword} autoComplete="new-password" />
        </Field>
        {error && (
          <p className="field__hint field__hint--error" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save password'}
        </Button>
      </form>
    </Dialog>
  )
}
