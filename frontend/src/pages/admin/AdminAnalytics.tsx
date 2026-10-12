import { useState } from 'react'

export default function AdminAnalytics() {
  const [period, setPeriod] = useState('90d')
  const [city, setCity] = useState('All')
  const [cuisine, setCuisine] = useState('All')
  const [type, setType] = useState('All')

  // Weekday x Week heatmap data
  const heatmapWeeks = ['W1', 'W2', 'W3', 'W4', 'W5']
  const weekdays = [
    { day: 'Mon', values: [24, 27, 26, 28, 25] },
    { day: 'Tue', values: [26, 29, 31, 30, 27] },
    { day: 'Wed', values: [30, 32, 33, 31, 29] },
    { day: 'Thu', values: [29, 31, 32, 31, 30] },
    { day: 'Fri', values: [34, 37, 36, 38, 35] },
    { day: 'Sat', values: [44, 48, 50, 46, 45], isPeak: true },
    { day: 'Sun', values: [33, 36, 35, 34, 32] },
  ]

  // Month x Cuisine heatmap data
  const cuisines = ['Thai', 'Italian', 'Indian', 'Burgers']
  const monthData = [
    { month: 'Jan', vals: [26, 22, 28, 24] },
    { month: 'Feb', vals: [24, 23, 27, 23] },
    { month: 'Mar', vals: [31, 28, 30, 27] },
    { month: 'Apr', vals: [35, 30, 32, 29] },
    { month: 'May', vals: [42, 36, 38, 35] },
    { month: 'Jun', vals: [55, 45, 48, 42] },
    { month: 'Jul', vals: [72, 58, 62, 54], isPeak: true },
    { month: 'Aug', vals: [64, 52, 56, 48] },
    { month: 'Sep', vals: [48, 40, 43, 38] },
  ]

  // Intensity color helper
  const getColor = (val: number, max: number = 55) => {
    const ratio = Math.min(val / max, 1)
    if (ratio > 0.8) return 'rgba(239, 68, 68, 0.85)'   // Dark Red/Crimson
    if (ratio > 0.6) return 'rgba(245, 158, 11, 0.8)'   // Amber
    if (ratio > 0.4) return 'rgba(59, 130, 246, 0.7)'   // Blue
    return 'rgba(16, 185, 129, 0.5)'                    // Emerald
  }

  // Leaderboard data
  const bestNetwork = [
    { id: 64, name: 'Japanese Sushi', rate: '1.9 %', waste: '18.2 kg/day' },
    { id: 110, name: 'Green Salad Bar', rate: '2.1 %', waste: '19.5 kg/day' },
    { id: 11, name: 'Mediterranean Hub', rate: '4.2 %', waste: '31.4 kg/day' },
    { id: 24, name: 'Seafood Harbour', rate: '5.9 %', waste: '58.2 kg/day' },
  ]

  const worstNetwork = [
    { id: 13, name: 'American Diner', rate: '8.4 %', waste: '92.1 kg/day' },
    { id: 43, name: 'Thai Spice Kitchen', rate: '6.9 %', waste: '80.8 kg/day' },
    { id: 10, name: 'Bistro & Cafe', rate: '7.1 %', waste: '71.7 kg/day' },
    { id: 137, name: 'Italian Trattoria', rate: '6.8 %', waste: '66.4 kg/day' },
  ]

  return (
    <div className="admin-analytics-page" style={{ maxWidth: 1400, margin: '0 auto' }}>
      {/* Header */}
      <div className="admin-analytics-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Analytics
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Multi-dimensional heatmaps and cross-network efficiency benchmarks
          </p>
        </div>

        <div className="admin-analytics-period" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>Period:</span>
          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
            style={{ padding: '8px 14px', borderRadius: 8, background: '#0b1120', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', fontSize: 13 }}
          >
            <option value="90d">90 days</option>
            <option value="180d">180 days</option>
            <option value="1y">1 year</option>
          </select>
        </div>
      </div>

      {/* Filter Row */}
      <div className="admin-analytics-filters" style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        padding: '14px 20px',
        background: '#0b1120',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 14,
        marginBottom: 24,
        fontSize: 13,
      }}>
        <span style={{ color: '#94a3b8', fontWeight: 600 }}>Filter:</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#94a3b8' }}>City:</span>
          <select value={city} onChange={e => setCity(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc' }}>
            <option>All</option>
            <option>654</option>
            <option>590</option>
            <option>522</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#94a3b8' }}>Cuisine:</span>
          <select value={cuisine} onChange={e => setCuisine(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc' }}>
            <option>All</option>
            <option>Thai</option>
            <option>Italian</option>
            <option>Indian</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#94a3b8' }}>Type:</span>
          <select value={type} onChange={e => setType(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc' }}>
            <option>All</option>
            <option>TYPE_A</option>
            <option>TYPE_B</option>
            <option>TYPE_C</option>
          </select>
        </div>
      </div>

      {/* Two Heatmaps Grid (matching wireframe) */}
      <div className="admin-analytics-heatmaps" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: 20, marginBottom: 28 }}>
        {/* Heatmap 1: Weekday x Week */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Weekday × Week heatmap
            </h3>
            <span style={{ fontSize: 12, color: '#f87171' }}>Saturday peak saturation</span>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ width: 44, textAlign: 'left', color: '#64748b', paddingBottom: 10 }}></th>
                {heatmapWeeks.map(w => (
                  <th key={w} style={{ color: '#94a3b8', fontWeight: 600, paddingBottom: 10 }}>{w}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weekdays.map(d => (
                <tr key={d.day}>
                  <td style={{ textAlign: 'left', fontWeight: 600, color: d.isPeak ? '#f87171' : '#94a3b8', padding: '6px 0' }}>
                    {d.day}
                  </td>
                  {d.values.map((v, i) => (
                    <td key={i} style={{ padding: 4 }}>
                      <div
                        title={`${d.day} ${heatmapWeeks[i]}: ${v} kg`}
                        style={{
                          height: 32,
                          borderRadius: 6,
                          background: getColor(v, 48),
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {v}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Heatmap 2: Month x Cuisine */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Month × Cuisine heatmap
            </h3>
            <span style={{ fontSize: 12, color: '#f87171' }}>July Thai peak</span>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ width: 44, textAlign: 'left', color: '#64748b', paddingBottom: 10 }}></th>
                {cuisines.map(c => (
                  <th key={c} style={{ color: '#94a3b8', fontWeight: 600, paddingBottom: 10 }}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthData.map(m => (
                <tr key={m.month}>
                  <td style={{ textAlign: 'left', fontWeight: 600, color: m.isPeak ? '#f87171' : '#94a3b8', padding: '4px 0' }}>
                    {m.month}
                  </td>
                  {m.vals.map((v, i) => (
                    <td key={i} style={{ padding: 3 }}>
                      <div
                        title={`${m.month} ${cuisines[i]}: ${v} kg/day`}
                        style={{
                          height: 26,
                          borderRadius: 6,
                          background: getColor(v, 65),
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {v}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Waste-Rate Leaderboard (Best vs Worst) matching wireframe */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>
          Waste-rate leaderboard (best vs worst)
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
          {/* Best in network */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#34d399', marginBottom: 12, borderBottom: '1px solid rgba(16, 185, 129, 0.2)', paddingBottom: 8 }}>
              <span>🏆 Best in network (lowest waste rate)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {bestNetwork.map((b) => (
                <div key={b.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div>
                    <span style={{ fontWeight: 700, color: '#34d399', marginRight: 8 }}>#{b.id}</span>
                    <span style={{ color: '#f8fafc', fontSize: 13 }}>{b.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ color: '#94a3b8', fontSize: 12 }}>{b.waste}</span>
                    <span style={{ fontWeight: 800, color: '#34d399', background: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>
                      {b.rate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Worst in network */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#f87171', marginBottom: 12, borderBottom: '1px solid rgba(239, 68, 68, 0.2)', paddingBottom: 8 }}>
              <span>⚠️ Worst in network (highest waste rate)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {worstNetwork.map((w) => (
                <div key={w.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div>
                    <span style={{ fontWeight: 700, color: '#f87171', marginRight: 8 }}>#{w.id}</span>
                    <span style={{ color: '#f8fafc', fontSize: 13 }}>{w.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ color: '#94a3b8', fontSize: 12 }}>{w.waste}</span>
                    <span style={{ fontWeight: 800, color: '#f87171', background: 'rgba(239, 68, 68, 0.15)', padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>
                      {w.rate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
