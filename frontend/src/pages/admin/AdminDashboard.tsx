import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { networkDailyWaste90d, weekdayWasteStats } from '../../lib/seedData'

export default function AdminDashboard() {
  const [period, setPeriod] = useState('90d')

  const topWorst = [
    { rank: 1, id: 13, name: 'Restaurant 13', waste: '92.1 kg/day', rate: '8.4 %', link: '/admin/restaurants/rest-13-uuid' },
    { rank: 2, id: 43, name: 'Restaurant 43', waste: '80.8 kg/day', rate: '6.9 %', link: '/admin/restaurants/rest-43-uuid' },
    { rank: 3, id: 10, name: 'Restaurant 10', waste: '71.7 kg/day', rate: '7.1 %', link: '/admin/restaurants/rest-10-uuid' },
    { rank: 4, id: 137, name: 'Restaurant 137', waste: '66.4 kg/day', rate: '6.8 %', link: '/admin/restaurants/rest-137-uuid' },
    { rank: 5, id: 52, name: 'Restaurant 52', waste: '64.9 kg/day', rate: '6.5 %', link: '/admin/restaurants/rest-52-uuid' },
  ]

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto' }}>
      {/* Page Title & Period Filter */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Network Overview
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Real-time waste telemetry & AI efficiency across all affiliated restaurants
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>Period:</span>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#f8fafc',
              fontSize: 13,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last 12 months</option>
          </select>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18, marginBottom: 28 }}>
        {/* Card 1: 77 Restaurants active */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>77</div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Restaurants active</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
            ▲ +2 <span style={{ color: '#64748b', fontWeight: 400 }}>from last month</span>
          </div>
        </div>

        {/* Card 2: 33.56 kg Avg daily waste */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>33.56 kg</div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Avg daily waste</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
            ▼ −1.2 kg <span style={{ color: '#64748b', fontWeight: 400 }}>reduction</span>
          </div>
        </div>

        {/* Card 3: 7.03 % Waste rate */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>7.03 %</div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Waste rate</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#f87171', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
            ▲ +0.3 % <span style={{ color: '#64748b', fontWeight: 400 }}>vs target 6.5%</span>
          </div>
        </div>

        {/* Card 4: 545.8 t Total waste */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>545.8 t</div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Total waste (period)</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#60a5fa', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
            Network sum <span style={{ color: '#64748b', fontWeight: 400 }}>(90 days)</span>
          </div>
        </div>
      </div>

      {/* Row 2: Daily Network Waste (90d) & Waste by Weekday */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 28 }}>
        {/* Daily Network Waste Chart */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Daily network waste (90 days)
            </h3>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>kg / restaurant / day</span>
          </div>

          <div style={{ height: 240, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={networkDailyWaste90d}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} interval={6} />
                <YAxis stroke="#64748b" fontSize={11} domain={[20, 50]} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: any) => [`${val} kg`, 'Waste']}
                />
                <Line type="monotone" dataKey="waste_kg" stroke="#34d399" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="target_kg" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Waste by Weekday (matching wireframe) */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Waste by weekday
            </h3>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>Saturday Peak Warning</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {weekdayWasteStats.map((item) => {
              const maxVal = 50
              const pct = (item.waste_kg / maxVal) * 100
              return (
                <div key={item.day} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ width: 36, fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>{item.day}</span>
                  <div style={{ flex: 1, height: 16, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: item.warning ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #3b82f6, #34d399)',
                        borderRadius: 4,
                      }}
                    />
                  </div>
                  <span style={{ width: 90, textAlign: 'right', fontSize: 13, fontWeight: 600, color: item.warning ? '#f87171' : '#f8fafc' }}>
                    {item.waste_kg} kg {item.warning && '⚠'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Top 10 worst restaurants & Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 28 }}>
        {/* Top 10 worst restaurants */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Top 10 worst restaurants
            </h3>
            <Link to="/admin/restaurants" style={{ color: '#60a5fa', fontSize: 13, textDecoration: 'none', fontWeight: 600 }}>
              View all →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topWorst.map((r) => (
              <div
                key={r.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#64748b', width: 18 }}>{r.rank}.</span>
                  <Link to={r.link} style={{ fontSize: 14, fontWeight: 600, color: '#f8fafc', textDecoration: 'none' }}>
                    #{r.id}
                  </Link>
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>{r.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#f8fafc' }}>{r.waste}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#f87171', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: 6 }}>
                    {r.rate}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts panel */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
              🔔 Alerts
            </h3>
            <span style={{ color: '#60a5fa', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              Manage alerts →
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 14, background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f87171', fontWeight: 600, fontSize: 13 }}>
                <AlertTriangle size={16} /> #43 waste rate 8.4%
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4, paddingLeft: 24 }}>
                Ranked in top 5% worst in network. Critical review advised.
              </div>
            </div>

            <div style={{ padding: 14, background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f59e0b', fontWeight: 600, fontSize: 13 }}>
                <ShieldAlert size={16} /> #24 missing 175 days
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4, paddingLeft: 24 }}>
                Store has not uploaded outcome feedback for over 5 months.
              </div>
            </div>

            <div style={{ padding: 14, background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#60a5fa', fontWeight: 600, fontSize: 13 }}>
                <Info size={16} /> Saturday expected surge
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4, paddingLeft: 24 }}>
                Expected to produce 27% more waste network-wide. Model auto-throttled.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Simulated Impact (last 90 days) banner from wireframe */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 182, 212, 0.1))',
        border: '1px solid rgba(16, 185, 129, 0.25)',
        borderRadius: 16,
        padding: '24px 28px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <Sparkles size={20} style={{ color: '#34d399' }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
            Simulated impact (last 90 days)
          </h3>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, fontSize: 15, fontWeight: 600, color: '#f8fafc', marginBottom: 12 }}>
          <div>
            Waste reduction: <span style={{ color: '#34d399', fontWeight: 800 }}>71%</span>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            CO₂e avoided: <span style={{ color: '#60a5fa', fontWeight: 800 }}>759.6 t</span>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            Cost saved: <span style={{ color: '#f59e0b', fontWeight: 800 }}>$328,400</span>
          </div>
        </div>

        <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>ⓘ</span> Simulation outcomes calculated under Newsvendor Critical Ratio CR=0.75 (c_stockout=3, c_waste=1). Not measured historically.
        </div>
      </div>
    </div>
  )
}
