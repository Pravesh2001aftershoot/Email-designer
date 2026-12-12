import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_KIT, type BrandKit } from '../email/doc'
import type { EmailDoc } from '../email/types'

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

export function useBrandKit() {
  return usePersistentState<BrandKit>('ed:brand-kit:v1', DEFAULT_KIT)
}

export function useDrafts() {
  const [drafts, setDrafts, error] = usePersistentState<EmailDoc[]>('ed:drafts:v1', [])
  const upsert = useCallback(
    (doc: EmailDoc) =>
      setDrafts((all) => {
        const next = all.filter((d) => d.id !== doc.id)
        return [{ ...doc, updatedAt: Date.now() }, ...next].slice(0, 30)
      }),
    [setDrafts],
  )
  const remove = useCallback((id: string) => setDrafts((all) => all.filter((d) => d.id !== id)), [setDrafts])
  return { drafts, upsert, remove, error }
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
