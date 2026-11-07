import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { AlertTriangle, TrendingUp, Award, BarChart3, Store } from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { getRelativeDateString, formatNiceDate } from '../../lib/dateUtils'

export default function RestaurantPerformance() {
  const [period, setPeriod] = useState('90d')
  const [restaurants, setRestaurants] = useState<any[]>([])
  const [selectedRestId, setSelectedRestId] = useState(dataStore.getActiveRestaurantId())
  const [chartData, setChartData] = useState<any[]>([])
  const [activeRest, setActiveRest] = useState<any>(null)

  const loadData = async (targetId: string) => {
    const [rests, outs, preds] = await Promise.all([
      dataStore.getRestaurants(),
      dataStore.getOutcomes(targetId),
      dataStore.getPredictions(targetId),
    ])

    setRestaurants(rests)
    const current = rests.find(r => r.id === targetId || String(r.code) === targetId)
    setActiveRest(current)

    const baseline = [
      { month: formatNiceDate(getRelativeDateString(45)).slice(0, 6), actual: 360, predicted: 375 },
      { month: formatNiceDate(getRelativeDateString(35)).slice(0, 6), actual: 390, predicted: 388 },
      { month: formatNiceDate(getRelativeDateString(25)).slice(0, 6), actual: 405, predicted: 412 },
      { month: formatNiceDate(getRelativeDateString(15)).slice(0, 6), actual: 418, predicted: 412 },
      { month: formatNiceDate(getRelativeDateString(7)).slice(0, 6), actual: 440, predicted: 435 },
      { month: formatNiceDate(getRelativeDateString(2)).slice(0, 6), actual: 405, predicted: 398 },
      { month: formatNiceDate(getRelativeDateString(1)).slice(0, 6), actual: 418, predicted: 412 },
    ]

    // If there is an outcome logged today, add it to chart
    if (outs.length > 0) {
      const latest = outs[0]
      const matchingPred = preds.find(p => p.date === latest.date)
      baseline.push({
        month: `${formatNiceDate(latest.date).slice(0, 6)} (Latest)`,
        actual: latest.actual_sold_kg,
        predicted: matchingPred?.p50_kg || latest.actual_prep_kg,
      })
    }

    setChartData(baseline)
  }

  useEffect(() => {
    loadData(selectedRestId)
    const handleSync = () => {
      const active = dataStore.getActiveRestaurantId()
      setSelectedRestId(active)
      loadData(active)
    }
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [selectedRestId])

  const handleRestaurantSwitch = (newId: string) => {
    setSelectedRestId(newId)
    dataStore.setActiveRestaurantId(newId)
  }

  const wasteRateDisplay = activeRest?.waste_rate_pct ? `${activeRest.waste_rate_pct}%` : '6.9%'

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            {activeRest?.name || 'Restaurant Performance'}
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            #{activeRest?.code || 43} ({activeRest?.cuisine || 'Kitchen'}) model calibration, error distribution, and peer benchmark
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#0b1120', padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }}>
            <Store size={14} style={{ color: '#34d399' }} />
            <select
              value={selectedRestId}
              onChange={e => handleRestaurantSwitch(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: '#f8fafc', fontSize: 13, outline: 'none', cursor: 'pointer' }}
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id} style={{ background: '#0b1120', color: '#fff' }}>
                  {r.name} (#{r.code || 43})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: '#94a3b8' }}>Period:</span>
            <select
              value={period}
              onChange={e => setPeriod(e.target.value)}
              style={{ padding: '8px 14px', borderRadius: 8, background: '#0b1120', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', fontSize: 13 }}
            >
              <option value="90d">Last 90 days</option>
              <option value="180d">Last 180 days</option>
              <option value="1y">Last 12 months</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards matching wireframe */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc' }}>8.1 kg</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Median demand MAE</div>
        </div>

        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#60a5fa' }}>+0.4 kg</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Bias</div>
        </div>

        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#34d399' }}>74.2%</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Calibration (p75)</div>
        </div>

        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f87171' }}>{wasteRateDisplay}</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>My waste rate</div>
        </div>
      </div>

      {/* Predicted vs Actual demand chart matching wireframe */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
            Predicted vs. actual demand
          </h3>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>kg / day</span>
        </div>

        <div style={{ height: 260, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} domain={[300, 500]} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="actual" stroke="#38bdf8" strokeWidth={2.5} name="Actual demand" dot={{ r: 5, fill: '#38bdf8' }} />
              <Line type="monotone" dataKey="predicted" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" name="Predicted demand" dot={{ r: 4, fill: '#f59e0b' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row: My rank in network & Waste rate comparison matching wireframe */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* My rank in network */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 8 }}>
            My rank in the network
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Waste rate:</span>
              <strong style={{ color: '#f87171' }}>8.4 %</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Rank:</span>
              <strong style={{ color: '#f8fafc' }}>76 / 77</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Best:</span>
              <strong style={{ color: '#34d399' }}>1.9 %</strong>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 10,
              padding: '10px 14px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 10,
              color: '#f87171',
              fontSize: 13,
              fontWeight: 600,
            }}>
              <AlertTriangle size={16} /> ⚠ Top 5% waste in network
            </div>
          </div>
        </div>

        {/* Waste rate comparison bars */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 8 }}>
            Waste rate comparison
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Me */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: '#f8fafc' }}>Me (Restaurant 43)</span>
                <span style={{ fontWeight: 700, color: '#f87171' }}>8.4%</span>
              </div>
              <div style={{ height: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: '84%', height: '100%', background: '#ef4444', borderRadius: 4 }} />
              </div>
            </div>

            {/* Network */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: '#94a3b8' }}>Network Average</span>
                <span style={{ fontWeight: 700, color: '#f59e0b' }}>7.0%</span>
              </div>
              <div style={{ height: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: '70%', height: '100%', background: '#f59e0b', borderRadius: 4 }} />
              </div>
            </div>

            {/* Best */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: '#34d399' }}>Best (Restaurant 64)</span>
                <span style={{ fontWeight: 700, color: '#34d399' }}>1.9%</span>
              </div>
              <div style={{ height: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: '19%', height: '100%', background: '#10b981', borderRadius: 4 }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
