import { useQuery } from '@tanstack/react-query'
import { TrendingUp, TrendingDown, BarChart2, Activity } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { api, mlApi } from '../lib/api'
import { dataStore } from '../lib/dataStore'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts'

const COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

const tooltipStyle = {
  backgroundColor: 'rgba(8,15,30,0.95)',
  border: '1px solid rgba(99,102,241,0.3)',
  borderRadius: '10px',
  color: '#f1f5f9',
  fontSize: '13px',
}

export default function Analytics() {
  const { data: orders } = useQuery({
    queryKey: ['orders'],
    queryFn: () => dataStore.getOrders(),
  })
  const { data: metrics } = useQuery({
    queryKey: ['metrics'],
    queryFn: () => mlApi.getMetrics(),
    retry: 1,
  })
  const { data: _cvData } = useQuery({
    queryKey: ['cv'],
    queryFn: () => api.get('/metrics/cv'),
    retry: 1,
  })

  const orderList = orders ?? []
  const rawMetrics: any = (metrics as any)?.data ?? metrics
  const metricList: any[] = Array.isArray(rawMetrics)
    ? rawMetrics
    : (Array.isArray(rawMetrics?.results) ? rawMetrics.results : [])

  // Time series: waste over time grouped by month
  const monthly: Record<string, { prepared: number; sold: number; waste: number; count: number }> = {}
  orderList.forEach((o: any) => {
    const key = o.date?.slice(0, 7) ?? 'unknown'
    if (!monthly[key]) monthly[key] = { prepared: 0, sold: 0, waste: 0, count: 0 }
    monthly[key].prepared += o.food_prepared_kg ?? 0
    monthly[key].sold     += o.food_sold_kg     ?? 0
    monthly[key].waste    += o.food_waste_kg    ?? 0
    monthly[key].count    += 1
  })
  const monthlyChart = Object.entries(monthly).slice(-12).map(([month, d]) => ({
    month,
    prepared: +d.prepared.toFixed(1),
    sold:     +d.sold.toFixed(1),
    waste:    +d.waste.toFixed(1),
    wasteRate: d.prepared > 0 ? +((d.waste / d.prepared) * 100).toFixed(1) : 0,
  }))

  // Model comparison
  const modelChart = metricList.map((m: any) => ({
    model: (m.Model ?? m.model ?? '').replace(' ', '\n'),
    r2:    +((m['R2 Score'] ?? m.r2 ?? 0) * 100).toFixed(1),
    mae:   +(m.MAE ?? m.mae ?? 0).toFixed(2),
    rmse:  +(m.RMSE ?? m.rmse ?? 0).toFixed(2),
  }))

  // Pie: waste distribution
  const wasteByRestaurant: Record<string, number> = {}
  orderList.forEach((o: any) => {
    const key = o.restaurant_id ?? 'Unknown'
    wasteByRestaurant[key] = (wasteByRestaurant[key] ?? 0) + (o.food_waste_kg ?? 0)
  })
  const pieData = Object.entries(wasteByRestaurant).slice(0, 5).map(([name, value]) => ({
    name: `Rest. ${name}`, value: +value.toFixed(1),
  }))

  // Radar chart for model scores
  const radarData = metricList.length > 0 ? [
    { metric: 'R² Score',  ...Object.fromEntries(metricList.map((m: any) => [m.Model ?? m.model, +((m['R2 Score'] ?? m.r2 ?? 0) * 100).toFixed(1)])) },
    { metric: 'Accuracy',  ...Object.fromEntries(metricList.map((m: any) => [m.Model ?? m.model, +(100 - (m.MAE ?? m.mae ?? 0)).toFixed(1)])) },
  ] : []

  return (
    <div className="page-content analytics-page">
      <div className="page-header">
        <h1>Analytics</h1>
        <p>Visual insights into food waste trends and ML model performance</p>
      </div>

      {/* Top KPIs */}
      {orderList.length > 0 && (() => {
        const totalWaste = orderList.reduce((s: number, o: any) => s + (o.food_waste_kg ?? 0), 0)
        const totalPrep  = orderList.reduce((s: number, o: any) => s + (o.food_prepared_kg ?? 0), 0)
        const totalRev   = orderList.reduce((s: number, o: any) => s + (o.revenue ?? 0), 0)
        const avgWaste   = (totalWaste / orderList.length).toFixed(2)
        return (
          <div className="grid-4" style={{ marginBottom: '24px' }}>
            <div className="stat-card">
              <div className="stat-icon amber"><TrendingDown /></div>
              <div className="stat-label">Total Waste</div>
              <div className="stat-value">{totalWaste.toFixed(0)}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>kg</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red"><Activity /></div>
              <div className="stat-label">Waste Rate</div>
              <div className="stat-value">{totalPrep > 0 ? ((totalWaste / totalPrep) * 100).toFixed(1) : 0}<span style={{ fontSize: 16 }}>%</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><TrendingUp /></div>
              <div className="stat-label">Total Revenue</div>
              <div className="stat-value"><span style={{ fontSize: 16 }}>$</span>{totalRev.toFixed(0)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple"><BarChart2 /></div>
              <div className="stat-label">Avg Daily Waste</div>
              <div className="stat-value">{avgWaste}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>kg</span></div>
            </div>
          </div>
        )
      })()}

      {/* Row 1: Monthly waste trend + Model R² */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        <div className="glass-card">
          <div className="section-title"><TrendingDown style={{ width: 18 }} /> Monthly Food Waste Trend</div>
          {monthlyChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyChart}>
                <defs>
                  <linearGradient id="wasteGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="soldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="month" stroke="#475569" tick={{ fontSize: 10 }} />
                <YAxis stroke="#475569" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Area type="monotone" dataKey="waste" stroke="#a78bfa" fill="url(#wasteGrad)" strokeWidth={2} name="Waste (kg)" />
                <Area type="monotone" dataKey="sold"  stroke="#22d3ee" fill="url(#soldGrad)"  strokeWidth={2} name="Sold (kg)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><p>No order data yet.</p></div>}
        </div>

        <div className="glass-card">
          <div className="section-title"><BarChart2 style={{ width: 18 }} /> ML Model Performance (R²)</div>
          {modelChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={modelChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="model" stroke="#475569" tick={{ fontSize: 10 }} />
                <YAxis stroke="#475569" tick={{ fontSize: 10 }} domain={[0, 100]} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [`${v}%`, 'R²']} />
                <Bar dataKey="r2" name="R² (%)" radius={[4,4,0,0]}>
                  {modelChart.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><p>ML API offline or no metrics.</p></div>}
        </div>
      </div>

      {/* Row 2: Waste Rate line + Pie */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        <div className="glass-card">
          <div className="section-title"><Activity style={{ width: 18 }} /> Monthly Waste Rate (%)</div>
          {monthlyChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="month" stroke="#475569" tick={{ fontSize: 10 }} />
                <YAxis stroke="#475569" tick={{ fontSize: 10 }} unit="%" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [`${v}%`, 'Waste Rate']} />
                <Line type="monotone" dataKey="wasteRate" stroke="#f59e0b" strokeWidth={2.5}
                  dot={{ fill: '#f59e0b', r: 4 }} name="Waste Rate %" />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><p>No data available.</p></div>}
        </div>

        <div className="glass-card">
          <div className="section-title"><BarChart2 style={{ width: 18 }} /> Waste by Restaurant</div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><p>No order data available.</p></div>}
        </div>
      </div>

      {/* Model comparison table */}
      {metricList.length > 0 && (
        <div className="glass-card">
          <div className="section-title"><BarChart2 style={{ width: 18 }} /> Model Metrics Summary</div>
          <table>
            <thead><tr><th>Model</th><th>MAE</th><th>RMSE</th><th>R² Score</th><th>Grade</th></tr></thead>
            <tbody>
              {metricList.map((m: any, i: number) => {
                const r2 = m['R2 Score'] ?? m.r2 ?? 0
                const grade = r2 >= 0.8 ? { label: 'Excellent', cls: 'badge-green' }
                  : r2 >= 0.7 ? { label: 'Good', cls: 'badge-blue' }
                  : r2 >= 0.5 ? { label: 'Fair', cls: 'badge-amber' }
                  : { label: 'Poor', cls: 'badge-red' }
                return (
                  <tr key={i}>
                    <td><strong style={{ color: 'var(--text-primary)' }}>{m.Model ?? m.model}</strong></td>
                    <td>{(m.MAE ?? m.mae ?? 0).toFixed(4)}</td>
                    <td>{(m.RMSE ?? m.rmse ?? 0).toFixed(4)}</td>
                    <td><strong style={{ color: 'var(--purple-400)' }}>{r2.toFixed(4)}</strong></td>
                    <td><span className={`badge ${grade.cls}`}>{grade.label}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
