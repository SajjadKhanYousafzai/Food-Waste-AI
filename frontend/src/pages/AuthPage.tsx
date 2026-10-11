import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
})
const signupSchema = loginSchema.extend({
  fullName: z.string().min(2, 'Enter your name'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type LoginForm  = z.infer<typeof loginSchema>
type SignupForm = z.infer<typeof signupSchema>

export default function AuthPage() {
  const { signIn, signUp, loginAsDemo } = useAuth()
  const [tab, setTab] = useState<'login' | 'signup'>('login')
  const [loading, setLoading] = useState(false)

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })
  const signupForm = useForm<SignupForm>({ resolver: zodResolver(signupSchema) })

  const handleLogin = async (data: LoginForm) => {
    setLoading(true)
    const { error } = await signIn(data.email, data.password)
    setLoading(false)
    if (error) toast.error(error.message)
    else toast.success('Welcome back!')
  }

  const handleSignup = async (data: SignupForm) => {
    setLoading(true)
    const { error } = await signUp(data.email, data.password, data.fullName)
    setLoading(false)
    if (error) toast.error(error.message)
    else toast.success('Account created! Check your email to verify.')
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🍽️</div>
          <h1>FoodWaste AI</h1>
          <p>Restaurant Intelligence Platform</p>
        </div>

        <div style={{
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '12px',
          padding: '12px 14px',
          marginBottom: '18px',
          textAlign: 'center',
        }}>
          <p style={{ fontSize: '13px', color: '#c4b5fd', margin: '0 0 10px 0', lineHeight: 1.4 }}>
            Want to explore the Dashboard right now?
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{
              width: '100%',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(6,182,212,0.25))',
              borderColor: 'rgba(124,58,237,0.5)',
              color: '#ffffff',
              fontWeight: 600,
            }}
            onClick={() => {
              loginAsDemo()
              toast.success('Logged in as Demo Admin!')
            }}
          >
            ⚡ Enter as Demo Admin (1-Click Access)
          </button>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>
            Sign In
          </button>
          <button className={`auth-tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => setTab('signup')}>
            Sign Up
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(handleLogin)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com" {...loginForm.register('email')} />
              {loginForm.formState.errors.email && <span className="form-error">{loginForm.formState.errors.email.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" {...loginForm.register('password')} />
              {loginForm.formState.errors.password && <span className="form-error">{loginForm.formState.errors.password.message}</span>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '8px', justifyContent: 'center' }}>
              {loading ? <span className="spinner" /> : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={signupForm.handleSubmit(handleSignup)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="John Doe" {...signupForm.register('fullName')} />
              {signupForm.formState.errors.fullName && <span className="form-error">{signupForm.formState.errors.fullName.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com" {...signupForm.register('email')} />
              {signupForm.formState.errors.email && <span className="form-error">{signupForm.formState.errors.email.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" {...signupForm.register('password')} />
              {signupForm.formState.errors.password && <span className="form-error">{signupForm.formState.errors.password.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" placeholder="••••••••" {...signupForm.register('confirmPassword')} />
              {signupForm.formState.errors.confirmPassword && <span className="form-error">{signupForm.formState.errors.confirmPassword.message}</span>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '8px', justifyContent: 'center' }}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
          Restaurant Food Waste Management System · Powered by ML
        </p>
      </div>
    </div>
  )
}
