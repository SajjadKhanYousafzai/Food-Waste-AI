import { useState } from 'react'
import { Save, Store, User, Bell } from 'lucide-react'
import toast from 'react-hot-toast'

export default function RestaurantSettings() {
  const [managerName, setManagerName] = useState('Alex Rivera')
  const [phone, setPhone] = useState('+1 (555) 043-4343')
  const [email, setEmail] = useState('restaurant43@wastewatch.io')
  const [cuisine, setCuisine] = useState('Thai Spice')
  const [opArea, setOpArea] = useState('2.7')
  const [weekendBuffer, setWeekendBuffer] = useState('15')

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Restaurant 43 operational preferences saved!')
  }

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
          Restaurant 43 Settings
        </h1>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
          Branch profile, culinary area constraints, and kitchen manager contact
        </p>
      </div>

      <form onSubmit={handleSave}>
        {/* Branch Profile */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Store size={18} style={{ color: '#34d399' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Branch Profile & Area
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Store ID</label>
              <input type="text" value="43" disabled style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#64748b', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Cuisine Profile</label>
              <input type="text" value={cuisine} onChange={e => setCuisine(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Operating Kitchen Area (m²)</label>
              <input type="text" value={opArea} onChange={e => setOpArea(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Weekend Prep Buffer (%)</label>
              <input type="text" value={weekendBuffer} onChange={e => setWeekendBuffer(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }} />
            </div>
          </div>
        </div>

        {/* Manager Details */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <User size={18} style={{ color: '#60a5fa' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Lead Kitchen Manager
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Manager Name</label>
              <input type="text" value={managerName} onChange={e => setManagerName(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }} />
            </div>
          </div>
        </div>

        <button
          type="submit"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 24px',
            borderRadius: 10,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            border: 'none',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          <Save size={16} /> Save Changes
        </button>
      </form>
    </div>
  )
}
