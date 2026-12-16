import type { User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { DEFAULT_KIT, type BrandKit } from '../email/doc'
import type { EmailDoc, SavedTemplate } from '../email/types'
import { useSyncedList, useSyncedValue } from './cloud'

/** Small localStorage-backed state. Quota errors (big uploads) are reported, not thrown. */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
        setError(null)
      } catch {
        setError('Storage is full — large uploaded images could not be saved locally. Export to keep your work.')
      }
    }, 250)
    return () => clearTimeout(t)
  }, [key, value])
  return [value, setValue, error] as const
}

export type UiThemePref = 'light' | 'dark' | 'system'

export function useUiTheme() {
  const [pref, setPref] = useState<UiThemePref>(() => (localStorage.getItem('ed:ui-theme') as UiThemePref) || 'system')
  useEffect(() => {
    localStorage.setItem('ed:ui-theme', pref)
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = pref === 'dark' || (pref === 'system' && mq.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [pref])
  return [pref, setPref] as const
}

/** Brand kit: in this browser when signed out, in the account when signed in. */
export function useBrandKit(user: User | null) {
  const { value, set, flush, error } = useSyncedValue<BrandKit>('ed:brand-kit:v1', DEFAULT_KIT, user)
  return { kit: value, setKit: set, flush, error }
}

export function useDrafts(user: User | null) {
  const { items, upsert, remove, flush, loading, error } = useSyncedList<EmailDoc>('emails', 'ed:drafts:v1', user, 30)
  return { drafts: items, upsert, remove, flush, loading, error }
}

/** "My templates": emails saved to start new ones from. */
export function useSavedTemplates(user: User | null) {
  const { items, upsert, remove, flush, loading, error } = useSyncedList<SavedTemplate>('saved_templates', 'ed:saved-templates:v1', user, 100)
  return { saved: items, save: upsert, remove, flush, loading, error }
}

export function useMediaQuery(q: string) {
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}
