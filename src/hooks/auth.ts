import type { User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

/**
 * The signed-in user, or null. `ready` is false until the stored session
 * has been read, so the app doesn't flash local data before cloud data.
 * Always `{ user: null, ready: true }` when Supabase isn't configured.
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(!supabase)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Token refreshes hand back the same user; keep the object stable so syncing doesn't restart.
      setUser((cur) => (cur?.id === session?.user?.id ? cur : (session?.user ?? null)))
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return { user, ready }
}

/** Emails a one-time sign-in link. New addresses get an account on first use. */
export async function sendSignInLink(email: string) {
  if (!supabase) throw new Error('Sign-in is not set up.')
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin + window.location.pathname },
  })
  if (error) throw error
}

export async function signOut() {
  await supabase?.auth.signOut()
}
