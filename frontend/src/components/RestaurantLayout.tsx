import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { dataStore } from '../lib/dataStore'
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
} from 'lucide-react'

export default function RestaurantLayout() {
  const { user, signOut, loginAsRole, activeRestaurantId, setActiveRestaurantId } = useAuth()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [activeRestInfo, setActiveRestInfo] = useState<{ name: string; code: number; cuisine: string }>({
    name: 'Restaurant 43 (Thai Spice)',
    code: 43,
    cuisine: 'Thai',
  })

  const updateRestInfo = () => {
    const currentId = dataStore.getActiveRestaurantId()
    dataStore.getRestaurants().then(list => {
      const found = list.find(r => r.id === currentId || String(r.code) === currentId)
      if (found) {
        setActiveRestInfo({ name: found.name, code: found.code || 43, cuisine: found.cuisine || 'Cuisine' })
      }
    })
  }

  useEffect(() => {
    updateRestInfo()
    window.addEventListener('wastewatch_data_change', updateRestInfo)
    return () => window.removeEventListener('wastewatch_data_change', updateRestInfo)
  }, [])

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
    <div className="portal-layout" style={{ display: 'flex', height: '100vh', maxHeight: '100vh', overflow: 'hidden', background: '#030712', color: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Sidebar */}
      <aside className="portal-sidebar" style={{
        width: 250,
        background: '#090d16',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        flexShrink: 0,
        zIndex: 30,
      }}>
        {/* Brand */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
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
        </div>

        {/* Navigation */}
        <nav style={{ padding: '16px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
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
            onClick={handleSwitchToAdmin}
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
          padding: '0 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 40,
        }}>
          {/* Active Branch indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: '#94a3b8' }}>Managing:</span>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              padding: '6px 14px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              color: '#34d399',
            }}>
              <span>🏪 #{activeRestInfo.code} – {activeRestInfo.name} ({activeRestInfo.cuisine})</span>
            </div>
          </div>

          {/* Right Header items */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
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
              >
                <Bell size={19} />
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
                  2
                </span>
              </button>

              {alertsOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 44,
                  width: 320,
                  background: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                  padding: 16,
                  zIndex: 50,
                }}>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: '#f8fafc' }}>Store Operational Alerts</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
                    <div style={{ padding: 8, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, color: '#fcd34d' }}>
                      ⚠ Saturday: expect 27% more waste
                    </div>
                    <div style={{ padding: 8, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, color: '#93c5fd' }}>
                      ⓘ Record yesterday's outcome (2020-06-14)
                    </div>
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
                  gap: 10,
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '7px 14px',
                  borderRadius: 10,
                  color: '#f8fafc',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <span>👤</span>
                <span>Restaurant 43 Manager</span>
                <ChevronDown size={14} style={{ color: '#94a3b8' }} />
              </button>

              {profileOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 44,
                  width: 210,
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
      </div>
    </div>
  )
}
