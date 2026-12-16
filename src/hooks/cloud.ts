import type { User } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { IMAGE_BUCKET, supabase } from '../lib/supabase'
import { usePersistentState } from './store'

/**
 * Account sync. Signed out, data lives in localStorage exactly as before.
 * Signed in, it is read from Supabase once and every change is written back
 * shortly after it is made (the editor saves on each keystroke, so writes
 * to the same row are debounced).
 *
 * The first time a user signs in on a browser, whatever that browser had
 * saved locally is copied to their account, so no work is lost.
 */

const SAVE_DELAY = 800

/* ───────────────────────────── images ───────────────────────────── */

const uploaded = new Map<string, string>()

/**
 * Uploads every `data:image/…` string inside `value` to storage and returns
 * a copy with public URLs in their place. Files are named by content hash,
 * so the same image is stored once however often it is saved.
 */
async function hoistImages<T>(value: T, userId: string): Promise<T> {
  const found = new Set<string>()
  JSON.stringify(value, (_k, v) => {
    if (typeof v === 'string' && v.startsWith('data:image/')) found.add(v)
    return v
  })
  if (!found.size) return value
  await Promise.all(
    [...found]
      .filter((d) => !uploaded.has(d))
      .map(async (d) => {
        uploaded.set(d, await uploadDataUrl(d, userId))
      }),
  )
  return JSON.parse(JSON.stringify(value, (_k, v) => (typeof v === 'string' && uploaded.has(v) ? uploaded.get(v) : v)))
}

async function uploadDataUrl(dataUrl: string, userId: string) {
  const store = supabase!.storage.from(IMAGE_BUCKET)
  const blob = await (await fetch(dataUrl)).blob()
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  const hash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[blob.type] ?? 'png'
  const path = `${userId}/${hash}.${ext}`
  const { error } = await store.upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  // Same hash = same bytes: an existing file is the one we wanted.
  if (error && !/exist|duplicate/i.test(error.message)) throw error
  return store.getPublicUrl(path).data.publicUrl
}

/* ────────────────────────── debounced writes ────────────────────────── */

function usePending() {
  const pending = useRef(new Map<string, { timer: number; run: () => Promise<void> }>())
  const schedule = useCallback((key: string, run: () => Promise<void>) => {
    const prev = pending.current.get(key)
    if (prev) clearTimeout(prev.timer)
    const timer = window.setTimeout(() => {
      pending.current.delete(key)
      void run()
    }, SAVE_DELAY)
    pending.current.set(key, { timer, run })
  }, [])
  const cancel = useCallback((key: string) => {
    const prev = pending.current.get(key)
    if (prev) clearTimeout(prev.timer)
    pending.current.delete(key)
  }, [])
  /** Write everything now, e.g. before signing out. */
  const flush = useCallback(async () => {
    const all = [...pending.current.values()]
    pending.current.clear()
    all.forEach((p) => clearTimeout(p.timer))
    await Promise.all(all.map((p) => p.run()))
  }, [])
  return { schedule, cancel, flush }
}

const message = (e: unknown) => (e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String(e.message) : 'Unknown error')

/* ───────────────────────────── lists ───────────────────────────── */

interface Item {
  id: string
  name: string
  updatedAt: number
}

/**
 * A list of items (drafts, saved templates) kept in localStorage when signed
 * out and in `table` when signed in. Newest first, at most `limit`.
 */
export function useSyncedList<T extends Item>(table: 'emails' | 'saved_templates', localKey: string, user: User | null, limit: number) {
  const [local, setLocal, localError] = usePersistentState<T[]>(localKey, [])
  const [remote, setRemote] = useState<T[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { schedule, cancel, flush } = usePending()
  const cloud = !!(supabase && user)
  const localRef = useRef(local)
  localRef.current = local

  const push = useCallback(
    async (item: T, userId: string) => {
      try {
        const data = await hoistImages(item, userId)
        const { error } = await supabase!
          .from(table)
          .upsert({ user_id: userId, id: item.id, name: item.name, data, updated_at: new Date(item.updatedAt).toISOString() }, { onConflict: 'user_id,id' })
        if (error) throw error
        setError(null)
      } catch (e) {
        setError(`Could not save “${item.name}” to your account: ${message(e)}`)
      }
    },
    [table],
  )

  // Load on sign-in; drop back to local data on sign-out.
  useEffect(() => {
    if (!supabase || !user) {
      setRemote(null)
      return
    }
    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase.from(table).select('data, updated_at').order('updated_at', { ascending: false }).limit(limit)
      if (cancelled) return
      if (error) {
        setError(`Could not load from your account: ${error.message}`)
        setRemote([])
        return
      }
      let items = (data ?? []).map((r) => ({ ...(r.data as T), updatedAt: Date.parse(r.updated_at) }))
      const imported = `ed:imported:${table}:${user.id}`
      if (!localStorage.getItem(imported)) {
        const missing = localRef.current.filter((l) => !items.some((i) => i.id === l.id))
        await Promise.all(missing.map((m) => push(m, user.id)))
        if (cancelled) return
        items = [...missing, ...items].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit)
        localStorage.setItem(imported, '1')
      }
      setRemote(items)
    })()
    return () => {
      cancelled = true
    }
  }, [user, table, limit, push])

  const upsert = useCallback(
    (item: T) => {
      const next = { ...item, updatedAt: Date.now() }
      const put = (all: T[]) => [next, ...all.filter((d) => d.id !== item.id)].slice(0, limit)
      if (!cloud) return setLocal(put)
      setRemote((all) => put(all ?? []))
      schedule(item.id, () => push(next, user!.id))
    },
    [cloud, user, limit, setLocal, schedule, push],
  )

  const remove = useCallback(
    (id: string) => {
      if (!cloud) return setLocal((all) => all.filter((d) => d.id !== id))
      cancel(id)
      setRemote((all) => (all ?? []).filter((d) => d.id !== id))
      supabase!
        .from(table)
        .delete()
        .eq('id', id)
        .then(({ error }) => error && setError(`Could not delete: ${error.message}`))
    },
    [cloud, table, setLocal, cancel],
  )

  return {
    items: cloud ? (remote ?? []) : local,
    loading: cloud && remote === null,
    upsert,
    remove,
    flush,
    error: cloud ? error : localError,
  }
}

/* ───────────────────────────── one value ───────────────────────────── */

/** A single per-user value (the brand kit): localStorage signed out, `brand_kits` signed in. */
export function useSyncedValue<T>(localKey: string, initial: T, user: User | null) {
  const [local, setLocal, localError] = usePersistentState<T>(localKey, initial)
  const [remote, setRemote] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { schedule, flush } = usePending()
  const cloud = !!(supabase && user)
  const localRef = useRef(local)
  localRef.current = local

  const push = useCallback(async (value: T, userId: string) => {
    try {
      const data = await hoistImages(value, userId)
      const { error } = await supabase!.from('brand_kits').upsert({ user_id: userId, data, updated_at: new Date().toISOString() })
      if (error) throw error
      setError(null)
    } catch (e) {
      setError(`Could not save your brand kit: ${message(e)}`)
    }
  }, [])

  useEffect(() => {
    if (!supabase || !user) {
      setRemote(null)
      return
    }
    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase.from('brand_kits').select('data').maybeSingle()
      if (cancelled) return
      if (error) {
        setError(`Could not load your brand kit: ${error.message}`)
        setRemote(localRef.current)
        return
      }
      if (data) return setRemote(data.data as T)
      // First sign-in: the account starts with this browser's kit.
      setRemote(localRef.current)
      void push(localRef.current, user.id)
    })()
    return () => {
      cancelled = true
    }
  }, [user, push])

  const set = useCallback(
    (value: T) => {
      if (!cloud) return setLocal(value)
      setRemote(value)
      schedule('value', () => push(value, user!.id))
    },
    [cloud, user, setLocal, schedule, push],
  )

  return {
    value: cloud ? (remote ?? local) : local,
    set,
    flush,
    error: cloud ? error : localError,
  }
}
