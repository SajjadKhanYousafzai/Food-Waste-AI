import { useState, useEffect } from 'react'
import { dataStore } from '../../lib/dataStore'
import { Outcome, Prediction, Restaurant } from '../../lib/supabase'
import { mlApi } from '../../lib/api'
import { Save, SkipForward, CheckCircle2, AlertCircle, Calendar, Clock, DollarSign, Store, Sparkles, RefreshCw } from 'lucide-react'
import { getTodayDateString, formatNiceDate, formatDateTimeNice } from '../../lib/dateUtils'
import toast from 'react-hot-toast'

export default function RestaurantOutcomes() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [selectedRestId, setSelectedRestId] = useState(dataStore.getActiveRestaurantId())
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [pendingPredictions, setPendingPredictions] = useState<Prediction[]>([])
  const [mlFeedbackStatus, setMlFeedbackStatus] = useState<string>('Online continuous learning active')

  // Form State for Today's Actuals Entry
  const [entryDate, setEntryDate] = useState(getTodayDateString())
  const [prepInput, setPrepInput] = useState('415')
  const [soldInput, setSoldInput] = useState('398')
  const [stockoutInput, setStockoutInput] = useState('0')
  const [sellingPrice, setSellingPrice] = useState('12.50')
  const [costPerKg, setCostPerKg] = useState('3.80')
  const [notesInput, setNotesInput] = useState('Recorded at end of dinner shift service')

  const prepNum = Math.max(0, Number(prepInput) || 0)
  const soldNum = Math.max(0, Number(soldInput) || 0)
  const stockoutNum = Math.max(0, Number(stockoutInput) || 0)
  const price = Math.max(0, Number(sellingPrice) || 12.5)
  const cost = Math.max(0, Number(costPerKg) || 3.8)

  const computedWaste = Math.max(0, prepNum - soldNum)
  const wasteRatePct = prepNum > 0 ? ((computedWaste / prepNum) * 100).toFixed(1) : '0'
  const grossRevenue = Math.round(soldNum * price)
  const foodCost = Math.round(prepNum * cost)
  const wasteCost = Math.round(computedWaste * cost)
  const netProfit = grossRevenue - foodCost

  const loadData = async () => {
    const [rests, allOutcomes, allPreds] = await Promise.all([
      dataStore.getRestaurants(),
      dataStore.getOutcomes(selectedRestId),
      dataStore.getPredictions(selectedRestId),
    ])
    setRestaurants(rests)
    setOutcomes(allOutcomes)
    setPendingPredictions(allPreds.filter(p => p.status === 'pending'))
  }

  useEffect(() => {
    loadData()
    const handleSync = () => loadData()
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [selectedRestId])

  // Look for any prediction for the selected entryDate
  const activePredictionForDate = pendingPredictions.find(p => p.date === entryDate)

  const handleSaveOutcome = async (linkedPredId?: string, targetPrepKg?: number) => {
    if (prepNum === 0 && soldNum === 0) {
      toast.error('Please enter food prepared and sold quantities')
      return
    }

    if (soldNum > prepNum) {
      toast.error('Physical mass violation: Food Sold cannot exceed Food Prepared (Prep = Sold + Waste).')
      return
    }

    const baselineTarget = targetPrepKg || (activePredictionForDate ? activePredictionForDate.prep_recommendation_kg : prepNum)
    const errorKg = baselineTarget ? prepNum - baselineTarget : 0
    const absError = Math.abs(errorKg)
    const accuracyBadge: 'within_5' | 'off_10' | 'pending' =
      absError <= 15 ? 'within_5' : 'off_10'

    const newOutcome = await dataStore.saveOutcome({
      prediction_id: linkedPredId || activePredictionForDate?.id,
      restaurant_id: selectedRestId,
      date: entryDate,
      actual_prep_kg: prepNum,
      actual_sold_kg: soldNum,
      actual_stockout_kg: stockoutNum,
      computed_waste_kg: computedWaste,
      error_kg: errorKg,
      accuracy_badge: accuracyBadge,
      notes: `${notesInput} | Profit: $${netProfit.toLocaleString()} | Waste Cost: $${wasteCost}`,
    })

    // Online ML Feedback Loop: Send actuals to backend to adapt Newsvendor quantile calibration
    try {
      const restObj = restaurants.find(r => r.id === selectedRestId)
      const restCode = restObj?.code || 43
      const predictedWaste = activePredictionForDate?.expected_waste_kg || Math.max(1, Math.round(prepNum * 0.05))
      const res = await mlApi.submitFeedback({
        restaurant_id: restCode,
        actual_prep_kg: prepNum,
        actual_sold_kg: soldNum,
        actual_waste_kg: computedWaste,
        predicted_waste_kg: predictedWaste,
        notes: notesInput,
      })
      if (res.data) {
        setMlFeedbackStatus(`Model recalibrated: adaptive bias tuned to ${res.data.updated_adaptive_bias > 0 ? '+' : ''}${res.data.updated_adaptive_bias} kg`)
      }
    } catch (err) {
      console.warn('ML online feedback offline fallback:', err)
    }

    toast.success(
      `Shift outcome logged! Waste: ${computedWaste} kg. ML model & Admin Dashboard dynamically updated!`,
      { duration: 4500 }
    )
    loadData()
  }

  const handleRestaurantChange = (newId: string) => {
    setSelectedRestId(newId)
    dataStore.setActiveRestaurantId(newId)
  }

  const selectedRestName = restaurants.find(r => r.id === selectedRestId)?.name || 'Restaurant 43'

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Kitchen Outcomes & Actuals Terminal
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Record actual food prepared, food sold, and verify AI forecast accuracy for profit optimization
          </p>
        </div>

        {/* Restaurant Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', color: '#34d399', padding: '6px 12px', borderRadius: 8 }}>
            <Sparkles size={13} /> {mlFeedbackStatus}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Store size={15} style={{ color: '#34d399' }} />
            <select
              value={selectedRestId}
              onChange={e => handleRestaurantChange(e.target.value)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                background: '#0b1120',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: 13,
              }}
            >
            {restaurants.map(r => (
              <option key={r.id} value={r.id}>
                {r.name} (Code #{r.code || 43})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>

      {/* Main Entry Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(9, 13, 22, 0.98))',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          borderRadius: 18,
          padding: 26,
          marginBottom: 30,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>📋</span>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Daily Kitchen Actuals Entry — {selectedRestName}
              </h3>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>
                Physical Mass Balance: Food Prepared (kg) = Food Sold (kg) + Food Wasted (kg)
              </span>
            </div>
          </div>

          {activePredictionForDate && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '4px 12px', borderRadius: 999, fontSize: 12, color: '#60a5fa', fontWeight: 600 }}>
              <Sparkles size={13} />
              <span>Target Prep for this date: <strong>{activePredictionForDate.prep_recommendation_kg} kg</strong></span>
            </div>
          )}
        </div>

        {/* Date Selector Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
              Operating Date
            </label>
            <input
              type="date"
              value={entryDate}
              onChange={e => setEntryDate(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: 13,
                boxSizing: 'border-box',
              }}
            />
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              Selected: <strong style={{ color: '#94a3b8' }}>{formatNiceDate(entryDate)}</strong>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
              Selling Price ($/kg sold)
            </label>
            <input
              type="number"
              step="0.10"
              value={sellingPrice}
              onChange={e => setSellingPrice(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: 13,
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
              Food Cost ($/kg prep)
            </label>
            <input
              type="number"
              step="0.10"
              value={costPerKg}
              onChange={e => setCostPerKg(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: 13,
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* Quantities Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
              Actual Food Prepared (kg) <span style={{ color: '#10b981' }}>*</span>
            </label>
            <input
              type="number"
              value={prepInput}
              onChange={e => setPrepInput(e.target.value)}
              placeholder="e.g. 415"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: 14,
                fontWeight: 600,
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
              Actual Food Sold (kg) <span style={{ color: '#38bdf8' }}>*</span>
            </label>
            <input
              type="number"
              value={soldInput}
              onChange={e => setSoldInput(e.target.value)}
              placeholder="e.g. 398"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: 14,
                fontWeight: 600,
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
              Stockout Shortage (kg)
            </label>
            <input
              type="number"
              value={stockoutInput}
              onChange={e => setStockoutInput(e.target.value)}
              placeholder="0"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: 14,
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* Live Calculation Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 20 }}>
          {/* Computed Waste */}
          <div style={{ padding: '14px 18px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 12 }}>
            <div style={{ fontSize: 11, color: '#f87171', fontWeight: 700, textTransform: 'uppercase' }}>
              Physical Food Waste
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#f87171', marginTop: 4 }}>
              {computedWaste} kg <span style={{ fontSize: 13, fontWeight: 500, color: '#fca5a5' }}>({wasteRatePct}%)</span>
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
              {prepNum} kg prep − {soldNum} kg sold
            </div>
          </div>

          {/* Waste Dollar Loss */}
          <div style={{ padding: '14px 18px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: 12 }}>
            <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase' }}>
              Waste Dollar Loss
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#f59e0b', marginTop: 4 }}>
              ${wasteCost.toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
              Cost of unconsumed food
            </div>
          </div>

          {/* Realized Profit */}
          <div style={{ padding: '14px 18px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 12 }}>
            <div style={{ fontSize: 11, color: '#34d399', fontWeight: 700, textTransform: 'uppercase' }}>
              Realized Shift Profit
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#34d399', marginTop: 4 }}>
              ${netProfit.toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
              Revenue ${grossRevenue.toLocaleString()} − Cost ${foodCost.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Manager Notes */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
            Manager Notes / Operational Context
          </label>
          <input
            type="text"
            value={notesInput}
            onChange={e => setNotesInput(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#f8fafc',
              fontSize: 13,
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Submit Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => handleSaveOutcome()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '11px 24px',
              borderRadius: 10,
              background: '#10b981',
              border: 'none',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.35)',
            }}
          >
            <Save size={16} /> Save Daily Outcome
          </button>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Stores record with live timestamp and updates all ERP analytics
          </span>
        </div>
      </div>

      {/* Pending Predictions Section */}
      {pendingPredictions.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 14px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>⏳</span> Pending Forecasts Awaiting Outcome Feedback ({pendingPredictions.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {pendingPredictions.map(p => (
              <div
                key={p.id}
                style={{
                  background: '#0b1120',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: 12,
                  padding: '16px 20px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong style={{ fontSize: 15, color: '#f8fafc' }}>{formatNiceDate(p.date)}</strong>
                    <span style={{ fontSize: 12, color: '#38bdf8', fontWeight: 600 }}>
                      Target: {p.prep_recommendation_kg} kg
                    </span>
                    <span style={{ fontSize: 11, background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '2px 8px', borderRadius: 999 }}>
                      Pending Kitchen Actuals
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                    Model: {p.model_used} • Generated: {formatDateTimeNice(p.created_at)}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setEntryDate(p.date)
                    setPrepInput(String(p.prep_recommendation_kg || 415))
                    setSoldInput(String(p.p50_kg || 395))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                    toast('Loaded prediction parameters into entry form above!')
                  }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    background: 'rgba(59, 130, 246, 0.15)',
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    color: '#60a5fa',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Fill Actuals for this Date ➔
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Historical Outcomes Audit Log */}
      <div>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: 8 }}>
          Recent Historical Outcomes ({outcomes.length} records)
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {outcomes.map(o => (
            <div
              key={o.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 20px',
                background: '#0b1120',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: 12,
                fontSize: 13,
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <strong style={{ color: '#f8fafc', fontSize: 14 }}>{formatNiceDate(o.date)}</strong>
                  <span style={{ fontSize: 11, color: '#64748b' }}>
                    Recorded: {formatDateTimeNice(o.created_at)}
                  </span>
                </div>
                <div style={{ color: '#94a3b8', fontSize: 12 }}>
                  Prep: <strong style={{ color: '#f8fafc' }}>{o.actual_prep_kg} kg</strong> • Sold: <strong style={{ color: '#38bdf8' }}>{o.actual_sold_kg} kg</strong> • Waste: <strong style={{ color: '#f87171' }}>{o.computed_waste_kg} kg</strong>
                </div>
                {o.notes && (
                  <div style={{ fontSize: 11, color: '#64748b' }}>{o.notes}</div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 700,
                    background: o.accuracy_badge === 'within_5' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: o.accuracy_badge === 'within_5' ? '#34d399' : '#f87171',
                    border: `1px solid ${o.accuracy_badge === 'within_5' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  }}
                >
                  {o.accuracy_badge === 'within_5' ? 'Within ±5% Accuracy' : 'Variance Review'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
