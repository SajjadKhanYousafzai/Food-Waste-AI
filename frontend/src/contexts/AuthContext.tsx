import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthContextType {
  session: Session | null
  user: User | null
  loading: boolean
  loginAsDemo: () => void
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
}

const DEMO_USER = {
  id: 'demo-admin-id',
  email: 'admin@foodwaste-ai.com',
  user_metadata: { full_name: 'Demo Admin' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: new Date().toISOString(),
} as unknown as User

const DEMO_SESSION = {
  access_token: 'demo-access-token',
  refresh_token: 'demo-refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
  user: DEMO_USER,
} as unknown as Session

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const isDemoSaved = typeof window !== 'undefined' && localStorage.getItem('foodwaste_demo') === 'true'
  const [session, setSession] = useState<Session | null>(isDemoSaved ? DEMO_SESSION : null)
  const [user, setUser] = useState<User | null>(isDemoSaved ? DEMO_USER : null)
  const [loading, setLoading] = useState(!isDemoSaved)

  useEffect(() => {
    if (isDemoSaved) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (localStorage.getItem('foodwaste_demo') === 'true') return
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [isDemoSaved])

  const loginAsDemo = () => {
    localStorage.setItem('foodwaste_demo', 'true')
    setSession(DEMO_SESSION)
    setUser(DEMO_USER)
    setLoading(false)
  }

  const signIn = async (email: string, password: string) => {
    localStorage.removeItem('foodwaste_demo')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    localStorage.removeItem('foodwaste_demo')
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    return { error }
  }

  const signOut = async () => {
    localStorage.removeItem('foodwaste_demo')
    setSession(null)
    setUser(null)
    try {
      await supabase.auth.signOut()
    } catch {}
  }

  return (
    <AuthContext.Provider value={{ session, user, loading, loginAsDemo, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
