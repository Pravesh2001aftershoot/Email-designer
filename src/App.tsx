import { useCallback, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { Editor } from './components/Editor'
import { createDoc } from './email/doc'
import type { EmailDoc } from './email/types'
import { useBrandKit, useDrafts, useUiTheme } from './hooks/store'

export default function App() {
  const [uiTheme, setUiTheme] = useUiTheme()
  const [kit, setKit, kitError] = useBrandKit()
  const { drafts, upsert, remove, error: draftsError } = useDrafts()
  const [open, setOpen] = useState<EmailDoc | null>(null)

  const save = useCallback((d: EmailDoc) => upsert(d), [upsert])

  if (open) {
    return (
      <Editor
        key={open.id}
        initial={open}
        onSave={save}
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
      onOpenTemplate={(t, { theme, showLogo }) => setOpen(createDoc(t, { ...kit, brand: { ...kit.brand, showLogo } }, { theme }))}
      onOpenDraft={setOpen}
      onDeleteDraft={remove}
      uiTheme={uiTheme}
      setUiTheme={setUiTheme}
      storageError={kitError || draftsError}
    />
  )
}
