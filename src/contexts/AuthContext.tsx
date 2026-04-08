import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

// ─── HARDCODED CREDENTIALS ───────────────────────────────────────
// Ganti email & password di sini sesuai kebutuhan
const HARDCODED_EMAIL    = 'admin@tolprint.com'
const HARDCODED_PASSWORD = 'tolprint2025'
const SESSION_KEY        = 'tolprint_session'
// ─────────────────────────────────────────────────────────────────

interface AuthContextType {
  isLoggedIn: boolean
  email: string
  loading: boolean
  signIn: (email: string, password: string) => { success: boolean; error?: string }
  signOut: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem(SESSION_KEY)
    if (saved === 'true') setIsLoggedIn(true)
    setLoading(false)
  }, [])

  const signIn = (email: string, password: string) => {
    if (
      email.trim().toLowerCase() === HARDCODED_EMAIL.toLowerCase() &&
      password === HARDCODED_PASSWORD
    ) {
      localStorage.setItem(SESSION_KEY, 'true')
      setIsLoggedIn(true)
      return { success: true }
    }
    return { success: false, error: 'Email atau password salah.' }
  }

  const signOut = () => {
    localStorage.removeItem(SESSION_KEY)
    setIsLoggedIn(false)
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, email: HARDCODED_EMAIL, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
