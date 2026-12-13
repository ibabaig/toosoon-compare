'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'

type TimeZoneContextValue = {
  timeZone: string
  timeZoneOptions: string[]
  setTimeZone: (nextTimeZone: string) => void
}

const TIMEZONE_STORAGE_KEY = 'timezone'
// Mirrored into a cookie so server-rendered pages (run lists, the Inspector,
// Compare) format times in the same zone — see src/utils/timezone.ts.
const TIMEZONE_COOKIE = 'tz'

const readTimeZoneCookie = (): string | null => {
  const match = document.cookie.match(/(?:^|; )tz=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

const writeTimeZoneCookie = (zone: string) => {
  document.cookie = `${TIMEZONE_COOKIE}=${encodeURIComponent(zone)}; path=/; max-age=31536000; samesite=lax`
}
const FALLBACK_TIMEZONE = 'UTC'

const TimeZoneContext = createContext<TimeZoneContextValue | undefined>(
  undefined
)

const getSystemTimeZone = () => {
  if (typeof Intl === 'undefined' || typeof Intl.DateTimeFormat !== 'function') {
    return FALLBACK_TIMEZONE
  }

  return Intl.DateTimeFormat().resolvedOptions().timeZone || FALLBACK_TIMEZONE
}

const getTimeZoneOptions = (systemTimeZone: string) => {
  if (typeof Intl === 'undefined' || typeof Intl.supportedValuesOf !== 'function') {
    return [systemTimeZone]
  }

  const options = Intl.supportedValuesOf('timeZone')
  return options.includes(systemTimeZone)
    ? options
    : [systemTimeZone, ...options]
}

const ensureTimeZoneOption = (options: string[], timeZone: string) =>
  options.includes(timeZone) ? options : [timeZone, ...options]

const fallbackValue: TimeZoneContextValue = {
  timeZone: FALLBACK_TIMEZONE,
  timeZoneOptions: [FALLBACK_TIMEZONE],
  setTimeZone: () => undefined,
}

export function TimeZoneProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [timeZone, setTimeZoneState] = useState(FALLBACK_TIMEZONE)
  const [timeZoneOptions, setTimeZoneOptions] = useState<string[]>([
    FALLBACK_TIMEZONE,
  ])

  useEffect(() => {
    const systemTimeZone = getSystemTimeZone()
    const storedTimeZone = window.localStorage.getItem(TIMEZONE_STORAGE_KEY)
    const initialTimeZone = storedTimeZone || systemTimeZone
    const options = ensureTimeZoneOption(
      getTimeZoneOptions(systemTimeZone),
      initialTimeZone
    )

    setTimeZoneOptions(options)
    setTimeZoneState(initialTimeZone)
    // First visit (or a zone chosen before the cookie existed): tell the
    // server, then re-render so server-formatted times match.
    if (readTimeZoneCookie() !== initialTimeZone) {
      writeTimeZoneCookie(initialTimeZone)
      router.refresh()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== TIMEZONE_STORAGE_KEY) {
        return
      }

      const nextTimeZone = event.newValue || getSystemTimeZone()
      setTimeZoneState(nextTimeZone)
      setTimeZoneOptions((prev) => ensureTimeZoneOption(prev, nextTimeZone))
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const setTimeZone = (nextTimeZone: string) => {
    setTimeZoneState(nextTimeZone)
    setTimeZoneOptions((prev) => ensureTimeZoneOption(prev, nextTimeZone))
    window.localStorage.setItem(TIMEZONE_STORAGE_KEY, nextTimeZone)
    writeTimeZoneCookie(nextTimeZone)
    router.refresh()
  }

  const value = useMemo(
    () => ({
      timeZone,
      timeZoneOptions,
      setTimeZone,
    }),
    [timeZone, timeZoneOptions]
  )

  return <TimeZoneContext.Provider value={value}>{children}</TimeZoneContext.Provider>
}

export const useTimeZone = () => useContext(TimeZoneContext) ?? fallbackValue
