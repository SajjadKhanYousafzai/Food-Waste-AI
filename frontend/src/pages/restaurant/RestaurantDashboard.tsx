import { Link, useNavigate } from 'react-router-dom'
import { Sparkles, ArrowRight, AlertTriangle, Info, Check, Clock } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { networkDailyWaste90d, restaurant43WeekDays } from '../../lib/seedData'

export default function RestaurantDashboard() {
  const navigate = useNavigate()

  // 30 days chart data for Restaurant 43
  const myWaste30d = networkDailyWaste90d.slice(0, 30).map((d, i) => ({
    day: `Day ${i + 1}`,
    waste: Number((d.waste_kg * 2.4).toFixed(1)), // Branch 43 scale
    target: 75.0,
  }))

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Header matching wireframe: Good morning, Restaurant 43 Manager | Wed, 15 June 2020 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Good morning, Restaurant 43 Manager
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Daily kitchen preparation & inventory minimization terminal
          </p>
        </div>

        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 13, fontWeight: 600, color: '#f8fafc' }}>
          📅 Wed, 15 June 2020
        </div>
      </div>

      {/* Hero: Today's Recommendation Banner (matching wireframe) */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.05))',
        border: '1px solid rgba(16, 185, 129, 0.35)',
        borderRadius: 20,
        padding: '32px 36px',
        marginBottom: 24,
        boxShadow: '0 15px 35px rgba(0, 0, 0, 0.4)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
          <Sparkles size={18} /> 🎯 Today's recommendation
        </div>

        <div style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 900, color: '#ffffff', letterSpacing: '-1px', marginBottom: 12 }}>
          Prepare <span style={{ color: '#34d399' }}>412 kg</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, fontSize: 14, color: '#cbd5e1', marginBottom: 24 }}>
          <div>
            Expected waste: <strong style={{ color: '#f87171' }}>17 kg</strong>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            Stockout risk: <strong style={{ color: '#38bdf8' }}>25%</strong>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            Demand range: <strong style={{ color: '#f8fafc' }}>395 – 452 kg</strong> (p50 to p95)
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          <button
            onClick={() => navigate('/restaurant/forecast')}
            style={{
              padding: '10px 20px',
              borderRadius: 10,
              background: '#10b981',
              border: 'none',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
            }}
          >
            View detail
          </button>
          <button
            onClick={() => navigate('/restaurant/outcomes')}
            style={{
              padding: '10px 20px',
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#f8fafc',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            Record outcome
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#34d399' }}>412 kg</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Prep today</div>
        </div>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f87171' }}>17 kg</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Est. waste</div>
        </div>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#60a5fa' }}>8.1 kg</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Forecast MAE</div>
        </div>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#34d399' }}>84.6%</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Forecast accuracy</div>
        </div>
      </div>

      {/* Row: My Waste (30 days) & Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 380px', gap: 20, marginBottom: 24 }}>
        {/* My Waste (30 days) */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              My waste (last 30 days)
            </h3>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>kg / day</span>
          </div>

          <div style={{ height: 210, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={myWaste30d}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} interval={5} />
                <YAxis stroke="#64748b" fontSize={11} domain={[40, 110]} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="waste" stroke="#10b981" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Store Alerts */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>
            🔔 Alerts
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 14, background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f59e0b', fontWeight: 600, fontSize: 13 }}>
                <AlertTriangle size={16} /> Saturday: expect 27% more waste
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4 }}>
                Weekend Thai dining volume spike detected in weather & historical models.
              </div>
            </div>

            <div style={{ padding: 14, background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#60a5fa', fontWeight: 600, fontSize: 13 }}>
                <Info size={16} /> Record yesterday's outcome
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4 }}>
                Feedback for Tuesday 2020-06-14 is pending entry to close model calibration.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row: This Week Calendar Tracker (matching wireframe) */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>
          This week
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 12, textAlign: 'center' }}>
          {restaurant43WeekDays.map((d) => (
            <div
              key={d.day}
              style={{
                padding: '16px 8px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: 12,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>{d.day}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#f8fafc', marginBottom: 4 }}>{d.waste_kg}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 10 }}>kg waste</div>

              {d.status === 'checked' && (
                <span style={{ color: '#34d399', fontSize: 15, fontWeight: 800 }}>✓</span>
              )}
              {d.status === 'pending' && (
                <span style={{ color: '#f59e0b', fontSize: 14 }}>⏳</span>
              )}
              {d.status === 'unrecorded' && (
                <span style={{ color: '#64748b', fontSize: 14 }}>—</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
