import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi, customerApi } from '@/services/api'
import { storage } from '@/services/storage'
import type { AccountRole, ApiUser, AuthSession, RegisterPayload } from '@/types/api'

interface AuthContextValue {
  session: AuthSession | null
  token: string | null
  user: ApiUser | null
  displayName: string
  role: AccountRole | null
  isAuthenticated: boolean
  isHydrating: boolean
  login: (identifier: string, password: string) => Promise<AuthSession>
  register: (payload: RegisterPayload) => Promise<AuthSession>
  logout: () => Promise<void>
  setDisplayName: (name: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function deriveName(email: string, explicitName?: string): string {
  if (explicitName && explicitName.trim().length > 0) return explicitName.trim()
  const localPart = email.split('@')[0] ?? 'User'
  return localPart.replace(/[._-]+/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const isDemoPreview =
    import.meta.env.DEV && window.location.pathname === '/preview/dashboard'
  const [session, setSession] = useState<AuthSession | null>(() =>
    isDemoPreview
      ? (() => {
          const role = new URLSearchParams(window.location.search).get('role') === 'fundi' ? 'fundi' : 'customer'
          const email = role === 'fundi' ? 'preview.fundi@patafundi.local' : 'preview.customer@patafundi.local'
          return {
            accessToken: 'demo-preview-token',
            refreshToken: null,
            user: {
              id: 0,
              phone: '+255 700 000 000',
              email,
              role,
              is_active: true,
              is_verified: true,
              created_at: '2025-01-01T00:00:00Z',
              updated_at: '2025-01-01T00:00:00Z',
            },
            displayName: role === 'fundi' ? 'Demo Fundi' : 'Demo Customer',
          }
        })()
      : storage.get<AuthSession | null>('session', null),
  )
  const [isHydrating, setIsHydrating] = useState<boolean>(() => !isDemoPreview && session !== null)

  const hydrateProfile = useCallback(async (current: AuthSession) => {
    try {
      const profile = await customerApi.me(current.accessToken)
      const next: AuthSession = {
        ...current,
        displayName: profile.full_name || deriveName(current.user.email),
      }
      if (next.displayName !== current.displayName) {
        setSession(next)
        storage.set('session', next)
      }
    } catch {
      const fallbackName = deriveName(current.user.email, current.displayName)
      if (fallbackName !== current.displayName) {
        const next: AuthSession = { ...current, displayName: fallbackName }
        setSession(next)
        storage.set('session', next)
      }
    } finally {
      setIsHydrating(false)
    }
  }, [])

  useEffect(() => {
    if (session && !isDemoPreview) {
      void hydrateProfile(session)
    } else {
      setIsHydrating(false)
    }
  }, [session?.accessToken, hydrateProfile, isDemoPreview])

  const login = useCallback(async (identifier: string, password: string): Promise<AuthSession> => {
    const tokens = await authApi.login({ username: identifier.trim(), password })
    const user = await authApi.me(tokens.access_token)
    const next: AuthSession = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      user,
      displayName: deriveName(user.email),
    }
    setSession(next)
    storage.set('session', next)
    return next
  }, [])

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthSession> => {
    await authApi.register(payload)
    if (payload.full_name && payload.role === 'customer') {
      try {
        const tokens = await authApi.login({ username: payload.email, password: payload.password })
        await customerApi.create(tokens.access_token, { full_name: payload.full_name.trim() })
      } catch {}
    }
    return login(payload.email, payload.password)
  }, [login])

  const logout = useCallback(async (): Promise<void> => {
    const current = session
    setSession(null)
    storage.remove('session')
    if (current?.refreshToken) {
      try {
        await authApi.logout(current.refreshToken, current.accessToken)
      } catch {}
    }
  }, [session])

  const setDisplayName = useCallback((name: string) => {
    setSession((current) => {
      if (!current) return current
      const next: AuthSession = { ...current, displayName: deriveName(current.user.email, name) }
      storage.set('session', next)
      return next
    })
  }, [])

  const role: AccountRole | null = session?.user.role ?? null

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      token: session?.accessToken ?? null,
      user: session?.user ?? null,
      displayName: session?.displayName ?? '',
      role,
      isAuthenticated: session !== null,
      isHydrating,
      login,
      register,
      logout,
      setDisplayName,
    }),
    [session, role, isHydrating, login, register, logout, setDisplayName],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
