import { NextRequest, NextResponse } from 'next/server'
import { siteOriginFor } from '@/utils/site-origin'
import { createClient } from '@/utils/supabase/server'
import type { ProfileAdminFlag } from '@/types/profile'

const FALLBACK_SITE_URL = 'http://localhost:3003'

// Same origin the sign-in started from, so the redirect after sign-in stays
// on that address (see utils/site-origin.ts).
const getRequestOrigin = (request: NextRequest) => siteOriginFor(request) ?? FALLBACK_SITE_URL

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = getRequestOrigin(request)

  if (!code) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('No code provided')}`
    )
  }

  const supabase = await createClient()
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
    code
  )

  if (exchangeError) {
    console.error('Error exchanging code for session:', exchangeError)
    await supabase.auth.signOut({ scope: 'local' })
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('Failed to exchange code')}`
    )
  }

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('Error getting user:', userError)
      await supabase.auth.signOut({ scope: 'local' })
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(
          'Failed to get user information'
        )}`
      )
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('is_superadmin,is_matrix_admin')
      .eq('id', user.id)
      .single<ProfileAdminFlag>()

    if (profileError) {
      console.error('Error checking profile:', profileError)
      await supabase.auth.signOut({ scope: 'local' })
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent('Error checking user profile')}`
      )
    }

    const hasAccess =
      profile?.is_superadmin === true || profile?.is_matrix_admin === true

    if (!hasAccess) {
      console.error('User lacks admin access:', user.id)
      await supabase.auth.signOut({ scope: 'local' })
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(
          'Access denied. Superadmin or matrix admin privileges required.'
        )}`
      )
    }

    console.log('Successfully authenticated admin:', user.id)
    return NextResponse.redirect(new URL('/', origin), 303)
  } catch (error) {
    console.error('Unexpected error in auth callback:', error)
    await supabase.auth.signOut({ scope: 'local' })
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(
        'An unexpected error occurred during sign in'
      )}`
    )
  }
}
