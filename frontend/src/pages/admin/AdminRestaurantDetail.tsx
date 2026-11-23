import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Edit3, MoreHorizontal, UserPlus, CheckCircle2 } from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { Restaurant, Prediction, Outcome } from '../../lib/supabase'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import toast from 'react-hot-toast'

export default function AdminRestaurantDetail() {
  const { id } = useParams<{ id: string }>()
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [tab, setTab] = useState<'Overview' | 'Predictions' | 'Outcomes' | 'Users'>('Overview')
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    if (!id) return
    setLoading(true)
    const r = await dataStore.getRestaurantById(id)
    setRestaurant(r || null)
    const p = await dataStore.getPredictions(r?.id || id)
    setPredictions(p)
    const o = await dataStore.getOutcomes(r?.id || id)
    setOutcomes(o)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const handleSync = () => load()
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [id])

  // 12-month waste trend mock data matching wireframe with peak in July
  const monthlyTrend = [
    { month: 'Jan', waste: 42 },
    { month: 'Feb', waste: 48 },
    { month: 'Mar', waste: 55 },
    { month: 'Apr', waste: 59 },
    { month: 'May', waste: 70 },
    { month: 'Jun', waste: 85 },
    { month: 'Jul', waste: 96, isPeak: true },
    { month: 'Aug', waste: 88 },
    { month: 'Sep', waste: 74 },
    { month: 'Oct', waste: 62 },
    { month: 'Nov', waste: 50 },
    { month: 'Dec', waste: 45 },
  ]

  if (loading) {
    return <div style={{ color: '#94a3b8', padding: 40 }}>Loading restaurant profile…</div>
  }

  const restCode = restaurant?.code || 43
  const restName = restaurant?.name || `Restaurant ${restCode}`

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Top Breadcrumb & Action bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link
            to="/admin/restaurants"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#94a3b8', textDecoration: 'none', fontSize: 14 }}
          >
            <ArrowLeft size={16} /> Restaurants
          </Link>
          <span style={{ color: '#475569' }}>/</span>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            {restName}
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => toast('Edit restaurant metadata modal')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            <Edit3 size={14} /> Edit
          </button>
          <button
            style={{ padding: '8px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#94a3b8', cursor: 'pointer' }}
          >
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Profile & KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: 20, marginBottom: 28 }}>
        {/* Profile Card */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>
            Profile
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>ID:</span>
              <strong style={{ color: '#f8fafc' }}>{restCode}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>City code:</span>
              <strong style={{ color: '#f8fafc' }}>{restaurant?.city_code || '654'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Region:</span>
              <strong style={{ color: '#f8fafc' }}>{restaurant?.region_code || '56'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Type:</span>
              <strong style={{ color: '#f8fafc' }}>{restaurant?.center_type || 'TYPE_C'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Cuisine:</span>
              <strong style={{ color: '#34d399' }}>{restaurant?.cuisine || 'Thai'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Op area:</span>
              <strong style={{ color: '#f8fafc' }}>{restaurant?.op_area || '2.7'} m²</strong>
            </div>
          </div>
        </div>

        {/* KPI Cards (matching wireframe) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc' }}>
              {restaurant?.avg_waste_kg ? `${restaurant.avg_waste_kg} kg` : '33.6 kg'}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>avg / day</div>
          </div>
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: (restaurant?.waste_rate_pct || 6.8) > 7.0 ? '#f87171' : '#f59e0b' }}>
              {restaurant?.waste_rate_pct !== undefined ? `${restaurant.waste_rate_pct} %` : '6.8 %'}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>waste rate</div>
          </div>
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#60a5fa' }}>
              {predictions.length > 0 ? `${predictions.length} preds` : '12 preds'}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>this mo.</div>
          </div>
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#34d399' }}>
              {restaurant?.profit_margin_pct ? `${restaurant.profit_margin_pct} %` : '69.4 %'}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>profit margin</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: 24 }}>
        {(['Overview', 'Predictions', 'Outcomes', 'Users'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '10px 20px',
              background: 'none',
              border: 'none',
              borderBottom: tab === t ? '2px solid #3b82f6' : '2px solid transparent',
              color: tab === t ? '#60a5fa' : '#94a3b8',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'Overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Waste trend (12 months) chart */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Waste trend (12 months)
              </h3>
              <span style={{ fontSize: 12, color: '#f87171', fontWeight: 600 }}>▲ Peak July (96 kg/day)</span>
            </div>

            <div style={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} domain={[30, 110]} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                    formatter={(val: any) => [`${val} kg/day`, 'Avg Waste']}
                  />
                  <Line type="monotone" dataKey="waste" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row: Recent predictions & Manager accounts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Recent predictions */}
            <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>Recent predictions</h3>
                <span onClick={() => setTab('Predictions')} style={{ color: '#60a5fa', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
                  See all →
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {predictions.slice(0, 3).map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, fontSize: 13 }}>
                    <span style={{ color: '#94a3b8' }}>{p.date}</span>
                    <strong style={{ color: '#34d399' }}>{p.prep_recommendation_kg} kg</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Manager accounts */}
            <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>Manager accounts</h3>
                <button
                  onClick={() => toast('Create manager account dialog')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#60a5fa', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  <UserPlus size={14} /> Create manager
                </button>
              </div>
              <div style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, fontSize: 13, color: '#f8fafc' }}>
                <div style={{ fontWeight: 600 }}>{restaurant?.email || `restaurant${restCode}@wastewatch.io`}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                  Manager: <strong style={{ color: '#cbd5e1' }}>{restaurant?.manager || 'Store Manager'}</strong> • <span style={{ color: '#34d399' }}>● Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'Predictions' && (
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>All Branch Predictions</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
                <th style={{ padding: 10 }}>Date</th>
                <th style={{ padding: 10 }}>Prep Target</th>
                <th style={{ padding: 10 }}>P50 / P90</th>
                <th style={{ padding: 10 }}>Est Waste</th>
                <th style={{ padding: 10 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: 12, color: '#f8fafc' }}>{p.date}</td>
                  <td style={{ padding: 12, fontWeight: 700, color: '#34d399' }}>{p.prep_recommendation_kg} kg</td>
                  <td style={{ padding: 12, color: '#cbd5e1' }}>{p.p50_kg} / {p.p90_kg} kg</td>
                  <td style={{ padding: 12, color: '#f87171' }}>{p.expected_waste_kg} kg</td>
                  <td style={{ padding: 12 }}>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Outcomes' && (
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>Recorded Kitchen Outcomes</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
                <th style={{ padding: 10 }}>Date</th>
                <th style={{ padding: 10 }}>Actual Prep</th>
                <th style={{ padding: 10 }}>Actual Sold</th>
                <th style={{ padding: 10 }}>Computed Waste</th>
                <th style={{ padding: 10 }}>Error</th>
              </tr>
            </thead>
            <tbody>
              {outcomes.map(o => (
                <tr key={o.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: 12, color: '#f8fafc' }}>{o.date}</td>
                  <td style={{ padding: 12, fontWeight: 600 }}>{o.actual_prep_kg} kg</td>
                  <td style={{ padding: 12, color: '#34d399' }}>{o.actual_sold_kg} kg</td>
                  <td style={{ padding: 12, color: '#f87171', fontWeight: 700 }}>{o.computed_waste_kg} kg</td>
                  <td style={{ padding: 12, color: '#94a3b8' }}>{o.error_kg} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Users' && (
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>Branch User Credentials</h3>
          <div style={{ padding: 14, background: 'rgba(255,255,255,0.03)', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, color: '#f8fafc' }}>restaurant{restCode}@wastewatch.io</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>Role: Restaurant Manager • Full store permissions</div>
            </div>
            <span style={{ fontSize: 12, color: '#34d399', fontWeight: 600 }}>✅ Active</span>
          </div>
        </div>
      )}
    </div>
  )
}
