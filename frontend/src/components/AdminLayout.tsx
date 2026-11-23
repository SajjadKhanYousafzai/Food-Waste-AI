import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { dataStore } from '../lib/dataStore'
import { Alert, Restaurant } from '../lib/supabase'
import toast from 'react-hot-toast'
import LiveClockBadge from './LiveClockBadge'
import {
  LayoutDashboard,
  Store,
  TrendingUp,
  FlaskConical,
  Users,
  Settings,
  Bell,
  Search,
  LogOut,
  ChevronDown,
  ArrowRightLeft,
  Plus,
  Check,
  AlertTriangle,
  Info,
  X,
  Menu,
  Send,
} from 'lucide-react'

export default function AdminLayout() {
  const { user, signOut, loginAsRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [profileOpen, setProfileOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])

  // Automatically close mobile menu and dropdowns on route changes
  useEffect(() => {
    setMobileMenuOpen(false)
    setAlertsOpen(false)
    setProfileOpen(false)
  }, [location.pathname])

  // Modal for admin to dispatch an alert to a restaurant
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false)
  const [targetRestId, setTargetRestId] = useState<string>('')
  const [alertType, setAlertType] = useState<'warning' | 'info' | 'alert' | 'success'>('warning')
  const [alertTitle, setAlertTitle] = useState('')
  const [alertMessage, setAlertMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadAlerts = async () => {
    const [aList, rList] = await Promise.all([
      dataStore.getAlerts(),
      dataStore.getRestaurants(),
    ])
    setAlerts(aList)
    setRestaurants(rList)
  }

  useEffect(() => {
    loadAlerts()
    const handleSync = () => loadAlerts()
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [])

  const unreadAlerts = alerts.filter(a => !a.is_read)

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    await dataStore.markAlertAsRead(id, true)
    toast.success('Alert marked as read.')
    loadAlerts()
  }

  const handleDispatchAlert = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!alertTitle.trim() || !alertMessage.trim()) {
      toast.error('Please enter both title and message.')
      return
    }

    setIsSubmitting(true)
    try {
      const selectedRest = restaurants.find(r => r.id === targetRestId)
      await dataStore.addAlert({
        restaurant_id: targetRestId || undefined,
        alert_type: alertType,
        title: alertTitle.trim(),
        message: alertMessage.trim(),
        is_read: false,
        severity: alertType === 'alert' ? 'High' : alertType === 'warning' ? 'Medium' : 'Info',
        status: 'Open',
        owner: selectedRest ? `${selectedRest.manager || 'Store Mgr'} (#${selectedRest.code})` : 'All Store Managers',
        recommended_action: 'Review operations and implement recommended prep adjustments.',
      })

      toast.success(
        targetRestId
          ? `Alert dispatched to ${selectedRest?.name || 'Store'}!`
          : 'Network-wide alert broadcasted to all restaurants!'
      )

      setAlertTitle('')
      setAlertMessage('')
      setTargetRestId('')
      setDispatchModalOpen(false)
      loadAlerts()
    } catch {
      toast.error('Failed to dispatch alert.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSwitchToRestaurant = () => {
    loginAsRole('restaurant', 'restaurant43@wastewatch.io')
    navigate('/restaurant/dashboard')
  }

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'Restaurants', icon: Store, path: '/admin/restaurants' },
    { label: 'Predictions', icon: TrendingUp, path: '/admin/predictions' },
    { label: 'Analytics', icon: FlaskConical, path: '/admin/analytics' },
    { label: 'Users', icon: Users, path: '/admin/users' },
    { label: 'Settings', icon: Settings, path: '/admin/settings' },
  ]

  return (
    <div className="portal-layout" style={{ display: 'flex', height: '100vh', maxHeight: '100vh', overflow: 'hidden', background: '#030712', color: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif', position: 'relative' }}>
      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          className="portal-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Desktop fixed + Mobile Off-Canvas Drawer) */}
      <aside
        className={`portal-sidebar ${mobileMenuOpen ? 'portal-sidebar-open' : ''}`}
        style={{
          width: 250,
          background: '#090d16',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          flexShrink: 0,
          zIndex: 1000,
        }}
      >
        {/* Brand & Mobile Close Button */}
        <div style={{ padding: '20px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 24 }}>🌿</span>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, background: 'linear-gradient(135deg, #34d399, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                WasteWatch
              </div>
              <div style={{ fontSize: 11, color: '#60a5fa', fontWeight: 600, letterSpacing: '0.5px' }}>
                [Admin Portal]
              </div>
            </div>
          </div>

          {/* Close button inside mobile drawer */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-hamburger-btn"
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: 4,
            }}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '16px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '11px 16px',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: isActive ? '#60a5fa' : '#94a3b8',
                  background: isActive ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                  border: isActive ? '1px solid rgba(59, 130, 246, 0.25)' : '1px solid transparent',
                  transition: 'all 0.15s ease',
                })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Quick Role Switch footer */}
        <div style={{ padding: 16, borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <button
            onClick={() => {
              setMobileMenuOpen(false)
              handleSwitchToRestaurant()
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 10,
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#34d399',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowRightLeft size={14} /> Switch to Restaurant 43
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="portal-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', overflow: 'hidden', minWidth: 0 }}>
        {/* Top Header */}
        <header className="portal-header" style={{
          height: 64,
          flexShrink: 0,
          background: 'rgba(9, 13, 22, 0.8)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 40,
        }}>
          {/* Left: Mobile Hamburger + Search bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, maxWidth: 360 }}>
            {/* Mobile Hamburger Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="mobile-hamburger-btn"
              aria-label="Toggle navigation drawer"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 38,
                height: 38,
                borderRadius: 8,
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#f8fafc',
                cursor: 'pointer',
                flexShrink: 0,
                touchAction: 'manipulation',
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Search bar */}
            <div style={{ position: 'relative', width: '100%', minWidth: 100 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                placeholder="Search restaurants, metrics…"
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 34px',
                  borderRadius: 10,
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#f8fafc',
                  fontSize: 12,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Right Header items */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            {/* Live Operational Clock */}
            <LiveClockBadge />

            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setAlertsOpen(!alertsOpen)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 8,
                  position: 'relative',
                }}
                title="System & Restaurant Alerts"
              >
                <Bell size={19} />
                {unreadAlerts.length > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    background: '#ef4444',
                    color: '#ffffff',
                    fontSize: 10,
                    fontWeight: 700,
                    width: 16,
                    height: 16,
                    borderRadius: 999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {unreadAlerts.length}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 44,
                  width: 'min(380px, calc(100vw - 24px))',
                  background: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: 14,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.7)',
                  padding: 16,
                  zIndex: 50,
                  maxHeight: '80vh',
                  display: 'flex',
                  flexDirection: 'column',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#f8fafc' }}>System Alerts</span>
                      <span style={{ fontSize: 11, background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '1px 6px', borderRadius: 10, fontWeight: 700 }}>
                        {unreadAlerts.length} unread
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setAlertsOpen(false)
                        setDispatchModalOpen(true)
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '4px 10px',
                        background: 'rgba(16, 185, 129, 0.15)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        borderRadius: 6,
                        color: '#34d399',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <Plus size={12} /> Dispatch Alert
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', maxHeight: 340, paddingRight: 4 }}>
                    {alerts.length === 0 ? (
                      <div style={{ padding: 16, textAlign: 'center', color: '#64748b', fontSize: 12 }}>
                        No system alerts recorded.
                      </div>
                    ) : (
                      alerts.slice(0, 10).map((a) => {
                        const targetRest = restaurants.find(r => r.id === a.restaurant_id || a.restaurant_id?.includes(String(r.code)))
                        const isWarning = a.alert_type === 'warning'
                        const isAlert = a.alert_type === 'alert'
                        const isInfo = a.alert_type === 'info'

                        return (
                          <div
                            key={a.id}
                            style={{
                              padding: '10px 12px',
                              background: a.is_read ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.05)',
                              border: a.is_read
                                ? '1px solid rgba(255, 255, 255, 0.05)'
                                : isAlert
                                ? '1px solid rgba(239, 68, 68, 0.3)'
                                : isWarning
                                ? '1px solid rgba(245, 158, 11, 0.3)'
                                : '1px solid rgba(59, 130, 246, 0.3)',
                              borderRadius: 10,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ fontSize: 13 }}>
                                  {isAlert ? '🚨' : isWarning ? '⚠️' : isInfo ? 'ℹ️' : '✅'}
                                </span>
                                <span style={{ fontSize: 12, fontWeight: 700, color: '#f8fafc' }}>
                                  {a.title}
                                </span>
                              </div>
                              <span style={{
                                fontSize: 10,
                                fontWeight: 600,
                                padding: '2px 6px',
                                borderRadius: 4,
                                background: a.restaurant_id ? 'rgba(56, 189, 248, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                                color: a.restaurant_id ? '#38bdf8' : '#94a3b8',
                              }}>
                                {targetRest ? `#${targetRest.code}` : a.restaurant_id ? 'Store Specific' : 'Network Wide'}
                              </span>
                            </div>

                            <div style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.4, marginTop: 2 }}>
                              {a.message}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                              <span style={{ fontSize: 10, color: '#64748b' }}>
                                {a.created_at ? new Date(a.created_at).toLocaleDateString() : 'Recent'}
                              </span>
                              {!a.is_read && (
                                <button
                                  onClick={(e) => handleMarkAsRead(a.id, e)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 3,
                                    padding: '2px 8px',
                                    borderRadius: 4,
                                    background: 'rgba(16, 185, 129, 0.15)',
                                    border: '1px solid rgba(16, 185, 129, 0.25)',
                                    color: '#34d399',
                                    fontSize: 10,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Check size={11} /> Mark read
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>

                  <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: 10, marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: '#64748b' }}>Connected to Supabase</span>
                    <button
                      onClick={() => {
                        setAlertsOpen(false)
                        navigate('/admin/dashboard')
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#60a5fa',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      View on Dashboard →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '6px 12px',
                  borderRadius: 10,
                  color: '#f8fafc',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                <span>👤</span>
                <span className="header-user-name">Admin Operations</span>
                <ChevronDown size={14} style={{ color: '#94a3b8' }} />
              </button>

              {profileOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 44,
                  width: 'min(210px, calc(100vw - 24px))',
                  background: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                  padding: 8,
                  zIndex: 50,
                }}>
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', fontSize: 12, color: '#94a3b8' }}>
                    {user?.email || 'admin@wastewatch.io'}
                  </div>
                  <button
                    onClick={handleSwitchToRestaurant}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 12px',
                      background: 'none',
                      border: 'none',
                      color: '#34d399',
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <ArrowRightLeft size={14} /> Restaurant 43 View
                  </button>
                  <button
                    onClick={() => { signOut(); navigate('/login'); }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 12px',
                      background: 'none',
                      border: 'none',
                      color: '#f87171',
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="portal-content" style={{ flex: 1, padding: '32px 36px', overflowY: 'auto', overflowX: 'hidden' }}>
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="portal-bottom-nav admin-bottom-nav" aria-label="Admin Quick Navigation">
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/admin/restaurants"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Store size={19} />
            <span>Stores</span>
          </NavLink>
          <NavLink
            to="/admin/predictions"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <TrendingUp size={19} />
            <span>Predict</span>
          </NavLink>
          <NavLink
            to="/admin/analytics"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <FlaskConical size={19} />
            <span>Analytics</span>
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={
              location.pathname.startsWith('/admin/users') ||
              location.pathname.startsWith('/admin/settings')
                ? 'active'
                : ''
            }
            aria-label="Open full admin menu drawer"
          >
            <Menu size={19} />
            <span>More</span>
          </button>
        </nav>
      </div>

      {/* Dispatch Alert Modal */}
      {dispatchModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 16,
              padding: 24,
              width: '100%',
              maxWidth: 520,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 22 }}>🚀</span>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Dispatch Alert to Restaurant
                </h3>
              </div>
              <button
                onClick={() => setDispatchModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleDispatchAlert} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
                  Target Restaurant / Branch
                </label>
                <select
                  value={targetRestId}
                  onChange={(e) => setTargetRestId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#f8fafc',
                    fontSize: 13,
                    outline: 'none',
                  }}
                >
                  <option value="" style={{ background: '#0f172a' }}>🌐 Network Wide (All Restaurants)</option>
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id} style={{ background: '#0f172a' }}>
                      Branch #{r.code} — {r.name} ({r.cuisine || 'Cuisine'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
                  Alert Type & Severity
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {(['warning', 'alert', 'info', 'success'] as const).map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setAlertType(type)}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: alertType === type ? '2px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: alertType === type ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: alertType === type ? '#38bdf8' : '#94a3b8',
                        fontSize: 12,
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                      }}
                    >
                      {type === 'warning' ? '⚠️ Warning' : type === 'alert' ? '🚨 Alert' : type === 'info' ? 'ℹ️ Info' : '✅ Success'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
                  Alert Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Weekend Surge Prep Target / Trim Yield Anomaly"
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#f8fafc',
                    fontSize: 13,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
                  Operational Directive & Recommended Action
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Saturday high customer volume expected (+27%). Transition curry and noodle line to split-batch prep cycles to minimize physical end-of-shift waste."
                  value={alertMessage}
                  onChange={(e) => setAlertMessage(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#f8fafc',
                    fontSize: 13,
                    outline: 'none',
                    boxSizing: 'border-box',
                    resize: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setDispatchModalOpen(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 8,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#cbd5e1',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '9px 20px',
                    borderRadius: 8,
                    background: '#10b981',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Send size={14} /> {isSubmitting ? 'Sending...' : 'Send to Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
