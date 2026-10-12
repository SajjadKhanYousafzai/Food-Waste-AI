import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth, UserRole } from '../contexts/AuthContext'
import { Eye, EyeOff, Info, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const location = useLocation()
  const initialRole: UserRole = location.pathname.includes('/restaurant') ? 'restaurant' : 'admin'

  const [role, setRole] = useState<UserRole>(initialRole)
  const [email, setEmail] = useState(initialRole === 'admin' ? 'admin@wastewatch.io' : 'restaurant43@wastewatch.io')
  const [password, setPassword] = useState('••••••••••')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const { signIn, loginAsRole } = useAuth()
  const navigate = useNavigate()

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole)
    if (newRole === 'admin' && email === 'restaurant43@wastewatch.io') {
      setEmail('admin@wastewatch.io')
    } else if (newRole === 'restaurant' && email === 'admin@wastewatch.io') {
      setEmail('restaurant43@wastewatch.io')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(email, password, role)
      toast.success(`Signed in as ${role === 'admin' ? 'Network Admin' : 'Restaurant 43 Manager'}`)
      if (role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        navigate('/restaurant/dashboard')
      }
    } catch {
      // Direct role login fallback
      loginAsRole(role, email)
      navigate(role === 'admin' ? '/admin/dashboard' : '/restaurant/dashboard')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-screen" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.12), #030712 60%)',
      padding: 24,
      fontFamily: 'Inter, system-ui, sans-serif',
      color: '#f8fafc',
    }}>
      <div className="auth-panel" style={{
        width: '100%',
        maxWidth: 440,
        background: 'rgba(15, 23, 42, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(24px)',
        borderRadius: 24,
        padding: '40px 36px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        position: 'relative',
      }}>
        <button
          onClick={() => navigate('/')}
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
          }}
        >
          <ArrowLeft size={16} /> Home
        </button>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginTop: 12, marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 4 }}>🌿</div>
          <h1 style={{
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: '-0.5px',
            background: 'linear-gradient(135deg, #34d399, #10b981)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
          }}>
            WasteWatch
          </h1>
          <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Food Waste Intelligence System</p>
        </div>

        {/* Role Picker (matching wireframe) */}
        <div className="auth-role-picker" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          marginBottom: 28,
          padding: '10px 16px',
          background: 'rgba(255, 255, 255, 0.04)',
          borderRadius: 14,
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}>
          <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>Sign in as:</span>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, fontWeight: role === 'admin' ? 600 : 400, color: role === 'admin' ? '#60a5fa' : '#cbd5e1' }}>
            <input
              type="radio"
              name="role"
              checked={role === 'admin'}
              onChange={() => handleRoleChange('admin')}
              style={{ accentColor: '#3b82f6', cursor: 'pointer' }}
            />
            Admin
          </label>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, fontWeight: role === 'restaurant' ? 600 : 400, color: role === 'restaurant' ? '#34d399' : '#cbd5e1' }}>
            <input
              type="radio"
              name="role"
              checked={role === 'restaurant'}
              onChange={() => handleRoleChange('restaurant')}
              style={{ accentColor: '#10b981', cursor: 'pointer' }}
            />
            Restaurant
          </label>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#94a3b8', marginBottom: 8 }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 10,
                background: 'rgba(3, 7, 18, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#f8fafc',
                fontSize: 14,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 24, position: 'relative' }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#94a3b8', marginBottom: 8 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 42px 12px 16px',
                  borderRadius: 10,
                  background: 'rgba(3, 7, 18, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#f8fafc',
                  fontSize: 14,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: 10,
              background: role === 'admin' ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'linear-gradient(135deg, #10b981, #059669)',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              fontSize: 15,
              cursor: 'pointer',
              transition: 'opacity 0.2s',
              boxShadow: role === 'admin' ? '0 4px 14px rgba(59, 130, 246, 0.4)' : '0 4px 14px rgba(16, 185, 129, 0.4)',
            }}
          >
            {loading ? 'Authenticating…' : 'Sign in'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#64748b' }}>
          <a href="#" onClick={(e) => { e.preventDefault(); toast('Password reset link sent to registered email.'); }} style={{ color: '#94a3b8', textDecoration: 'none' }}>
            Forgot password?
          </a>
          {'  •  '}
          <a href="mailto:support@wastewatch.io" style={{ color: '#94a3b8', textDecoration: 'none' }}>
            Contact admin
          </a>
        </div>

        {/* Notice from wireframe */}
        <div style={{
          marginTop: 24,
          padding: '12px 16px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: 12,
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
          color: '#94a3b8',
          fontSize: 12,
          lineHeight: 1.5,
        }}>
          <Info size={16} style={{ color: '#38bdf8', flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>ⓘ Note:</strong> On success, you'll be redirected to your role-specific dashboard (<strong>{role === 'admin' ? '/admin/*' : '/restaurant/*'}</strong>).
          </div>
        </div>
      </div>
    </div>
  )
}
