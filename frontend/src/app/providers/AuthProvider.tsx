import { Box } from '@mui/material'
import { type ReactNode, useEffect, useState } from 'react'
import type { User } from '@/entities/user'
import { useAuthStore } from '@/entities/user'
import { httpClient, refreshAccessToken } from '@/shared/api/httpClient'
import { setUnauthorizedHandler } from '@/shared/api/tokenStorage'
import { useAppReadyStore } from '@/shared/lib/appReadyStore'
import { SplashScreen } from '@/shared/ui/SplashScreen'

const MIN_SPLASH_MS = 900

export function AuthProvider({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status)
  const setChecking = useAuthStore((s) => s.setChecking)
  const setGuest = useAuthStore((s) => s.setGuest)
  const setAuth = useAuthStore((s) => s.setAuth)
  const clearAuth = useAuthStore((s) => s.clearAuth)
  const setAppReady = useAppReadyStore((s) => s.setReady)
  const [minTimeElapsed, setMinTimeElapsed] = useState(false)

  useEffect(() => {
    setUnauthorizedHandler(clearAuth)
    return () => setUnauthorizedHandler(null)
  }, [clearAuth])

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_SPLASH_MS)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let cancelled = false
    setChecking()

    refreshAccessToken().then((token) => {
      if (cancelled) return
      if (!token) {
        setGuest()
        return
      }
      httpClient
        .get<{ user: User }>('/auth/me')
        .then((data) => {
          if (!cancelled) setAuth(data.user, token)
        })
        .catch(() => {
          if (!cancelled) setGuest()
        })
    })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const authChecked = status === 'authenticated' || status === 'guest'
  const splashDone = authChecked && minTimeElapsed

  useEffect(() => {
    if (splashDone) setAppReady()
  }, [splashDone, setAppReady])

  return (
    <>
      <SplashScreen in={!splashDone} />
      <Box sx={{ visibility: splashDone ? 'visible' : 'hidden' }}>{children}</Box>
    </>
  )
}
