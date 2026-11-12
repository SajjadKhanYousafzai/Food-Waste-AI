import { useQuery } from '@tanstack/react-query'
import {
  LayoutDashboard, UtensilsCrossed, Package, Brain, ShoppingCart,
  TrendingDown, TrendingUp, Activity, Wifi, WifiOff,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { mlApi } from '../lib/api'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from 'recharts'

import { dataStore } from '../lib/dataStore'

const tooltipStyle = {
  backgroundColor: 'rgba(8,15,30,0.95)',
  border: '1px solid rgba(99,102,241,0.3)',
  borderRadius: '10px',
  color: '#f1f5f9',
  fontSize: '13px',
}

const CustomWasteTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div style={{
        backgroundColor: 'rgba(8, 15, 30, 0.95)',
        border: '1px solid rgba(99, 102, 241, 0.35)',
        borderRadius: '10px',
        padding: '12px 16px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.6), 0 0 15px rgba(99, 102, 241, 0.2)',
        backdropFilter: 'blur(10px)',
        minWidth: '170px',
        pointerEvents: 'none',
      }}>
        <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '13px', marginBottom: '2px' }}>
          {data.displayDate}
        </div>
        {data.branch && (
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px' }}>
            {data.branch}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', margin: '4px 0' }}>
          <span style={{ color: '#22d3ee', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22d3ee', display: 'inline-block' }} />
            Sold:
          </span>
          <span style={{ color: '#22d3ee', fontWeight: 700, fontSize: '12px' }}>{data.sold} kg</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', margin: '4px 0' }}>
          <span style={{ color: '#a78bfa', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#a78bfa', display: 'inline-block' }} />
            Waste:
          </span>
          <span style={{ color: '#a78bfa', fontWeight: 700, fontSize: '12px' }}>{data.waste} kg</span>
        </div>
        <div style={{
          marginTop: '6px',
          paddingTop: '6px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '11px',
          color: '#fbbf24',
        }}>
          <span>Waste Ratio:</span>
          <span style={{ fontWeight: 700 }}>{data.wasteRate}%</span>
        </div>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const { data: restaurants } = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => dataStore.getRestaurants(),
  })
  const { data: inventory } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => dataStore.getInventory(),
  })
  const { data: predictions } = useQuery({
    queryKey: ['predictions'],
    queryFn: () => dataStore.getPredictions(),
  })
  const { data: orders } = useQuery({
    queryKey: ['orders'],
    queryFn: () => dataStore.getOrders(),
  })
  const { data: apiHealth } = useQuery({
    queryKey: ['apiHealth'],
    queryFn: () => mlApi.health(),
    retry: 1,
  })
  const { data: metrics } = useQuery({
    queryKey: ['metrics'],
    queryFn: () => mlApi.getMetrics(),
  })

  const restCount  = restaurants?.length ?? 0
  const invCount   = inventory?.length ?? 0
  const predCount  = predictions?.length ?? 0
  const ordersList = orders ?? []
  const rawMetrics: any = (metrics as any)?.data ?? metrics
  const metricsList: any[] = Array.isArray(rawMetrics)
    ? rawMetrics
    : (Array.isArray(rawMetrics?.results) ? rawMetrics.results : [])

  const totalWaste    = ordersList.reduce((s: any, o: any) => s + (o.food_waste_kg ?? 0), 0)
  const avgWaste      = ordersList.length ? (totalWaste / ordersList.length).toFixed(2) : '0'
  const apiUp         = !!apiHealth?.data

  // Chart data: last 10 orders food waste trend with distinct points and branch info
  const recentOrders = ordersList.slice(0, 10).reverse()
  const wasteChartData = recentOrders.map((o: any, i: number) => {
    const rest = restaurants?.find((r: any) => r.id === o.restaurant_id)
    const branchName = rest?.name || o.restaurants?.name || `Branch #${i + 1}`
    const branchShort = branchName.split('—')[0].trim()

    let displayDate = o.date || `Order #${i + 1}`
    let dateOnly = `Day ${i + 1}`
    if (o.date) {
      const parts = o.date.split('-')
      if (parts.length === 3) {
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
        const m = parseInt(parts[1], 10) - 1
        dateOnly = `${months[m] || parts[1]} ${parts[2]}`
        displayDate = `${dateOnly}, ${parts[0]}`
      } else {
        dateOnly = o.date.slice(5)
      }
    }

    // Check if multiple points share this same date
    const sameDateCount = recentOrders.filter((x: any) => x.date === o.date).length
    const uniqueLabel = sameDateCount > 1 ? `${dateOnly} (${branchShort})` : dateOnly

    const waste = +(o.food_waste_kg ?? 0).toFixed(2)
    const sold = +(o.food_sold_kg ?? 0).toFixed(2)
    const total = sold + waste
    const wasteRate = total > 0 ? ((waste / total) * 100).toFixed(1) : '0'

    return {
      chartKey: `order_pt_${i}_${o.id || i}`,
      shortLabel: uniqueLabel,
      displayDate,
      branch: branchName,
      branchShort,
      waste,
      sold,
      wasteRate,
    }
  })

  // Model metrics bar chart
  const modelChartData = metricsList.map((m: any) => ({
    model: (m.Model ?? m.model ?? '').replace(' ', '\n'),
    r2: +((m['R2 Score'] ?? m.r2 ?? 0) * 100).toFixed(1),
    mae: +(m.MAE ?? m.mae ?? 0).toFixed(2),
  }))

  return (
    <div className="page-content">
      <div className="topbar">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Dashboard</h1>
          <p>Restaurant Food Waste Intelligence Overview</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {apiUp
            ? <><Wifi style={{ color: 'var(--green-400)', width: 16 }} /><span className="badge badge-green">ML API Online</span></>
            : <><WifiOff style={{ color: 'var(--red-400)', width: 16 }} /><span className="badge badge-red">ML API Offline</span></>
          }
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon purple"><UtensilsCrossed /></div>
          <div className="stat-label">Restaurants</div>
          <div className="stat-value">{restCount}</div>
          <div className="stat-sub">Active locations</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan"><Package /></div>
          <div className="stat-label">Inventory Items</div>
          <div className="stat-value">{invCount}</div>
          <div className="stat-sub">In stock records</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><TrendingDown /></div>
          <div className="stat-label">Avg Food Waste</div>
          <div className="stat-value">{avgWaste}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>kg</span></div>
          <div className="stat-sub">Per recent order</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><Brain /></div>
          <div className="stat-label">Predictions Made</div>
          <div className="stat-value">{predCount}</div>
          <div className="stat-sub">ML predictions saved</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Food Waste Trend */}
        <div className="glass-card">
          <div className="section-title"><TrendingDown style={{ width: 18 }} /> Food Waste Trend</div>
          {wasteChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={wasteChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.12)" />
                <XAxis 
                  dataKey="shortLabel" 
                  stroke="#475569" 
                  tick={{ fontSize: 11, fill: '#94a3b8' }} 
                />
                <YAxis stroke="#475569" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ stroke: 'rgba(255, 255, 255, 0.25)', strokeWidth: 1.5 }} 
                  content={<CustomWasteTooltip />} 
                />
                <Line 
                  type="monotone" 
                  dataKey="sold" 
                  stroke="#22d3ee" 
                  strokeWidth={2.5} 
                  dot={{ fill: '#22d3ee', r: 3.5 }} 
                  activeDot={{ fill: '#22d3ee', stroke: '#fff', strokeWidth: 2, r: 6 }} 
                  name="Sold (kg)" 
                />
                <Line 
                  type="monotone" 
                  dataKey="waste" 
                  stroke="#a78bfa" 
                  strokeWidth={2.5} 
                  dot={{ fill: '#a78bfa', r: 3.5 }} 
                  activeDot={{ fill: '#a78bfa', stroke: '#fff', strokeWidth: 2, r: 6 }} 
                  name="Waste (kg)" 
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <ShoppingCart />
              <p>No order data yet. Add orders to see trends.</p>
            </div>
          )}
        </div>

        {/* Model Performance */}
        <div className="glass-card">
          <div className="section-title"><Activity style={{ width: 18 }} /> ML Model R² Scores (%)</div>
          {modelChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={modelChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" horizontal={false} />
                <XAxis type="number" stroke="#475569" tick={{ fontSize: 11 }} domain={[0, 100]} />
                <YAxis type="category" dataKey="model" stroke="#475569" tick={{ fontSize: 10 }} width={90} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, 'R²']} />
                <Bar dataKey="r2" fill="url(#barGrad)" radius={[0, 4, 4, 0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <Brain />
              <p>ML API offline or no metrics available.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Predictions */}
      <div className="glass-card">
        <div className="section-title"><Brain style={{ width: 18 }} /> Recent Predictions</div>
        {predictions && predictions.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Restaurant ID</th>
                <th>Model</th>
                <th>Predicted Waste</th>
                <th>Assessment</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((p: any) => (
                <tr key={p.id}>
                  <td>{p.date || p.created_at?.slice(0, 10)}</td>
                  <td><span className="badge badge-blue">{p.restaurant_id}</span></td>
                  <td>{p.model_used}</td>
                  <td><strong style={{ color: 'var(--amber-400)' }}>{p.predicted_waste_kg?.toFixed(2)} kg</strong></td>
                  <td>
                    <span className={`badge ${p.predicted_waste_kg < 10 ? 'badge-green' : p.predicted_waste_kg < 20 ? 'badge-amber' : 'badge-red'}`}>
                      {p.assessment || (p.predicted_waste_kg < 10 ? 'Low' : p.predicted_waste_kg < 20 ? 'Moderate' : 'High')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <Brain />
            <h3>No predictions yet</h3>
            <p>Go to Predictions to run your first ML prediction</p>
          </div>
        )}
      </div>
    </div>
  )
}
