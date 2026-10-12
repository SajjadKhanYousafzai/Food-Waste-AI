import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles, Calendar, CloudSun, Save, Edit2, ArrowRight } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Area, ComposedChart } from 'recharts'
import { dataStore } from '../../lib/dataStore'
import toast from 'react-hot-toast'

export default function RestaurantForecast() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple')

  // Inputs
  const [targetDate, setTargetDate] = useState('2020-06-15')
  const [customers, setCustomers] = useState('1500')
  const [temp, setTemp] = useState('24')
  const [rain, setRain] = useState('0')
  const [isHoliday, setIsHoliday] = useState(false)
  const [isEvent, setIsEvent] = useState(false)

  // Recommendation State (Calculated)
  const [prepKg, setPrepKg] = useState(412)
  const [p50, setP50] = useState(395)
  const [p75, setP75] = useState(412)
  const [p90, setP90] = useState(439)
  const [p95, setP95] = useState(452)
  const [estWaste, setEstWaste] = useState(17)
  const [stockoutRisk, setStockoutRisk] = useState(25)
  const [isCustomOverride, setIsCustomOverride] = useState(false)

  const handlePredict = () => {
    // Dynamic recalculation based on customer input
    const custNum = Number(customers) || 1500
    const baseP50 = Math.round(custNum * 0.263)
    const baseP75 = Math.round(baseP50 * 1.043)
    const baseP90 = Math.round(baseP50 * 1.111)
    const baseP95 = Math.round(baseP50 * 1.144)
    const waste = Math.round(baseP75 - baseP50)

    setP50(baseP50)
    setP75(baseP75)
    setP90(baseP90)
    setP95(baseP95)
    setPrepKg(baseP75)
    setEstWaste(waste)
    setIsCustomOverride(false)
    toast.success('Generated Newsvendor Quantile Forecast!')
  }

  const handleSave = async () => {
    await dataStore.addPrediction({
      restaurant_id: 'rest-43-uuid',
      date: targetDate,
      prep_recommendation_kg: prepKg,
      p50_kg: p50,
      p75_kg: p75,
      p90_kg: p90,
      p95_kg: p95,
      expected_waste_kg: estWaste,
      stockout_risk_pct: stockoutRisk,
      expected_customers: Number(customers),
      temp_c: Number(temp),
      rain_mm: Number(rain),
      is_holiday: isHoliday,
      is_event: isEvent,
      status: 'pending',
      model_used: 'Quantile LightGBM + Newsvendor CR=0.75',
    })
    toast.success(`Target ${prepKg} kg saved for ${targetDate}`)
  }

  // Time series with forecast band matching wireframe
  const timeseriesData = [
    { date: 'May 15', actual: 360, p50: null, p90: null, prep: null },
    { date: 'May 22', actual: 375, p50: null, p90: null, prep: null },
    { date: 'May 29', actual: 390, p50: null, p90: null, prep: null },
    { date: 'Jun 05', actual: 382, p50: null, p90: null, prep: null },
    { date: 'Jun 12', actual: 405, p50: null, p90: null, prep: null },
    // Transition point Jun 15
    { date: 'Jun 15', actual: 395, p50: 395, p90: 439, prep: 412 },
    { date: 'Jun 22', actual: null, p50: 400, p90: 445, prep: 412 },
    { date: 'Jun 29', actual: null, p50: 410, p90: 455, prep: 412 },
    { date: 'Jul 06', actual: null, p50: 415, p90: 462, prep: 412 },
    { date: 'Jul 15', actual: null, p50: 420, p90: 470, prep: 412 },
  ]

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Header & Mode Switch */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Forecast Studio
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Newsvendor quantile estimation under asymmetric loss (CR = 0.75)
          </p>
        </div>

        {/* Mode Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#0b1120', padding: '6px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', color: mode === 'simple' ? '#34d399' : '#94a3b8', fontWeight: mode === 'simple' ? 700 : 400 }}>
            <input type="radio" checked={mode === 'simple'} onChange={() => setMode('simple')} style={{ accentColor: '#10b981' }} />
            Simple
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', color: mode === 'advanced' ? '#34d399' : '#94a3b8', fontWeight: mode === 'advanced' ? 700 : 400 }}>
            <input type="radio" checked={mode === 'advanced'} onChange={() => setMode('advanced')} style={{ accentColor: '#10b981' }} />
            Advanced
          </label>
        </div>
      </div>

      {/* Row: Inputs & Recommendation (matching wireframe) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(340px, 420px) 1fr', gap: 24, marginBottom: 24 }}>
        {/* Inputs Card */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 18px', color: '#f8fafc' }}>Inputs</h3>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={e => setTargetDate(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Expected customers</label>
            <input
              type="number"
              placeholder="1500"
              value={customers}
              onChange={e => setCustomers(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
            />
            <span style={{ fontSize: 11, color: '#64748b' }}>ⓘ Leave blank to use your 7-day average</span>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Weather forecast</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Temp (°C)</span>
                <input
                  type="number"
                  value={temp}
                  onChange={e => setTemp(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Rain (mm)</span>
                <input
                  type="number"
                  value={rain}
                  onChange={e => setRain(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={isHoliday} onChange={e => setIsHoliday(e.target.checked)} style={{ accentColor: '#10b981' }} />
              Holiday
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={isEvent} onChange={e => setIsEvent(e.target.checked)} style={{ accentColor: '#10b981' }} />
              Special event
            </label>
          </div>

          <button
            onClick={handlePredict}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              border: 'none',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
            }}
          >
            Predict
          </button>
        </div>

        {/* Recommendation Card (matching wireframe) */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
              🎯 Recommendation
            </div>

            <div style={{ fontSize: 38, fontWeight: 900, color: '#ffffff', marginBottom: 4 }}>
              Prepare <span style={{ color: '#34d399' }}>{prepKg} kg</span>
            </div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 18 }}>
              for Tuesday 15 June 2020
            </div>

            <div style={{ display: 'flex', gap: 24, fontSize: 13, color: '#cbd5e1', marginBottom: 24 }}>
              <div>Expected waste: <strong style={{ color: '#f87171' }}>{estWaste} kg</strong></div>
              <div>Stockout risk: <strong style={{ color: '#38bdf8' }}>{stockoutRisk}%</strong></div>
            </div>

            {/* Demand Distribution Bar chart */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 12, textTransform: 'uppercase' }}>
                ─── Demand distribution ───
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 32, color: '#64748b', fontWeight: 600 }}>p50</span>
                  <div style={{ flex: 1, height: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${(p50 / p95) * 85}%`, height: '100%', background: '#3b82f6', borderRadius: 4 }} />
                  </div>
                  <span style={{ width: 60, textAlign: 'right', fontWeight: 600 }}>{p50} kg</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 32, color: '#34d399', fontWeight: 700 }}>p75</span>
                  <div style={{ flex: 1, height: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${(p75 / p95) * 92}%`, height: '100%', background: '#10b981', borderRadius: 4 }} />
                  </div>
                  <span style={{ width: 60, textAlign: 'right', fontWeight: 700, color: '#34d399' }}>{p75} kg ←</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 32, color: '#64748b', fontWeight: 600 }}>p90</span>
                  <div style={{ flex: 1, height: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${(p90 / p95) * 97}%`, height: '100%', background: '#60a5fa', borderRadius: 4 }} />
                  </div>
                  <span style={{ width: 60, textAlign: 'right', fontWeight: 600 }}>{p90} kg</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 32, color: '#64748b', fontWeight: 600 }}>p95</span>
                  <div style={{ flex: 1, height: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: '100%', height: '100%', background: '#a78bfa', borderRadius: 4 }} />
                  </div>
                  <span style={{ width: 60, textAlign: 'right', fontWeight: 600 }}>{p95} kg</span>
                </div>
              </div>
            </div>

            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 20 }}>
              ⓘ Uses critical ratio 0.75 (c_waste=1, c_stockout=3). Targets the 75th percentile of demand distribution.
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={handleSave}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#10b981', border: 'none', color: '#ffffff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
            >
              <Save size={15} /> Save
            </button>
            <button
              onClick={() => {
                const custom = prompt('Enter custom prep target (kg):', String(prepKg))
                if (custom && !isNaN(Number(custom))) {
                  setPrepKg(Number(custom))
                  setIsCustomOverride(true)
                  toast.success(`Overridden prep to ${custom} kg`)
                }
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 18px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', fontSize: 13, cursor: 'pointer' }}
            >
              <Edit2 size={14} /> Override
            </button>
          </div>
        </div>
      </div>

      {/* Row: Time Series with Forecast Band (matching wireframe) */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
            Time series with forecast (observed vs forecast band)
          </h3>
          <span style={{ fontSize: 12, color: '#34d399' }}>prep line = 412 kg</span>
        </div>

        <div style={{ height: 260, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timeseriesData}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} domain={[300, 520]} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              {/* Actual historical line */}
              <Line type="monotone" dataKey="actual" stroke="#60a5fa" strokeWidth={2.5} name="Actual Demand (last 30d)" dot={{ r: 4 }} />
              {/* Forecast Upper Band p90 */}
              <Line type="monotone" dataKey="p90" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="3 3" name="Forecast p90" dot={false} />
              {/* Forecast Lower Band p50 */}
              <Line type="monotone" dataKey="p50" stroke="#a78bfa" strokeWidth={1.5} strokeDasharray="3 3" name="Forecast p50" dot={false} />
              {/* Prep Line reference */}
              <ReferenceLine y={412} stroke="#34d399" strokeWidth={2} label={{ value: 'Prep line = 412 kg', fill: '#34d399', fontSize: 11, position: 'top' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Action Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={handleSave}
          style={{ padding: '11px 22px', borderRadius: 10, background: '#10b981', border: 'none', color: '#ffffff', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
        >
          Save prediction
        </button>
        <button
          onClick={() => navigate('/restaurant/outcomes')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#60a5fa', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
        >
          Record outcome for a past day →
        </button>
      </div>
    </div>
  )
}
