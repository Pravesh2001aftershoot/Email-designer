import { useCallback, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { Editor } from './components/Editor'
import { createDoc, docFromSaved, toSavedTemplate } from './email/doc'
import type { EmailDoc } from './email/types'
import { signOut, useAuth } from './hooks/auth'
import { useBrandKit, useDrafts, useSavedTemplates, useUiTheme } from './hooks/store'

export default function App() {
  const [uiTheme, setUiTheme] = useUiTheme()
  const { user, ready, recovering, doneRecovering } = useAuth()
  const { kit, setKit, flush: flushKit, error: kitError } = useBrandKit(user)
  const { drafts, upsert, remove, flush: flushDrafts, loading: draftsLoading, error: draftsError } = useDrafts(user)
  const { saved, save: saveTemplate, remove: removeTemplate, flush: flushSaved, error: savedError } = useSavedTemplates(user)
  const [open, setOpen] = useState<EmailDoc | null>(null)

  const save = useCallback((d: EmailDoc) => upsert(d), [upsert])

  /** Saves the email as a template; returns the template id so saving again updates it. */
  const saveAsTemplate = useCallback(
    (doc: EmailDoc, name: string, description: string, id?: string) => {
      const t = toSavedTemplate(doc, name, description, id)
      saveTemplate(t)
      return t.id
    },
    [saveTemplate],
  )

  const handleSignOut = useCallback(async () => {
    // Write anything still waiting before the session goes away.
    await Promise.all([flushKit(), flushDrafts(), flushSaved()])
    await signOut()
  }, [flushKit, flushDrafts, flushSaved])

  // Wait for the stored session so signed-in users don't see local data first.
  if (!ready) return null

  if (open) {
    return (
      <Editor
        key={open.id}
        initial={open}
        onSave={save}
        onSaveTemplate={saveAsTemplate}
        onBack={() => {
          setOpen(null)
          window.scrollTo(0, 0)
        }}
        uiTheme={uiTheme}
        setUiTheme={setUiTheme}
      />
    )
  }

  return (
    <Dashboard
      kit={kit}
      setKit={setKit}
      drafts={drafts}
      draftsLoading={draftsLoading}
      saved={saved}
      user={user}
      recovering={recovering}
      onRecovered={doneRecovering}
      onSignOut={handleSignOut}
      onOpenTemplate={(t, { theme, showLogo }) => setOpen(createDoc(t, { ...kit, brand: { ...kit.brand, showLogo } }, { theme }))}
      onOpenSaved={(t) => setOpen(docFromSaved(t))}
      onDeleteSaved={removeTemplate}
      onOpenDraft={setOpen}
      onDeleteDraft={remove}
      uiTheme={uiTheme}
      setUiTheme={setUiTheme}
      storageError={kitError || draftsError || savedError}
    />
  )
}
