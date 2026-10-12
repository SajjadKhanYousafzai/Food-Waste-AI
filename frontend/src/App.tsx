import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'

// Public & Landing
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'

// Layouts
import AdminLayout from './components/AdminLayout'
import RestaurantLayout from './components/RestaurantLayout'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminRestaurants from './pages/admin/AdminRestaurants'
import AdminRestaurantDetail from './pages/admin/AdminRestaurantDetail'
import AdminPredictions from './pages/admin/AdminPredictions'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminUsers from './pages/admin/AdminUsers'
import AdminSettings from './pages/admin/AdminSettings'

// Restaurant Pages
import RestaurantDashboard from './pages/restaurant/RestaurantDashboard'
import RestaurantForecast from './pages/restaurant/RestaurantForecast'
import RestaurantHistory from './pages/restaurant/RestaurantHistory'
import RestaurantOutcomes from './pages/restaurant/RestaurantOutcomes'
import RestaurantPerformance from './pages/restaurant/RestaurantPerformance'
import RestaurantSettings from './pages/restaurant/RestaurantSettings'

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
          background: '#030712',
          color: '#f8fafc',
          padding: 24,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}>
          <div style={{ maxWidth: 500, textAlign: 'center', padding: 32, background: '#0b1120', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: 42, marginBottom: 16 }}>⚠️</div>
            <h2 style={{ marginBottom: 12 }}>Something went wrong</h2>
            <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 20 }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => { this.setState({ hasError: false }); window.location.href = '/' }}
              style={{ padding: '10px 20px', borderRadius: 8, background: '#3b82f6', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}
            >
              🔄 Reload Platform
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Landing & Authentication */}
              <Route path="/"                 element={<LandingPage />} />
              <Route path="/login"            element={<AuthPage />} />
              <Route path="/restaurant/login" element={<AuthPage />} />
              <Route path="/auth"             element={<Navigate to="/login" replace />} />

              {/* Admin Portal */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="restaurants" element={<AdminRestaurants />} />
                <Route path="restaurants/:id" element={<AdminRestaurantDetail />} />
                <Route path="predictions" element={<AdminPredictions />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* Restaurant Portal */}
              <Route path="/restaurant" element={<RestaurantLayout />}>
                <Route index element={<Navigate to="/restaurant/dashboard" replace />} />
                <Route path="dashboard" element={<RestaurantDashboard />} />
                <Route path="forecast" element={<RestaurantForecast />} />
                <Route path="history" element={<RestaurantHistory />} />
                <Route path="outcomes" element={<RestaurantOutcomes />} />
                <Route path="performance" element={<RestaurantPerformance />} />
                <Route path="settings" element={<RestaurantSettings />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#0f172a',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#f1f5f9',
                fontSize: '14px',
                borderRadius: '10px',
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
