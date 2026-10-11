import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, UtensilsCrossed, Package, Brain, ShoppingCart,
  Users, LogOut, Settings, TrendingUp,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard',   to: '/' },
  { icon: UtensilsCrossed,label: 'Restaurants',  to: '/restaurants' },
  { icon: Package,         label: 'Inventory',   to: '/inventory' },
  { icon: ShoppingCart,    label: 'Orders',      to: '/orders' },
  { icon: Brain,           label: 'Predictions', to: '/predictions' },
  { icon: TrendingUp,      label: 'Analytics',   to: '/analytics' },
  { icon: Users,           label: 'Users',       to: '/users' },
]

export default function Sidebar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out')
    navigate('/auth')
  }

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() ?? 'U'

  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🍽️</div>
        <div className="sidebar-logo-text">
          <h2>FoodWaste AI</h2>
          <p>Intelligence Platform</p>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section-title">Main</div>
        {navItems.slice(0, 5).map(({ icon: Icon, label, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon /> {label}
          </NavLink>
        ))}

        <div className="nav-section-title" style={{ marginTop: '8px' }}>Management</div>
        {navItems.slice(5).map(({ icon: Icon, label, to }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon /> {label}
          </NavLink>
        ))}

        <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Settings /> Settings
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="avatar">{initials}</div>
          <div className="user-info" style={{ flex: 1, minWidth: 0 }}>
            <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.user_metadata?.full_name || 'User'}
            </p>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
              {user?.email}
            </span>
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={handleSignOut} title="Sign Out">
            <LogOut style={{ width: 15, height: 15 }} />
          </button>
        </div>
      </div>
    </nav>
  )
}
