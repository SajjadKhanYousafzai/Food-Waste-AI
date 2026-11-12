import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Download, Edit3, Trash2, CheckCircle2, AlertCircle, Clock, Calendar, Store, ArrowRight } from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { Prediction, Outcome, Restaurant } from '../../lib/supabase'
import { formatNiceDate, formatDateTimeNice } from '../../lib/dateUtils'
import toast from 'react-hot-toast'

export default function RestaurantHistory() {
  const navigate = useNavigate()
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [selectedRestId, setSelectedRestId] = useState(dataStore.getActiveRestaurantId())
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [dateRange, setDateRange] = useState('30d')
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')

  const loadData = async () => {
    const active = dataStore.getActiveRestaurantId()
    const [rests, predList, outcomeList] = await Promise.all([
      dataStore.getRestaurants(),
      dataStore.getPredictions(active),
      dataStore.getOutcomes(active),
    ])
    setRestaurants(rests)
    setPredictions(predList)
    setOutcomes(outcomeList)
  }

  useEffect(() => {
    loadData()
    const handleSync = () => {
      const active = dataStore.getActiveRestaurantId()
      setSelectedRestId(active)
      loadData()
    }
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [selectedRestId])

  const handleDelete = async (id: string) => {
    await dataStore.deletePrediction(id)
    toast.success('Prediction removed from history')
    loadData()
  }

  const handleExportCSV = () => {
    const headers = ['Date', 'Recorded_Timestamp', 'Prep_kg', 'P50_kg', 'P90_kg', 'Expected_Waste_kg', 'Status', 'Notes']
    const rows = predictions.map(p => [
      p.date,
      p.created_at || '',
      p.prep_recommendation_kg,
      p.p50_kg,
      p.p90_kg,
      p.expected_waste_kg,
      p.status,
      `"${(p.notes || '').replace(/"/g, '""')}"`,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `wastewatch_predictions_${selectedRestId}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Exported predictions to CSV')
  }

  const filtered = predictions
    .filter(p => {
      if (statusFilter !== 'All' && p.status !== statusFilter.toLowerCase()) return false
      if (search.trim()) {
        const query = search.trim().toLowerCase()
        const matchesDate = p.date.toLowerCase().includes(query)
        const matchesNotes = (p.notes || '').toLowerCase().includes(query)
        if (!matchesDate && !matchesNotes) return false
      }
      return true
    })
    .slice(0, dateRange === '30d' ? 15 : dateRange === '90d' ? 35 : undefined)

  // Dynamically resolve outcome from real recorded data
  const getOutcomeBadge = (p: Prediction) => {
    const matchingOutcome = outcomes.find(o => o.date === p.date)

    if (matchingOutcome) {
      const isGood = matchingOutcome.accuracy_badge === 'within_5' || Math.abs(matchingOutcome.error_kg) <= 15
      return (
        <span
          title={`Actual Prep: ${matchingOutcome.actual_prep_kg} kg | Sold: ${matchingOutcome.actual_sold_kg} kg | Waste: ${matchingOutcome.computed_waste_kg} kg`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 8px',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            background: isGood ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            color: isGood ? '#34d399' : '#f87171',
            border: `1px solid ${isGood ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`,
          }}
        >
          <span>{isGood ? '✅' : '⚠️'}</span>
          <span>{matchingOutcome.actual_prep_kg}/{matchingOutcome.actual_sold_kg}/{matchingOutcome.computed_waste_kg} kg</span>
        </span>
      )
    }

    if (p.status === 'pending') {
      return (
        <button
          onClick={() => navigate('/restaurant/outcomes')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 8px',
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 600,
            background: 'rgba(245, 158, 11, 0.12)',
            color: '#f59e0b',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            cursor: 'pointer',
          }}
        >
          ⏳ Pending • Record Actuals ➔
        </button>
      )
    }

    return (
      <span style={{ color: '#34d399', fontSize: 12, fontWeight: 600 }}>
        ✓ Completed
      </span>
    )
  }

  const selectedRestName = restaurants.find(r => r.id === selectedRestId)?.name || 'Restaurant 43'

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Prediction & Operations History
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Audit log of daily recommendations, timestamps, quantile distributions, and kitchen actuals
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Branch Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#0b1120', padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }}>
            <Store size={14} style={{ color: '#34d399' }} />
            <select
              value={selectedRestId}
              onChange={e => {
                setSelectedRestId(e.target.value)
                dataStore.setActiveRestaurantId(e.target.value)
              }}
              style={{ background: 'transparent', border: 'none', color: '#f8fafc', fontSize: 13, outline: 'none' }}
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id} style={{ background: '#0b1120', color: '#fff' }}>
                  {r.name} (#{r.code || 43})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => navigate('/restaurant/forecast')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 18px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              border: 'none',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
            }}
          >
            <Plus size={16} /> New Forecast
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 16,
        padding: '14px 20px',
        background: '#0b1120',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 12,
        marginBottom: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>Period:</span>
          <select
            value={dateRange}
            onChange={e => {
              setDateRange(e.target.value)
              toast(`History view adjusted to: ${e.target.value}`)
            }}
            style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13 }}
          >
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>Status:</span>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13 }}
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed (Recorded)</option>
            <option value="Pending">Pending Actuals</option>
          </select>
        </div>

        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search by date or notes…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '7px 12px 7px 34px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
          />
        </div>
      </div>

      {/* Main Table */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, overflow: 'hidden', marginBottom: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Operating Date</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Created Timestamp</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Prep Target</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>P50 Demand</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>P90 Tail</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Exp. Waste</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Actuals (Prep / Sold / Waste)</th>
              <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 600 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
                  No predictions found matching your filter criteria.
                </td>
              </tr>
            ) : (
              filtered.map((p, idx) => (
                <tr
                  key={`${p.id}_${idx}`}
                  style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '14px 20px', fontWeight: 700, color: '#f8fafc' }}>
                    <div>{formatNiceDate(p.date)}</div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 400 }}>{p.date}</div>
                  </td>
                  <td style={{ padding: '14px 20px', color: '#94a3b8', fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} style={{ color: '#38bdf8' }} />
                      <span>{formatDateTimeNice(p.created_at)}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 800, color: '#34d399' }}>
                    {p.prep_recommendation_kg} kg
                  </td>
                  <td style={{ padding: '14px 20px', color: '#cbd5e1' }}>
                    {p.p50_kg} kg
                  </td>
                  <td style={{ padding: '14px 20px', color: '#cbd5e1' }}>
                    {p.p90_kg} kg
                  </td>
                  <td style={{ padding: '14px 20px', color: '#f87171', fontWeight: 600 }}>
                    {p.expected_waste_kg} kg
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {getOutcomeBadge(p)}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8 }}>
                      <button
                        onClick={() => handleDelete(p.id)}
                        style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 4 }}
                        title="Delete prediction"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Legend row */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', background: 'rgba(255,255,255,0.01)', fontSize: 12, color: '#94a3b8', display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          <span><strong>Legend:</strong></span>
          <span style={{ color: '#34d399' }}>✅ within ±5% of prep</span>
          <span style={{ color: '#f87171' }}>⚠️ high variance</span>
          <span style={{ color: '#f59e0b' }}>⏳ awaiting kitchen outcome feedback</span>
        </div>

        {/* Pagination & Export row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: 13,
          color: '#94a3b8',
        }}>
          <div>Showing {filtered.length} of {predictions.length} records for {selectedRestName}</div>

          <button
            onClick={handleExportCSV}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 8,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#f8fafc',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>
    </div>
  )
}
