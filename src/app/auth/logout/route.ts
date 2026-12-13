import { NextResponse } from 'next/server'

import { siteOriginFor } from '@/utils/site-origin'
import { createClient } from '@/utils/supabase/server'

export async function POST(request: Request) {
  const requestUrl = new URL(request.url)
  const origin = siteOriginFor(request) ?? requestUrl.origin

  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope: 'local' })

  if (error) {
    console.error('Error signing out:', error)
    return NextResponse.redirect(
      `${origin}/login?message=` +
        encodeURIComponent('Unable to sign out right now. Please try again.'),
      303
    )
  }

  return NextResponse.redirect(`${origin}/login`, 303)
}
