import type { ReactNode } from 'react'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import * as authApi from '../api/auth.api'
import type { LoginPayload, PublicUser, RegisterPayload } from './auth.types'

type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated'

type AuthContextValue = {
  login: (payload: LoginPayload) => Promise<PublicUser>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  register: (payload: RegisterPayload) => Promise<PublicUser>
  status: AuthStatus
  user: PublicUser | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('checking')

  useEffect(() => {
    let ignore = false

    authApi
      .getCurrentSession()
      .then((currentUser) => {
        if (ignore) {
          return
        }

        setUser(currentUser)
        setStatus(currentUser ? 'authenticated' : 'unauthenticated')
      })
      .catch(() => {
        if (ignore) {
          return
        }

        setUser(null)
        setStatus('unauthenticated')
      })

    return () => {
      ignore = true
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const currentUser = await authApi.login(payload)
    setUser(currentUser)
    setStatus('authenticated')
    return currentUser
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const currentUser = await authApi.register(payload)
    setUser(currentUser)
    setStatus('authenticated')
    return currentUser
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const refreshUser = useCallback(async () => {
    const currentUser = await authApi.getCurrentSession()
    setUser(currentUser)
    setStatus(currentUser ? 'authenticated' : 'unauthenticated')
  }, [])

  const value = useMemo(
    () => ({
      login,
      logout,
      refreshUser,
      register,
      status,
      user,
    }),
    [login, logout, refreshUser, register, status, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
