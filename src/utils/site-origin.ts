// Which origin a sign-in should start from and return to.
//
// Sign-in uses PKCE: /auth/login stores a code-verifier cookie on the origin
// the user is on, and /auth/callback must run on that same origin to read it.
// One build serves several addresses (toosoon-compare.vercel.app and its
// toosoon-compare-v3.vercel.app alias), so a fixed NEXT_PUBLIC_SITE_URL sent
// alias users back to the other address → "Failed to exchange code". Use the
// address the request came in on when it is one of ours; otherwise fall back
// to the configured site URL. Each allowed origin must also be listed in
// Supabase Auth → URL Configuration → Redirect URLs.

const ALLOWED_HOST = /^(toosoon-compare(-v\d+)?\.vercel\.app|localhost(:\d+)?|127\.0\.0\.1(:\d+)?)$/

const configuredOrigin = (): string | null => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return null
  try {
    return new URL(raw).origin
  } catch {
    return null
  }
}

export function siteOriginFor(request: Request): string | null {
  const headers = request.headers
  const host = (headers.get('x-forwarded-host') ?? headers.get('host') ?? '').split(',')[0].trim()
  if (host && ALLOWED_HOST.test(host)) {
    const local = host.startsWith('localhost') || host.startsWith('127.0.0.1')
    const proto = (headers.get('x-forwarded-proto') ?? (local ? 'http' : 'https')).split(',')[0].trim()
    return `${proto}://${host}`
  }
  return configuredOrigin()
}
