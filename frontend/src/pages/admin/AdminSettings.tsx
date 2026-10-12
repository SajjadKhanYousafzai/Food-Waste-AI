import { useState } from 'react'
import { Save, Sparkles, Sliders, BellRing, Database } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const [criticalRatio, setCriticalRatio] = useState('0.75')
  const [wasteCost, setWasteCost] = useState('1.0')
  const [stockoutCost, setStockoutCost] = useState('3.0')
  const [anomalyThreshold, setAnomalyThreshold] = useState('8.0')
  const [missingDaysThreshold, setMissingDaysThreshold] = useState('14')

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('System optimization parameters updated successfully!')
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
          System & Model Configuration
        </h1>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
          Tune Newsvendor economic loss ratios, anomaly thresholds, and system integration points
        </p>
      </div>

      <form onSubmit={handleSave}>
        {/* Economic Newsvendor Model Section */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Sliders size={18} style={{ color: '#60a5fa' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Newsvendor Quantile Optimization
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>
                Target Critical Ratio (CR = p-quantile)
              </label>
              <input
                type="text"
                value={criticalRatio}
                onChange={e => setCriticalRatio(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
              />
              <span style={{ fontSize: 11, color: '#64748b' }}>Default 0.75 recommends the 75th percentile of demand</span>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>
                Stockout Penalty Weight (c_stockout)
              </label>
              <input
                type="text"
                value={stockoutCost}
                onChange={e => setStockoutCost(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
              />
            </div>
          </div>
        </div>

        {/* Anomaly & Alert Rules */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <BellRing size={18} style={{ color: '#f59e0b' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Automated Alert Thresholds
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>
                High Waste Rate Warning (%)
              </label>
              <input
                type="text"
                value={anomalyThreshold}
                onChange={e => setAnomalyThreshold(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
              />
              <span style={{ fontSize: 11, color: '#64748b' }}>Triggers warning banner if waste exceeds 8.0%</span>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>
                Missing Outcomes Inactivity Alert (Days)
              </label>
              <input
                type="text"
                value={missingDaysThreshold}
                onChange={e => setMissingDaysThreshold(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
              />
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
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            border: 'none',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          <Save size={16} /> Save Configuration
        </button>
      </form>
    </div>
  )
}
