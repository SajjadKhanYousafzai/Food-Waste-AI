import { useState, useEffect } from 'react'
import { dataStore } from '../../lib/dataStore'
import { Outcome, Prediction } from '../../lib/supabase'
import { Save, SkipForward, CheckCircle2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function RestaurantOutcomes() {
  const [outcomes, setOutcomes] = useState<Outcome[]>([])

  // Pending Form 1 (2020-06-15, Recommended 412 kg)
  const [prep1, setPrep1] = useState('418')
  const [sold1, setSold1] = useState('395')
  const [stockout1, setStockout1] = useState('0')
  const [saved1, setSaved1] = useState(false)

  // Computed waste
  const computedWaste1 = Math.max(0, (Number(prep1) || 0) - (Number(sold1) || 0))

  useEffect(() => {
    dataStore.getOutcomes('rest-43-uuid').then(res => setOutcomes(res))
  }, [])

  const handleSave1 = async () => {
    const p = Number(prep1) || 418
    const s = Number(sold1) || 395
    const stock = Number(stockout1) || 0
    const waste = p - s
    const error = p - 412

    const record = await dataStore.saveOutcome({
      prediction_id: 'pred-1',
      restaurant_id: 'rest-43-uuid',
      date: '2020-06-15',
      actual_prep_kg: p,
      actual_sold_kg: s,
      actual_stockout_kg: stock,
      computed_waste_kg: waste,
      error_kg: error,
      accuracy_badge: Math.abs(error) <= 20 ? 'within_5' : 'off_10',
      notes: 'Recorded via store outcomes terminal',
    })

    setOutcomes(prev => [record, ...prev])
    setSaved1(true)
    toast.success('Outcome recorded! Computed waste: ' + waste + ' kg')
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
          Record outcomes
        </h1>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
          Close the AI feedback loop by entering actual kitchen prep, food sold, and stockout volume
        </p>
      </div>

      <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>
        Pending predictions (no outcome yet)
      </h3>

      {/* Card 1: 2020-06-15 */}
      {!saved1 ? (
        <div style={{
          background: '#0b1120',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 16,
          padding: 24,
          marginBottom: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc' }}>
              2020-06-15
            </div>
            <div style={{ fontSize: 13, color: '#34d399', fontWeight: 600 }}>
              Recommended: 412 kg
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Actual prep (kg):
              </label>
              <input
                type="number"
                value={prep1}
                onChange={e => setPrep1(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Actual sold (kg):
              </label>
              <input
                type="number"
                value={sold1}
                onChange={e => setSold1(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Actual stockout (kg):
              </label>
              <input
                type="number"
                value={stockout1}
                onChange={e => setStockout1(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Computed waste & Financial Realization display */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 14,
            marginBottom: 20,
          }}>
            <div style={{
              padding: '14px 18px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 12,
              color: '#fca5a5',
            }}>
              <div style={{ fontSize: 12, color: '#f87171', fontWeight: 600 }}>Physical Mass Balance</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#f87171', marginTop: 4 }}>
                {computedWaste1} kg Wasted
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{prep1} kg prep − {sold1} kg sold</div>
            </div>

            <div style={{
              padding: '14px 18px',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: 12,
              color: '#6ee7b7',
            }}>
              <div style={{ fontSize: 12, color: '#34d399', fontWeight: 600 }}>Financial Realization</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#34d399', marginTop: 4 }}>
                ${((Number(sold1) || 0) * 12.5 - (Number(prep1) || 0) * 3.8).toFixed(2)} Net Profit
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                Gross Revenue: ${((Number(sold1) || 0) * 12.5).toFixed(2)} • Waste Cost: ${((Number(computedWaste1) || 0) * 3.8).toFixed(2)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={handleSave1}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#10b981', border: 'none', color: '#ffffff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
            >
              <Save size={15} /> Save outcome
            </button>
            <button
              onClick={() => toast('Prediction skipped.')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 18px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', fontSize: 13, cursor: 'pointer' }}
            >
              <SkipForward size={14} /> Skip
            </button>
          </div>
        </div>
      ) : (
        <div style={{ padding: 16, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 12, color: '#34d399', fontSize: 14, marginBottom: 20 }}>
          ✅ Outcome for 2020-06-15 recorded successfully!
        </div>
      )}

      {/* Recent outcomes matching wireframe */}
      <div style={{ marginTop: 36 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: 8 }}>
          Recent outcomes
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {outcomes.map(o => (
            <div
              key={o.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 18px',
                background: '#0b1120',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: 10,
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <strong style={{ color: '#f8fafc' }}>{o.date}</strong>
                <span style={{ color: '#94a3b8' }}>
                  Recommended {o.date === '2020-06-13' ? '421' : '245'} | Actual {o.actual_prep_kg} | Waste {o.computed_waste_kg}
                </span>
              </div>
              <span style={{
                fontWeight: 700,
                color: o.error_kg < 0 ? '#34d399' : '#f87171',
              }}>
                Error {o.error_kg > 0 ? `+${o.error_kg}` : o.error_kg} kg
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
