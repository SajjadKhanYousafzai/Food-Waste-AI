import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search, MoreHorizontal, Eye, Edit3, Power, TrendingUp, X, Filter } from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { Restaurant } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function AdminRestaurants() {
  const [searchParams] = useSearchParams()
  const initialCuisineParam = searchParams.get('cuisine') || 'All'

  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [cityFilter, setCityFilter] = useState('All')
  const [cuisineFilter, setCuisineFilter] = useState(initialCuisineParam)
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // Functional Pagination
  const [rowsPerPage, setRowsPerPage] = useState<number>(10)
  const [currentPage, setCurrentPage] = useState<number>(1)

  const navigate = useNavigate()

  const loadData = async () => {
    setLoading(true)
    const list = await dataStore.getRestaurants()
    setRestaurants(list)
    setLoading(false)
  }

  useEffect(() => {
    loadData()
    const handleSync = () => loadData()
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [])

  // Sync if URL query param changes
  useEffect(() => {
    const qCuisine = searchParams.get('cuisine')
    if (qCuisine) {
      setCuisineFilter(qCuisine)
    }
  }, [searchParams])

  // Reset to first page when any search or filter criteria changes
  useEffect(() => {
    setCurrentPage(1)
  }, [search, statusFilter, cityFilter, cuisineFilter, rowsPerPage])

  // Extract unique cities & cuisines from data dynamically
  const uniqueCities = useMemo(() => {
    const set = new Set<string>()
    restaurants.forEach(r => {
      if (r.city) set.add(r.city)
      else if (r.city_code) set.add(`City ${r.city_code}`)
    })
    return Array.from(set).sort()
  }, [restaurants])

  const uniqueCuisines = useMemo(() => {
    const set = new Set<string>()
    restaurants.forEach(r => {
      if (r.cuisine) set.add(r.cuisine)
    })
    return Array.from(set).sort()
  }, [restaurants])

  const handleToggleStatus = async (r: Restaurant) => {
    const newStatus = r.status === 'active' ? 'inactive' : 'active'
    await dataStore.updateRestaurant(r.id, { status: newStatus })
    toast.success(`Restaurant #${r.code || r.name} is now ${newStatus}`)
    setActiveMenuId(null)
    loadData()
  }

  // Filtered list
  const filtered = useMemo(() => {
    return restaurants.filter(r => {
      if (statusFilter !== 'All' && r.status !== statusFilter.toLowerCase()) return false
      if (cityFilter !== 'All') {
        const c = r.city || `City ${r.city_code}`
        if (!c.includes(cityFilter)) return false
      }
      if (cuisineFilter !== 'All') {
        if (!r.cuisine || !r.cuisine.toLowerCase().includes(cuisineFilter.toLowerCase())) return false
      }
      if (search.trim()) {
        const q = search.toLowerCase()
        const matchName = r.name.toLowerCase().includes(q)
        const matchCode = String(r.code || '').includes(q)
        const matchCity = (r.city || '').toLowerCase().includes(q)
        const matchCuisine = (r.cuisine || '').toLowerCase().includes(q)
        if (!matchName && !matchCode && !matchCity && !matchCuisine) return false
      }
      return true
    })
  }, [restaurants, statusFilter, cityFilter, cuisineFilter, search])

  // Paged slice
  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const pagedRestaurants = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage
    return filtered.slice(start, start + rowsPerPage)
  }, [filtered, safeCurrentPage, rowsPerPage])

  const startRecord = filtered.length === 0 ? 0 : (safeCurrentPage - 1) * rowsPerPage + 1
  const endRecord = Math.min(safeCurrentPage * rowsPerPage, filtered.length)

  // Add Restaurant form state
  const [newCode, setNewCode] = useState(78)
  const [newName, setNewName] = useState('')
  const [newCity, setNewCity] = useState('590')
  const [newType, setNewType] = useState<'TYPE_A' | 'TYPE_B' | 'TYPE_C'>('TYPE_B')
  const [newCuisine, setNewCuisine] = useState('Italian Trattoria')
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
    <div style={{ maxWidth: 1400, margin: '0 auto', paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Restaurants
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Manage network locations, culinary profiles, and store telemetry ({restaurants.length} total active units)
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

      {/* Filter bar with Explicit High-Contrast Dark Styling */}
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
        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              background: '#0f172a',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#f8fafc',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
              colorScheme: 'dark',
            }}
          >
            <option value="All" style={{ background: '#0f172a', color: '#f8fafc' }}>All</option>
            <option value="Active" style={{ background: '#0f172a', color: '#f8fafc' }}>Active</option>
            <option value="Inactive" style={{ background: '#0f172a', color: '#f8fafc' }}>Inactive</option>
          </select>
        </div>

        {/* City Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>City:</span>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              background: '#0f172a',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#f8fafc',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
              colorScheme: 'dark',
            }}
          >
            <option value="All" style={{ background: '#0f172a', color: '#f8fafc' }}>All Cities</option>
            {uniqueCities.map(city => (
              <option key={city} value={city} style={{ background: '#0f172a', color: '#f8fafc' }}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Cuisine Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>Cuisine:</span>
          <select
            value={cuisineFilter}
            onChange={(e) => setCuisineFilter(e.target.value)}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              background: '#0f172a',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#f8fafc',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
              colorScheme: 'dark',
            }}
          >
            <option value="All" style={{ background: '#0f172a', color: '#f8fafc' }}>All Cuisines</option>
            {uniqueCuisines.map(c => (
              <option key={c} value={c} style={{ background: '#0f172a', color: '#f8fafc' }}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Search input */}
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search by ID, name, city or cuisine…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 34px',
              borderRadius: 8,
              background: '#0f172a',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#f8fafc',
              fontSize: 13,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Clear Filters button */}
        {(statusFilter !== 'All' || cityFilter !== 'All' || cuisineFilter !== 'All' || search.trim() !== '') && (
          <button
            onClick={() => {
              setStatusFilter('All')
              setCityFilter('All')
              setCuisineFilter('All')
              setSearch('')
            }}
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              padding: '6px 12px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Main Table */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>ID</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Name & Cuisine</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>City</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Center Type</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Avg Waste</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Waste Rate</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Monthly Profit</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 600 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
                  Loading restaurant data...
                </td>
              </tr>
            ) : pagedRestaurants.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
                  No restaurants matching your filter criteria.
                </td>
              </tr>
            ) : (
              pagedRestaurants.map((r) => {
                const menuOpen = activeMenuId === r.id
                return (
                  <tr
                    key={r.id}
                    style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.15s' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                  >
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#60a5fa' }}>
                      #{r.code || 43}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <Link
                        to={`/admin/restaurants/${r.id}`}
                        style={{ color: '#f8fafc', fontWeight: 600, textDecoration: 'none' }}
                      >
                        {r.name}
                      </Link>
                      <div style={{ fontSize: 11, color: '#38bdf8', marginTop: 2 }}>{r.cuisine || 'Cuisine'}</div>
                    </td>
                    <td style={{ padding: '14px 20px', color: '#cbd5e1' }}>
                      {r.city || `City ${r.city_code}`}
                    </td>
                    <td style={{ padding: '14px 20px', color: '#94a3b8' }}>
                      <span style={{ fontSize: 11, background: 'rgba(255, 255, 255, 0.05)', padding: '2px 8px', borderRadius: 6 }}>
                        {r.center_type}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', color: '#f8fafc', fontWeight: 600 }}>
                      {r.avg_waste_kg ? `${r.avg_waste_kg} kg/day` : '—'}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        color: (r.waste_rate_pct || 0) > 7.0 ? '#f87171' : (r.waste_rate_pct || 0) > 4.5 ? '#f59e0b' : '#34d399',
                        fontWeight: 700,
                      }}>
                        {r.waste_rate_pct !== undefined ? `${r.waste_rate_pct}%` : '—'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', color: '#34d399', fontWeight: 600 }}>
                      ${(r.gross_profit || 86610).toLocaleString()}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: 6,
                        background: r.status === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: r.status === 'active' ? '#34d399' : '#f87171',
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: r.status === 'active' ? '#10b981' : '#ef4444' }} />
                        {r.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right', position: 'relative' }}>
                      <button
                        onClick={() => setActiveMenuId(menuOpen ? null : r.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#94a3b8',
                          cursor: 'pointer',
                          padding: 4,
                          borderRadius: 6,
                        }}
                      >
                        <MoreHorizontal size={18} />
                      </button>

                      {menuOpen && (
                        <div style={{
                          position: 'absolute',
                          right: 20,
                          top: 40,
                          width: 170,
                          background: '#0f172a',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          borderRadius: 10,
                          boxShadow: '0 15px 30px rgba(0,0,0,0.7)',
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
                            onClick={() => { setActiveMenuId(null); toast('Edit restaurant dialog opened'); }}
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
              })
            )}
          </tbody>
        </table>

        {/* Fully Functional Pagination Footer */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          padding: '16px 20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: 13,
          color: '#94a3b8',
        }}>
          {/* Rows per page selector with high contrast dark styling */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => setRowsPerPage(Number(e.target.value))}
              style={{
                padding: '5px 10px',
                borderRadius: 6,
                background: '#0f172a',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#f8fafc',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                colorScheme: 'dark',
              }}
            >
              <option value={5} style={{ background: '#0f172a', color: '#f8fafc' }}>5</option>
              <option value={10} style={{ background: '#0f172a', color: '#f8fafc' }}>10</option>
              <option value={25} style={{ background: '#0f172a', color: '#f8fafc' }}>25</option>
              <option value={50} style={{ background: '#0f172a', color: '#f8fafc' }}>50</option>
            </select>
          </div>

          {/* Dynamic counter */}
          <div>
            Showing <strong style={{ color: '#f8fafc' }}>{startRecord}–{endRecord}</strong> of <strong style={{ color: '#f8fafc' }}>{filtered.length}</strong> restaurants
          </div>

          {/* Page navigation buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
              style={{
                padding: '5px 10px',
                borderRadius: 6,
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: safeCurrentPage === 1 ? '#475569' : '#f8fafc',
                cursor: safeCurrentPage === 1 ? 'not-allowed' : 'pointer',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              ◀ Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => {
              // Only display neighboring page numbers if many pages
              if (totalPages > 7 && Math.abs(pNum - safeCurrentPage) > 2 && pNum !== 1 && pNum !== totalPages) {
                return null
              }
              return (
                <button
                  key={pNum}
                  onClick={() => setCurrentPage(pNum)}
                  style={{
                    minWidth: 30,
                    height: 28,
                    borderRadius: 6,
                    border: pNum === safeCurrentPage ? '1px solid #3b82f6' : '1px solid rgba(255,255,255,0.08)',
                    background: pNum === safeCurrentPage ? '#2563eb' : 'rgba(255,255,255,0.04)',
                    color: pNum === safeCurrentPage ? '#ffffff' : '#94a3b8',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {pNum}
                </button>
              )
            })}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
              style={{
                padding: '5px 10px',
                borderRadius: 6,
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: safeCurrentPage === totalPages ? '#475569' : '#f8fafc',
                cursor: safeCurrentPage === totalPages ? 'not-allowed' : 'pointer',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Next ▶
            </button>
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
