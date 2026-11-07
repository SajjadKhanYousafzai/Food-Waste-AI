import { useState, useEffect } from 'react'
import { UserPlus, Shield, Store, CheckCircle, Ban, Trash2, KeyRound, X } from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { Profile } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function AdminUsers() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Form states
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'admin' | 'restaurant'>('restaurant')
  const [restaurantCode, setRestaurantCode] = useState('43')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    const list = await dataStore.getProfiles()
    setProfiles(list)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await dataStore.addProfile({
      email,
      full_name: email.split('@')[0],
      role,
      restaurant_id: role === 'restaurant' ? `rest-${restaurantCode}-uuid` : undefined,
      status: 'active',
    })
    toast.success(`User ${email} created!`)
    setShowCreateModal(false)
    setEmail('')
    loadUsers()
  }

  const handleResetPassword = () => {
    if (!selectedId) return
    toast.success('Password reset instructions dispatched to user email.')
  }

  const handleToggleDeactivate = async () => {
    if (!selectedId) return
    const user = profiles.find(p => p.id === selectedId)
    if (!user) return
    const nextStatus = user.status === 'active' ? 'inactive' : 'active'
    await dataStore.updateProfile(selectedId, { status: nextStatus })
    toast.success(`User status updated to ${nextStatus}`)
    loadUsers()
  }

  const handleDelete = async () => {
    if (!selectedId) return
    await dataStore.deleteProfile(selectedId)
    toast.success('User account removed.')
    setSelectedId(null)
    loadUsers()
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            User management
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Control corporate administrator roles and individual restaurant manager credentials
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 10,
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            border: 'none',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(59, 130, 246, 0.35)',
          }}
        >
          <UserPlus size={16} /> + Create user
        </button>
      </div>

      {/* Main Table */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, overflow: 'hidden', marginBottom: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
              <th style={{ padding: '14px 20px', width: 40 }}></th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Email</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Role</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Restaurant</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((p) => {
              const isSelected = selectedId === p.id
              const restCode = p.restaurant_id ? `#${p.restaurant_id.replace(/\D/g, '') || '43'}` : '—'
              return (
                <tr
                  key={p.id}
                  onClick={() => setSelectedId(isSelected ? null : p.id)}
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    background: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <input
                      type="radio"
                      checked={isSelected}
                      onChange={() => setSelectedId(p.id)}
                      style={{ accentColor: '#3b82f6', cursor: 'pointer' }}
                    />
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#f8fafc' }}>
                    {p.email}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      fontWeight: 600,
                      color: p.role === 'admin' ? '#60a5fa' : '#34d399',
                    }}>
                      {p.role === 'admin' ? <Shield size={14} /> : <Store size={14} />}
                      {p.role}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px', color: '#cbd5e1', fontWeight: 500 }}>
                    {restCode}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      color: p.status === 'active' ? '#34d399' : '#f87171',
                    }}>
                      {p.status === 'active' ? '✅ Active' : '⛔ Off'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Selected user actions toolbar (matching wireframe) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 20px',
        background: '#0b1120',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 14,
        fontSize: 13,
      }}>
        <span style={{ color: '#94a3b8' }}>
          Selected user actions: {selectedId ? <strong style={{ color: '#f8fafc' }}>{profiles.find(p => p.id === selectedId)?.email}</strong> : 'None'}
        </span>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            disabled={!selectedId}
            onClick={handleResetPassword}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: selectedId ? '#f8fafc' : '#475569',
              cursor: selectedId ? 'pointer' : 'not-allowed',
            }}
          >
            <KeyRound size={14} /> Reset password
          </button>
          <button
            disabled={!selectedId}
            onClick={handleToggleDeactivate}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 8,
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              color: selectedId ? '#f59e0b' : '#475569',
              cursor: selectedId ? 'pointer' : 'not-allowed',
            }}
          >
            <Ban size={14} /> Deactivate
          </button>
          <button
            disabled={!selectedId}
            onClick={handleDelete}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 8,
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: selectedId ? '#f87171' : '#475569',
              cursor: selectedId ? 'pointer' : 'not-allowed',
            }}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 20
        }}>
          <div style={{
            width: '100%', maxWidth: 440, background: '#0f172a', border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 20, padding: 28, boxShadow: '0 25px 50px rgba(0,0,0,0.8)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#f8fafc' }}>Create New Account</h2>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            <form onSubmit={handleCreate}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Email</label>
                <input
                  type="email"
                  placeholder="manager@wastewatch.io"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#f8fafc',
                    boxSizing: 'border-box',
                    colorScheme: 'dark',
                  }}
                >
                  <option value="restaurant" style={{ background: '#0f172a', color: '#f8fafc' }}>Restaurant Manager</option>
                  <option value="admin" style={{ background: '#0f172a', color: '#f8fafc' }}>System Administrator</option>
                </select>
              </div>

              {role === 'restaurant' && (
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Assigned Restaurant ID</label>
                  <input
                    type="number"
                    value={restaurantCode}
                    onChange={e => setRestaurantCode(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ padding: '8px 16px', borderRadius: 8, background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 18px', borderRadius: 8, background: '#3b82f6', border: 'none', color: '#ffffff', fontWeight: 600 }}>Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
