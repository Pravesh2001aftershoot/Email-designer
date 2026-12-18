import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase client, or null when the app has no project configured.
 *
 * Without `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see .env.example)
 * the app runs as before: no sign-in, everything saved in this browser.
 * The anon / publishable key is meant to be public; row level security
 * (supabase/migrations) is what keeps each user's data private.
 */
const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
// Only the project's address: a URL copied with a path such as /rest/v1/ breaks sign-in.
const url = rawUrl ? new URL(rawUrl).origin : undefined
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) as string | undefined

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null

/** Public bucket for uploaded images (created by the migration). */
export const IMAGE_BUCKET = 'email-images'
