import { useState, useCallback, createContext, useContext } from 'react'
import { getStoredAuth, setStoredAuth, clearStoredAuth, type StoredAuth } from '@/lib/storage'

export { type StoredAuth }

export interface AuthContextValue {
  user: StoredAuth | null
  signIn: (email: string, password: string) => boolean
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  signIn: () => false,
  signOut: () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

export function useAuthProvider(): AuthContextValue {
  const [user, setUser] = useState<StoredAuth | null>(() => getStoredAuth())

  const signIn = useCallback((email: string, password: string): boolean => {
    if (!email.includes('@') || password.length < 6) return false
    const rawName = email.split('@')[0].replace(/[._+\-]/g, ' ')
    const name = rawName.replace(/\b\w/g, c => c.toUpperCase()).trim() || 'User'
    const auth: StoredAuth = { email, name }
    setStoredAuth(auth)
    setUser(auth)
    return true
  }, [])

  const signOut = useCallback(() => {
    clearStoredAuth()
    setUser(null)
  }, [])

  return { user, signIn, signOut }
}
