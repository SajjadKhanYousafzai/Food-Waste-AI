import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export type UserRole = 'admin' | 'restaurant'

interface AuthContextType {
  session: Session | null
  user: User | null
  role: UserRole
  activeRestaurantId: string
  setActiveRestaurantId: (id: string) => void
  loading: boolean
  loginAsRole: (role: UserRole, customEmail?: string) => void
  signIn: (email: string, password: string, role?: UserRole) => Promise<{ error: Error | null }>
  signUp: (email: string, password: string, fullName: string, role?: UserRole) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const savedRole = (localStorage.getItem('ww_role') as UserRole) || 'admin'
  const savedRestId = localStorage.getItem('ww_restaurant_id') || 'rest-43-uuid'
  const isDemoSaved = localStorage.getItem('ww_logged_in') === 'true'

  const [session, setSession] = useState<Session | null>(
    isDemoSaved ? ({ access_token: 'demo', user: { email: savedRole === 'admin' ? 'admin@wastewatch.io' : 'restaurant43@wastewatch.io' } } as unknown as Session) : null
  )
  const [user, setUser] = useState<User | null>(
    isDemoSaved ? ({ email: savedRole === 'admin' ? 'admin@wastewatch.io' : 'restaurant43@wastewatch.io', user_metadata: { role: savedRole } } as unknown as User) : null
  )
  const [role, setRoleState] = useState<UserRole>(savedRole)
  const [activeRestaurantId, setActiveRestaurantIdState] = useState<string>(savedRestId)
  const [loading, setLoading] = useState(false)

  const setActiveRestaurantId = (id: string) => {
    setActiveRestaurantIdState(id)
    localStorage.setItem('ww_restaurant_id', id)
  }

  const loginAsRole = (selectedRole: UserRole, customEmail?: string) => {
    const email = customEmail || (selectedRole === 'admin' ? 'admin@wastewatch.io' : 'restaurant43@wastewatch.io')
    const fakeUser = {
      id: selectedRole === 'admin' ? 'admin-id' : 'rest-43-id',
      email,
      user_metadata: { role: selectedRole, full_name: selectedRole === 'admin' ? 'Admin' : 'Restaurant 43 Manager' },
    } as unknown as User

    const fakeSession = {
      access_token: 'mock-token',
      user: fakeUser,
    } as unknown as Session

    localStorage.setItem('ww_logged_in', 'true')
    localStorage.setItem('ww_role', selectedRole)
    if (selectedRole === 'restaurant' && !localStorage.getItem('ww_restaurant_id')) {
      localStorage.setItem('ww_restaurant_id', 'rest-43-uuid')
    }

    setRoleState(selectedRole)
    setUser(fakeUser)
    setSession(fakeSession)
  }

  const signIn = async (email: string, password: string, selectedRole: UserRole = 'admin') => {
    // If demo password or offline
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (!error && data.session) {
        setSession(data.session)
        setUser(data.user)
        setRoleState(selectedRole)
        localStorage.setItem('ww_logged_in', 'true')
        localStorage.setItem('ww_role', selectedRole)
        return { error: null }
      }
    } catch {}

    // Fallback to local demo login
    loginAsRole(selectedRole, email)
    return { error: null }
  }

  const signUp = async (email: string, password: string, fullName: string, selectedRole: UserRole = 'restaurant') => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, role: selectedRole } },
      })
      if (!error && data.session) {
        setSession(data.session)
        setUser(data.user)
        setRoleState(selectedRole)
        localStorage.setItem('ww_logged_in', 'true')
        localStorage.setItem('ww_role', selectedRole)
        return { error: null }
      }
    } catch {}

    loginAsRole(selectedRole, email)
    return { error: null }
  }

  const signOut = async () => {
    localStorage.removeItem('ww_logged_in')
    setSession(null)
    setUser(null)
    try {
      await supabase.auth.signOut()
    } catch {}
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        role,
        activeRestaurantId,
        setActiveRestaurantId,
        loading,
        loginAsRole,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
