import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Sidebar    from './components/Sidebar'
import AuthPage   from './pages/AuthPage'
import Dashboard  from './pages/Dashboard'
import Restaurants from './pages/Restaurants'
import Inventory  from './pages/Inventory'
import Orders     from './pages/Orders'
import Predictions from './pages/Predictions'
import Analytics  from './pages/Analytics'
import Users      from './pages/Users'
import Settings   from './pages/Settings'

import { Component, ReactNode, ErrorInfo } from 'react'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-dark)',
          color: 'var(--text-primary)',
          padding: 24,
        }}>
          <div className="glass-card" style={{ maxWidth: 500, textAlign: 'center', padding: 32 }}>
            <div style={{ fontSize: 42, marginBottom: 16 }}>⚠️</div>
            <h2 style={{ marginBottom: 12 }}>Something went wrong</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              className="btn btn-primary"
              onClick={() => { this.setState({ hasError: false }); window.location.href = '/' }}
            >
              🔄 Reload Dashboard
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function ProtectedLayout() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-page">
        <div style={{
          width: 52, height: 52,
          background: 'linear-gradient(135deg,#7c3aed,#06b6d4)',
          borderRadius: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26,
          boxShadow: '0 0 30px rgba(124,58,237,0.4)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }}>🍽️</div>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading…</p>
      </div>
    )
  }

  if (!session) return <Navigate to="/auth" replace />

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/"            element={<Dashboard />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/inventory"   element={<Inventory />} />
          <Route path="/orders"      element={<Orders />} />
          <Route path="/predictions" element={<Predictions />} />
          <Route path="/analytics"   element={<Analytics />} />
          <Route path="/users"       element={<Users />} />
          <Route path="/settings"    element={<Settings />} />
          <Route path="*"            element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function AuthGuard() {
  const { session, loading } = useAuth()
  if (loading) return null
  if (session) return <Navigate to="/" replace />
  return <AuthPage />
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/auth" element={<AuthGuard />} />
              <Route path="/*"    element={<ProtectedLayout />} />
            </Routes>
          </BrowserRouter>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'rgba(10,17,35,0.98)',
                border: '1px solid rgba(99,102,241,0.3)',
                color: '#f1f5f9',
                fontSize: '14px',
                borderRadius: '10px',
                backdropFilter: 'blur(20px)',
              },
              success: { iconTheme: { primary: '#34d399', secondary: '#040812' } },
              error:   { iconTheme: { primary: '#f87171', secondary: '#040812' } },
            }}
          />
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
