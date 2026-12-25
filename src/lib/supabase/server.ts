import { logger } from '@/lib/logger'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createServerSupabaseClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch (error) {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing sessions.
            logger.error(error instanceof Error ? error.message : String(error))
}
        },
      },
    }
  )
}

/**
 * @danger Uses service role key — bypasses RLS. Only use in admin/system contexts, never for user-facing endpoints.
 */
export async function createServiceRoleClient() {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_SERVICE_ROLE !== '1') {
    throw new Error(
      'createServiceRoleClient() bypasses RLS. Set ALLOW_SERVICE_ROLE=1 only when this call is explicitly required.'
    )
  }
  if (process.env.NODE_ENV !== 'production') {
    console.warn('[SUPABASE] createServiceRoleClient invoked — verify call site needs RLS bypass')
  }
  const { createClient } = await import('@supabase/supabase-js')
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
