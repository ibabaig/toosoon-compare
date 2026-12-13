// Server-side time zone for formatting timestamps. The header's "Show times
// in" picker stores the choice in this cookie (see timezone-context.tsx), so
// server-rendered pages format times in the viewer's chosen zone instead of
// the server's own clock (UTC on Vercel).
import { cookies } from 'next/headers'

export const TIMEZONE_COOKIE = 'tz'
// Columbia's zone: the sensible default before a viewer has picked one.
export const DEFAULT_TIMEZONE = 'America/New_York'

export const isValidTimeZone = (zone: string | undefined | null): zone is string => {
  if (!zone) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone })
    return true
  } catch {
    return false
  }
}

export async function getRequestTimeZone(): Promise<string> {
  const store = await cookies()
  const raw = store.get(TIMEZONE_COOKIE)?.value
  const zone = raw ? decodeURIComponent(raw) : null
  return isValidTimeZone(zone) ? zone : DEFAULT_TIMEZONE
}

// "Dec 12, 3:41 PM"
export const formatShort = (iso: string | null | undefined, timeZone: string): string =>
  iso
    ? new Date(iso).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone,
      })
    : '—'

// "12/12/2026, 3:41:07 PM EST"
export const formatFull = (iso: string | null | undefined, timeZone: string): string =>
  iso
    ? new Date(iso).toLocaleString('en-US', { timeZone, timeZoneName: 'short' })
    : '—'
