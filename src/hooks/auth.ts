import type { AuthError, User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

/** Shortest password accepted when creating an account or setting a new one. */
export const MIN_PASSWORD = 8

/**
 * The signed-in user, or null. `ready` is false until the stored session
 * has been read, so the app doesn't flash local data before cloud data.
 * `recovering` is true after someone opens a password-reset link: they are
 * signed in and should be asked for a new password.
 * Always `{ user: null, ready: true }` when Supabase isn't configured.
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(!supabase)
  const [recovering, setRecovering] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      // Token refreshes hand back the same user; keep the object stable so syncing doesn't restart.
      setUser((cur) => (cur?.id === session?.user?.id ? cur : (session?.user ?? null)))
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return { user, ready, recovering, doneRecovering: () => setRecovering(false) }
}

/** Supabase's messages, in plainer words where they are unclear. */
function friendly(error: AuthError): Error {
  const m = error.message
  if (/invalid login credentials/i.test(m)) return new Error('That email and password don’t match. Check them, or reset your password.')
  if (/email not confirmed/i.test(m)) return new Error('Confirm your email first: open the link we sent when you created the account.')
  if (/already registered|already exists/i.test(m)) return new Error('There is already an account for this email. Sign in instead.')
  if (/rate limit|too many/i.test(m)) return new Error('Too many attempts. Wait a minute and try again.')
  return new Error(m)
}

function client() {
  if (!supabase) throw new Error('Sign-in is not set up.')
  return supabase
}

const here = () => window.location.origin + window.location.pathname

export async function signIn(email: string, password: string) {
  const { error } = await client().auth.signInWithPassword({ email, password })
  if (error) throw friendly(error)
}

/**
 * Creates an account. When the project requires email confirmation there is
 * no session yet, and `confirm` is true: the person must open the email first.
 */
export async function signUp(email: string, password: string): Promise<{ confirm: boolean }> {
  const { data, error } = await client().auth.signUp({ email, password, options: { emailRedirectTo: here() } })
  if (error) throw friendly(error)
  // Supabase hides whether an address is taken: a known address comes back with no identities.
  if (data.user && data.user.identities?.length === 0) throw new Error('There is already an account for this email. Sign in instead.')
  return { confirm: !data.session }
}

/** Emails a link that signs the person in and lets them choose a new password. */
export async function sendPasswordReset(email: string) {
  const { error } = await client().auth.resetPasswordForEmail(email, { redirectTo: here() })
  if (error) throw friendly(error)
}

export async function setNewPassword(password: string) {
  const { error } = await client().auth.updateUser({ password })
  if (error) throw friendly(error)
}

export async function signOut() {
  await supabase?.auth.signOut()
}
