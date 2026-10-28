import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Info,
  Check,
  Clock,
  DollarSign,
  TrendingUp,
  Scale,
  Calendar,
  CheckCircle2,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from 'recharts'
import { restaurant43WeekDays, restaurant43Financial30d } from '../../lib/seedData'
import { dataStore } from '../../lib/dataStore'
import { Prediction, Outcome } from '../../lib/supabase'
import { getTodayDateString, formatNiceDate } from '../../lib/dateUtils'
import LiveClockBadge from '../../components/LiveClockBadge'

export default function RestaurantDashboard() {
  const navigate = useNavigate()
  const [metricTab, setMetricTab] = useState<'financial' | 'mass'>('financial')
  const [todayPrediction, setTodayPrediction] = useState<Prediction | null>(null)
  const [todayOutcome, setTodayOutcome] = useState<Outcome | null>(null)
  const [recentOutcomes, setRecentOutcomes] = useState<Outcome[]>([])

  const loadData = async () => {
    const todayStr = getTodayDateString()
    const [preds, outs] = await Promise.all([
      dataStore.getPredictions('rest-43-uuid'),
      dataStore.getOutcomes('rest-43-uuid'),
    ])
    const foundPred = preds.find(p => p.date === todayStr) || preds[0] || null
    const foundOut = outs.find(o => o.date === todayStr) || null
    setTodayPrediction(foundPred)
    setTodayOutcome(foundOut)
    setRecentOutcomes(outs)
  }

  useEffect(() => {
    loadData()
    const handleSync = () => loadData()
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [])

  // Dynamic values based on stored forecast
  const prepKg = todayPrediction?.prep_recommendation_kg ?? 412
  const soldKg = todayPrediction?.p50_kg ?? 395
  const wasteKg = todayPrediction?.expected_waste_kg ?? Math.max(0, prepKg - soldKg)
  const wastePct = prepKg > 0 ? ((wasteKg / prepKg) * 100).toFixed(1) : '4.1'

  const sellingPrice = 11.20
  const costPerKg = 3.40
  const projectedRevenue = Math.round(soldKg * sellingPrice)
  const projectedFoodCost = Math.round(prepKg * costPerKg)
  const projectedProfit = projectedRevenue - projectedFoodCost
  const profitMargin = projectedRevenue > 0 ? ((projectedProfit / projectedRevenue) * 100).toFixed(1) : '69.4'

  // Combine baseline 30-day data with any user-entered outcomes for recent days
  const dynamicFinancialChart = [...restaurant43Financial30d]
  if (todayOutcome) {
    const lastIdx = dynamicFinancialChart.length - 1
    const p = todayOutcome.actual_prep_kg
    const s = todayOutcome.actual_sold_kg
    const w = todayOutcome.computed_waste_kg
    const rev = Math.round(s * sellingPrice)
    const cogs = Math.round(p * costPerKg)
    const loss = Math.round(w * costPerKg)
    dynamicFinancialChart[lastIdx] = {
      day: 'Today (Live)',
      prepKg: p,
      soldKg: s,
      wastedKg: w,
      revenue: rev,
      cogs: cogs,
      wasteLoss: loss,
      profit: rev - cogs,
    }
  }

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Header with Live Date & Shift Badge */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Good morning, Restaurant 43 Manager
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Daily kitchen preparation & inventory minimization terminal • Thai Spice Cuisine
          </p>
        </div>

        {/* Live Operational Clock */}
        <LiveClockBadge />
      </div>

      {/* Hero: Today's AI Recommendation Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(5, 150, 105, 0.06))',
        border: '1px solid rgba(16, 185, 129, 0.35)',
        borderRadius: 20,
        padding: '30px 36px',
        marginBottom: 24,
        boxShadow: '0 15px 35px rgba(0, 0, 0, 0.4)',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontSize: 14, fontWeight: 700 }}>
            <Sparkles size={18} /> 🎯 Today's AI Recommendation (Newsvendor CR=0.75)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {todayOutcome ? (
              <span style={{ fontSize: 12, background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '4px 12px', borderRadius: 999, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={13} /> Actuals Logged Today ({todayOutcome.actual_prep_kg} kg)
              </span>
            ) : (
              <span style={{ fontSize: 12, background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b', padding: '4px 12px', borderRadius: 999, fontWeight: 700 }}>
                ⏳ Kitchen Prep In Progress
              </span>
            )}
            <div style={{ fontSize: 12, background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', padding: '4px 12px', borderRadius: 999, fontWeight: 700 }}>
              Target Margin: {profitMargin}%
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 20, marginBottom: 12 }}>
          <div style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 900, color: '#ffffff', letterSpacing: '-1px' }}>
            Prepare <span style={{ color: '#34d399' }}>{prepKg} kg</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#60a5fa' }}>
            Expected Sold: {soldKg} kg
          </div>
        </div>

        {/* Operational & Financial Ledger Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, fontSize: 14, color: '#cbd5e1', marginBottom: 24 }}>
          <div>
            Expected Waste: <strong style={{ color: '#f87171' }}>{wasteKg} kg ({wastePct}%)</strong>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            Projected Revenue: <strong style={{ color: '#34d399' }}>${projectedRevenue.toLocaleString()}</strong>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            Food Cost (COGS): <strong style={{ color: '#f59e0b' }}>${projectedFoodCost.toLocaleString()}</strong>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            Projected Shift Profit: <strong style={{ color: '#38bdf8' }}>${projectedProfit.toLocaleString()}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <button
            onClick={() => navigate('/restaurant/forecast')}
            style={{
              padding: '10px 22px',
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
            Launch Forecast Studio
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
            Record Shift Outcome
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#34d399' }}>{prepKg} kg</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Target Prep Today</div>
        </div>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#38bdf8' }}>${projectedProfit.toLocaleString()}</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Est. Net Profit Today</div>
        </div>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#60a5fa' }}>8.1 kg</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Forecast MAE</div>
        </div>
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#34d399' }}>84.6%</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Forecast Accuracy</div>
        </div>
      </div>

      {/* Row: Visualizations of Sold vs Waste & Profit */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 380px', gap: 20, marginBottom: 24 }}>
        {/* Daily Food Sold, Wasted & Gross Profit Chart */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Daily Sold (kg) vs Profit ($) (Last 30 Days)
              </h3>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>Tracking physical conversion into restaurant earnings</span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={() => setMetricTab('financial')}
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: metricTab === 'financial' ? '#3b82f6' : 'rgba(255,255,255,0.06)',
                  color: metricTab === 'financial' ? '#fff' : '#94a3b8',
                }}
              >
                Profit ($)
              </button>
              <button
                onClick={() => setMetricTab('mass')}
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: metricTab === 'mass' ? '#10b981' : 'rgba(255,255,255,0.06)',
                  color: metricTab === 'mass' ? '#fff' : '#94a3b8',
                }}
              >
                Sold vs Waste (kg)
              </button>
            </div>
          </div>

          <div style={{ height: 230, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              {metricTab === 'financial' ? (
                <LineChart data={dynamicFinancialChart}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} interval={5} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `$${val}`} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                    formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Revenue ($)" dot={false} />
                  <Line type="monotone" dataKey="profit" stroke="#34d399" strokeWidth={2.5} name="Gross Profit ($)" dot={false} />
                  <Line type="monotone" dataKey="wasteLoss" stroke="#ef4444" strokeWidth={1.5} name="Waste Loss ($)" dot={false} />
                </LineChart>
              ) : (
                <BarChart data={dynamicFinancialChart}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} interval={5} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[0, 480]} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                    formatter={(val: any) => [`${val} kg`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="soldKg" fill="#38bdf8" name="Food Sold (kg)" />
                  <Bar dataKey="wastedKg" fill="#f87171" name="Food Wasted (kg)" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Store Alerts */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>
            🔔 Kitchen Alerts
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 14, background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f59e0b', fontWeight: 600, fontSize: 13 }}>
                <AlertTriangle size={16} /> Operational Alert: Weekend volume
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4 }}>
                Weekend Thai dining volume spike. Use AI recommendation to avoid overproduction loss.
              </div>
            </div>

            <div style={{ padding: 14, background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#60a5fa', fontWeight: 600, fontSize: 13 }}>
                <Info size={16} /> Continuous Learning Active
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4 }}>
                Each daily outcome recorded updates Newsvendor quantile calibration for Store #43.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row: This Week Calendar Tracker */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>
          This Week Kitchen Preparation Status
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
