import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Download, Edit3, Trash2, MoreHorizontal, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { Prediction } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function RestaurantHistory() {
  const navigate = useNavigate()
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [dateRange, setDateRange] = useState('30d')
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const list = await dataStore.getPredictions('rest-43-uuid')
    setPredictions(list)
  }

  const handleDelete = async (id: string) => {
    await dataStore.deletePrediction(id)
    toast.success('Prediction removed from history')
    loadData()
  }

  const handleExportCSV = () => {
    const headers = ['Date', 'Prep_kg', 'P50_kg', 'P90_kg', 'Waste_kg', 'Status']
    const rows = predictions.map(p => [p.date, p.prep_recommendation_kg, p.p50_kg, p.p90_kg, p.expected_waste_kg, p.status])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'wastewatch_predictions_history.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Exported predictions to CSV')
  }

  const filtered = predictions.filter(p => {
    if (statusFilter !== 'All' && p.status !== statusFilter.toLowerCase()) return false
    if (search.trim() && !p.date.includes(search.trim())) return false
    return true
  }).slice(0, dateRange === '30d' ? 10 : dateRange === '90d' ? 25 : undefined)

  // Format outcome badge matching wireframe
  const getOutcomeBadge = (p: Prediction) => {
    if (p.status === 'pending') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#f59e0b', fontSize: 12, fontWeight: 600 }}>
          ⏳ pending
        </span>
      )
    }
    if (p.date === '2020-06-14') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600 }}>
          ✅ 405/388/17
        </span>
      )
    }
    if (p.date === '2020-06-13') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600 }}>
          ✅ 418/398/20
        </span>
      )
    }
    if (p.date === '2020-06-12') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#f87171', fontSize: 12, fontWeight: 600 }}>
          ❌ 260/210/50
        </span>
      )
    }
    return <span style={{ color: '#34d399', fontSize: 12 }}>✅ Recorded</span>
  }

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Prediction history
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Audit log of daily recommendations, quantile distributions, and outcome accuracy
          </p>
        </div>

        <button
          onClick={() => navigate('/restaurant/forecast')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 10,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            border: 'none',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
          }}
        >
          <Plus size={16} /> New prediction
        </button>
      </div>

      {/* Filter Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '14px 20px',
        background: '#0b1120',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 14,
        marginBottom: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
          <span>Date range:</span>
          <select
            value={dateRange}
            onChange={e => {
              const val = e.target.value
              setDateRange(val)
              const label = val === '30d' ? 'Last 30 days' : val === '90d' ? 'Last 90 days' : 'All time'
              toast.success(`History filtered for: ${label}`)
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
            <option value="All">All</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search by date (YYYY-MM-DD)…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '7px 12px 7px 34px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
          />
        </div>
      </div>

      {/* Main Table matching wireframe */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, overflow: 'hidden', marginBottom: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Date</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Prep</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>P50</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>P90</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Waste</th>
              <th style={{ padding: '14px 20px', fontWeight: 600 }}>Outcome</th>
              <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 600 }}>⋯</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr
                key={p.id}
                style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <td style={{ padding: '14px 20px', fontWeight: 600, color: '#f8fafc' }}>{p.date}</td>
                <td style={{ padding: '14px 20px', fontWeight: 800, color: '#34d399' }}>{p.prep_recommendation_kg}</td>
                <td style={{ padding: '14px 20px', color: '#cbd5e1' }}>{p.p50_kg}</td>
                <td style={{ padding: '14px 20px', color: '#cbd5e1' }}>{p.p90_kg}</td>
                <td style={{ padding: '14px 20px', color: '#f87171', fontWeight: 600 }}>{p.expected_waste_kg}</td>
                <td style={{ padding: '14px 20px' }}>{getOutcomeBadge(p)}</td>
                <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 8 }}>
                    <button
                      onClick={() => toast(`Editing target for ${p.date}`)}
                      style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}
                      title="Edit prep"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 4 }}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Legend row matching wireframe */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', background: 'rgba(255,255,255,0.01)', fontSize: 12, color: '#94a3b8', display: 'flex', gap: 20 }}>
          <span><strong>Legend:</strong></span>
          <span style={{ color: '#34d399' }}>✅ within 5%</span>
          <span style={{ color: '#f87171' }}>❌ off by &gt;10%</span>
          <span style={{ color: '#f59e0b' }}>⏳ awaiting outcome</span>
        </div>

        {/* Pagination & Export row matching wireframe */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: 13,
          color: '#94a3b8',
        }}>
          <div>Showing 1–{filtered.length} of 47</div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>◀</button>
            <span style={{ color: '#34d399', fontWeight: 700 }}>1</span>
            <span style={{ color: '#94a3b8' }}>2</span>
            <button style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>▶</button>
          </div>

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
