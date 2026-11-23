import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { dataStore } from '../lib/dataStore'
import { Alert } from '../lib/supabase'
import toast from 'react-hot-toast'
import LiveClockBadge from './LiveClockBadge'
import {
  LayoutDashboard,
  Sparkles,
  History,
  CheckCircle2,
  LineChart,
  Settings,
  Bell,
  LogOut,
  ChevronDown,
  ArrowRightLeft,
  Check,
  Menu,
  X,
} from 'lucide-react'

export default function RestaurantLayout() {
  const { user, signOut, loginAsRole, activeRestaurantId, setActiveRestaurantId } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [profileOpen, setProfileOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [activeRestInfo, setActiveRestInfo] = useState<{ name: string; code: number; cuisine: string }>({
    name: 'Restaurant 43 (Thai Spice)',
    code: 43,
    cuisine: 'Thai',
  })

  // Automatically close mobile menu and dropdowns on route changes
  useEffect(() => {
    setMobileMenuOpen(false)
    setAlertsOpen(false)
    setProfileOpen(false)
  }, [location.pathname])

  const updateRestInfoAndAlerts = () => {
    const currentId = dataStore.getActiveRestaurantId()
    dataStore.getRestaurants().then(list => {
      const found = list.find(r => r.id === currentId || String(r.code) === currentId)
      if (found) {
        setActiveRestInfo({ name: found.name, code: found.code || 43, cuisine: found.cuisine || 'Cuisine' })
      }
    })

    dataStore.getAlerts(currentId).then(list => {
      setAlerts(list)
    })
  }

  useEffect(() => {
    updateRestInfoAndAlerts()
    window.addEventListener('wastewatch_data_change', updateRestInfoAndAlerts)
    return () => window.removeEventListener('wastewatch_data_change', updateRestInfoAndAlerts)
  }, [activeRestaurantId])

  const handleAcknowledgeAlert = async (alertId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    await dataStore.markAlertAsRead(alertId, true)
    toast.success('Alert acknowledged and marked as actioned.')
    updateRestInfoAndAlerts()
  }

  const unreadAlerts = alerts.filter(a => !a.is_read)

  const handleSwitchToAdmin = () => {
    loginAsRole('admin')
    navigate('/admin/dashboard')
  }

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/restaurant/dashboard' },
    { label: 'Forecast', icon: Sparkles, path: '/restaurant/forecast' },
    { label: 'History', icon: History, path: '/restaurant/history' },
    { label: 'Outcomes', icon: CheckCircle2, path: '/restaurant/outcomes' },
    { label: 'Performance', icon: LineChart, path: '/restaurant/performance' },
    { label: 'Settings', icon: Settings, path: '/restaurant/settings' },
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
              <div style={{ fontSize: 11, color: '#34d399', fontWeight: 600, letterSpacing: '0.5px' }}>
                [Restaurant Portal]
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
                  color: isActive ? '#34d399' : '#94a3b8',
                  background: isActive ? 'rgba(16, 185, 129, 0.12)' : 'transparent',
                  border: isActive ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid transparent',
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
              handleSwitchToAdmin()
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 10,
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.25)',
              color: '#60a5fa',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowRightLeft size={14} /> Switch to Admin View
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
          {/* Left: Mobile Hamburger + Active Branch indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flexShrink: 1 }}>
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

            {/* Branch indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <span className="managing-label" style={{ fontSize: 13, color: '#94a3b8', whiteSpace: 'nowrap' }}>Managing:</span>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                padding: '5px 12px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                color: '#34d399',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: 'min(240px, 45vw)',
              }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  🏪 #{activeRestInfo.code} – {activeRestInfo.name}
                </span>
              </div>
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
                title="Kitchen & Operational Alerts"
              >
                <Bell size={19} />
                {unreadAlerts.length > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    background: '#f59e0b',
                    color: '#030712',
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
                  width: 'min(360px, calc(100vw - 24px))',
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
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#f8fafc' }}>Store Operational Alerts</span>
                      <span style={{ fontSize: 11, background: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d', padding: '1px 6px', borderRadius: 10, fontWeight: 700 }}>
                        {unreadAlerts.length} action items
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', maxHeight: 340, paddingRight: 4 }}>
                    {alerts.length === 0 ? (
                      <div style={{ padding: 16, textAlign: 'center', color: '#64748b', fontSize: 12 }}>
                        No alerts pending for this branch. Great job maintaining portion control!
                      </div>
                    ) : (
                      alerts.map((a) => {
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
                                background: a.is_read ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                color: a.is_read ? '#34d399' : '#f59e0b',
                              }}>
                                {a.is_read ? 'Acknowledged' : 'Needs Action'}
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
                                  onClick={(e) => handleAcknowledgeAlert(a.id, e)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '3px 9px',
                                    borderRadius: 5,
                                    background: '#10b981',
                                    border: 'none',
                                    color: '#ffffff',
                                    fontSize: 10,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Check size={12} /> Acknowledge Directive
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Manager Dropdown */}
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
                <span className="header-user-name">Restaurant 43 Manager</span>
                <ChevronDown size={14} style={{ color: '#94a3b8' }} />
              </button>

              {profileOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 44,
                  width: 'min(220px, calc(100vw - 24px))',
                  background: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                  padding: 8,
                  zIndex: 50,
                }}>
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', fontSize: 12, color: '#94a3b8' }}>
                    restaurant43@wastewatch.io
                  </div>
                  <button
                    onClick={handleSwitchToAdmin}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 12px',
                      background: 'none',
                      border: 'none',
                      color: '#60a5fa',
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <ArrowRightLeft size={14} /> Admin Network View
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
        <nav className="portal-bottom-nav" aria-label="Restaurant Quick Navigation">
          <NavLink
            to="/restaurant/dashboard"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/restaurant/forecast"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Sparkles size={19} />
            <span>Forecast</span>
          </NavLink>
          <NavLink
            to="/restaurant/history"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <History size={19} />
            <span>History</span>
          </NavLink>
          <NavLink
            to="/restaurant/outcomes"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <CheckCircle2 size={19} />
            <span>Outcomes</span>
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={
              location.pathname.startsWith('/restaurant/performance') ||
              location.pathname.startsWith('/restaurant/settings')
                ? 'active'
                : ''
            }
            aria-label="Open full menu drawer"
          >
            <Menu size={19} />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  )
}
