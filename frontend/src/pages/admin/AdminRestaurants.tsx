import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, MoreHorizontal, Eye, Edit3, Power, TrendingUp, X } from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { Restaurant } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function AdminRestaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [cityFilter, setCityFilter] = useState('All')
  const [cuisineFilter, setCuisineFilter] = useState('All')
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [page, setPage] = useState(1)

  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    const list = await dataStore.getRestaurants()
    setRestaurants(list)
    setLoading(false)
  }

  const handleToggleStatus = async (r: Restaurant) => {
    const newStatus = r.status === 'active' ? 'inactive' : 'active'
    await dataStore.updateRestaurant(r.id, { status: newStatus })
    toast.success(`Restaurant #${r.code || r.name} is now ${newStatus}`)
    setActiveMenuId(null)
    loadData()
  }

  // Filtered list
  const filtered = restaurants.filter(r => {
    if (statusFilter !== 'All' && r.status !== statusFilter.toLowerCase()) return false
    if (cityFilter !== 'All' && !r.city.includes(cityFilter)) return false
    if (cuisineFilter !== 'All' && r.cuisine !== cuisineFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const matchName = r.name.toLowerCase().includes(q)
      const matchCode = String(r.code || '').includes(q)
      const matchCity = r.city.toLowerCase().includes(q)
      if (!matchName && !matchCode && !matchCity) return false
    }
    return true
  })

  // Add Restaurant form state
  const [newCode, setNewCode] = useState(78)
  const [newName, setNewName] = useState('')
  const [newCity, setNewCity] = useState('590')
  const [newType, setNewType] = useState<'TYPE_A' | 'TYPE_B' | 'TYPE_C'>('TYPE_B')
  const [newCuisine, setNewCuisine] = useState('Italian')
  const [newOpArea, setNewOpArea] = useState(4.2)
  const [newManager, setNewManager] = useState('')
  const [newEmail, setNewEmail] = useState('')

  const handleCreateRestaurant = async (e: React.FormEvent) => {
    e.preventDefault()
    await dataStore.addRestaurant({
      code: Number(newCode),
      name: newName || `Restaurant ${newCode}`,
      city: `City ${newCity}`,
      city_code: Number(newCity),
      region: 'Region 56',
      region_code: 56,
      center_type: newType,
      cuisine: newCuisine,
      op_area: Number(newOpArea),
      status: 'active',
      avg_waste_kg: 34.0,
      waste_rate_pct: 6.8,
      manager: newManager || 'New Manager',
      email: newEmail || `restaurant${newCode}@wastewatch.io`,
      phone: '+1 (555) 000-0000',
    })
    toast.success(`Restaurant #${newCode} created successfully!`)
    setShowAddModal(false)
    loadData()
  }

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Restaurants
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Manage network locations, culinary profiles, and store telemetry
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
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
          <Plus size={16} /> Add restaurant
        </button>
      </div>

      {/* Filter bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 16,
        padding: '16px 20px',
        background: '#0b1120',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 14,
        marginBottom: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13 }}
          >
            <option value="All">All</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>City:</span>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13 }}
          >
            <option value="All">All</option>
            <option value="654">654</option>
            <option value="590">590</option>
            <option value="522">522</option>
            <option value="679">679</option>
            <option value="517">517</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>Cuisine:</span>
          <select
            value={cuisineFilter}
            onChange={(e) => setCuisineFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13 }}
          >
            <option value="All">All</option>
            <option value="Thai">Thai</option>
            <option value="American Diner">American Diner</option>
            <option value="Bistro & Cafe">Bistro & Cafe</option>
            <option value="Italian Trattoria">Italian Trattoria</option>
            <option value="QuickEats Express">QuickEats Express</option>
            <option value="Japanese Sushi">Japanese Sushi</option>
            <option value="Green Salad Bar">Green Salad Bar</option>
          </select>
        </div>

        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search by ID, name or city…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '7px 12px 7px 34px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#f8fafc',
              fontSize: 13,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Main Table */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>ID</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Name</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>City</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Type</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Avg waste</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Rate</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 600 }}>⋯</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const menuOpen = activeMenuId === r.id
              return (
                <tr
                  key={r.id}
                  style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '14px 20px', fontWeight: 700, color: '#60a5fa' }}>
                    <Link to={`/admin/restaurants/${r.id}`} style={{ color: '#60a5fa', textDecoration: 'none' }}>
                      #{r.code || r.name.replace(/\D/g, '') || '1'}
                    </Link>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#f8fafc' }}>
                    <Link to={`/admin/restaurants/${r.id}`} style={{ color: '#f8fafc', textDecoration: 'none' }}>
                      {r.name}
                    </Link>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 400 }}>{r.cuisine}</div>
                  </td>
                  <td style={{ padding: '14px 20px', color: '#cbd5e1' }}>
                    {r.city_code || r.city.replace(/\D/g, '') || r.city}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#cbd5e1' }}>
                    {r.center_type.replace('TYPE_', '')}
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#f8fafc' }}>
                    {r.avg_waste_kg ? `${r.avg_waste_kg} kg` : '35.0 kg'}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{
                      fontWeight: 700,
                      color: (r.waste_rate_pct || 7) > 7.5 ? '#f87171' : (r.waste_rate_pct || 7) < 3.0 ? '#34d399' : '#f59e0b',
                    }}>
                      {r.waste_rate_pct ? `${r.waste_rate_pct}%` : '7.0%'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11,
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: r.status === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: r.status === 'active' ? '#34d399' : '#f87171',
                    }}>
                      {r.status === 'active' ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right', position: 'relative' }}>
                    <button
                      onClick={() => setActiveMenuId(menuOpen ? null : r.id)}
                      style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}
                    >
                      <MoreHorizontal size={18} />
                    </button>

                    {/* Wireframe menu: [View detail] [Edit] [Disable] [View predictions] */}
                    {menuOpen && (
                      <div style={{
                        position: 'absolute',
                        right: 20,
                        top: 40,
                        width: 170,
                        background: '#0f172a',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 10,
                        boxShadow: '0 15px 30px rgba(0,0,0,0.6)',
                        zIndex: 40,
                        padding: 6,
                        textAlign: 'left',
                      }}>
                        <button
                          onClick={() => { setActiveMenuId(null); navigate(`/admin/restaurants/${r.id}`); }}
                          style={{ width: '100%', padding: '8px 10px', background: 'none', border: 'none', color: '#f8fafc', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
                        >
                          <Eye size={14} /> View detail
                        </button>
                        <button
                          onClick={() => { setActiveMenuId(null); toast('Edit restaurant modal opened.'); }}
                          style={{ width: '100%', padding: '8px 10px', background: 'none', border: 'none', color: '#f8fafc', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          onClick={() => handleToggleStatus(r)}
                          style={{ width: '100%', padding: '8px 10px', background: 'none', border: 'none', color: r.status === 'active' ? '#f87171' : '#34d399', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
                        >
                          <Power size={14} /> {r.status === 'active' ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          onClick={() => { setActiveMenuId(null); navigate('/admin/predictions'); }}
                          style={{ width: '100%', padding: '8px 10px', background: 'none', border: 'none', color: '#60a5fa', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
                        >
                          <TrendingUp size={14} /> View predictions
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Pagination footer (matching wireframe) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: 13,
          color: '#94a3b8',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>Rows per page:</span>
            <select style={{ padding: '4px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc' }}>
              <option>25</option>
              <option>50</option>
              <option>100</option>
            </select>
          </div>

          <div>Showing 1–{filtered.length} of 77</div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>◀</button>
            <span style={{ color: '#60a5fa', fontWeight: 700 }}>1</span>
            <span style={{ color: '#94a3b8' }}>2</span>
            <span style={{ color: '#94a3b8' }}>3</span>
            <span style={{ color: '#94a3b8' }}>4</span>
            <button style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>▶</button>
          </div>
        </div>
      </div>

      {/* Add Restaurant Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: 20,
        }}>
          <div style={{
            width: '100%',
            maxWidth: 520,
            background: '#0f172a',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: 20,
            padding: 32,
            boxShadow: '0 25px 50px rgba(0,0,0,0.8)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#f8fafc' }}>+ Add New Restaurant</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateRestaurant}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Store ID / Code</label>
                  <input
                    type="number"
                    value={newCode}
                    onChange={e => setNewCode(Number(e.target.value))}
                    required
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Center Type</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as any)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                  >
                    <option value="TYPE_A">TYPE_A</option>
                    <option value="TYPE_B">TYPE_B</option>
                    <option value="TYPE_C">TYPE_C</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. Restaurant 78"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>City Code</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={e => setNewCity(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Cuisine</label>
                  <input
                    type="text"
                    value={newCuisine}
                    onChange={e => setNewCuisine(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '10px 18px', borderRadius: 8, background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: '#cbd5e1', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 20px', borderRadius: 8, background: '#3b82f6', border: 'none', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
                >
                  Create Restaurant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
