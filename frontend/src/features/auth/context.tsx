import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { AppUser } from "./types"

type AuthContextValue = {
  user: AppUser | null
  setUser: (user: AppUser | null) => void
  logout: () => void
}

const STORAGE_KEY = "estateops_user"
const TOKEN_KEY = "estateops_token"

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AppUser | null>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as AppUser) : null
    } catch {
      return null
    }
  })

  const setUser = useCallback((next: AppUser | null) => {
    setUserState(next)
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
      window.localStorage.removeItem(TOKEN_KEY)
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [setUser])

  // Sync across tabs
  useEffect(() => {
    function handler(event: StorageEvent) {
      if (event.key === STORAGE_KEY) {
        setUserState(event.newValue ? (JSON.parse(event.newValue) as AppUser) : null)
      }
    }
    window.addEventListener("storage", handler)
    return () => window.removeEventListener("storage", handler)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({ user, setUser, logout }), [user, setUser, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}

export function storeToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function getStoredToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY)
}
