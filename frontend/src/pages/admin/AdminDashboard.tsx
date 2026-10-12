import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  DollarSign,
  Scale,
  Sparkles,
  Search,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  PieChart as PieIcon,
  BarChart3,
  Building2,
  Store,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Legend,
} from 'recharts'
import {
  networkDailyWaste90d,
  weekdayWasteStats,
  networkMonthlyFinancials,
  cuisineProfitabilityStats,
  initialRestaurants,
} from '../../lib/seedData'
import { dataStore } from '../../lib/dataStore'
import { Restaurant } from '../../lib/supabase'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<'30d' | '90d' | '1y'>('90d')
  const [dashboardMode, setDashboardMode] = useState<'finance' | 'operations'>('finance')
  const [restaurants, setRestaurants] = useState<Restaurant[]>(initialRestaurants)
  const [selectedRestId, setSelectedRestId] = useState<string>('rest-43-uuid')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    dataStore.getRestaurants().then(res => {
      if (res && res.length > 0) setRestaurants(res)
    })
  }, [])

  // Period-reactive configurations
  const periodConfig = {
    '30d': {
      label: 'Last 30 days',
      periodSubtitle: '(30 days)',
      activeDelta: '+1 store',
      avgDailyWaste: '32.10 kg',
      avgWasteDelta: '−1.8 kg',
      wasteRate: '6.85 %',
      rateDelta: '▼ −0.2%',
      rateDeltaColor: '#34d399',
      totalWastePeriod: '181.9 t',
      revenue: '$645,000',
      revenuePeriodType: 'Monthly',
      revenueDelta: '+4.2% MoM',
      soldTons: '64.1 tons',
      soldConversionRate: '94.2%',
      wasteDollarLoss: '$14,000',
      wasteSavings: '−$5,200 saved by ML',
      grossProfit: '$445,000',
      profitMargin: '69.0%',
      profitDelta: '+$58,000 EBITDA uplift',
      co2eAvoided: '253.2 t',
      costSaved: '$109,400',
      financialData: networkMonthlyFinancials.slice(3, 6),
      dailyWasteData: networkDailyWaste90d.slice(-30),
      chartSlice: 10,
    },
    '90d': {
      label: 'Last 90 days',
      periodSubtitle: '(90 days)',
      activeDelta: '+2 from last month',
      avgDailyWaste: '33.56 kg',
      avgWasteDelta: '−1.2 kg',
      wasteRate: '7.03 %',
      rateDelta: '▲ +0.3%',
      rateDeltaColor: '#f87171',
      totalWastePeriod: '545.8 t',
      revenue: '$1,940,000',
      revenuePeriodType: 'Quarterly',
      revenueDelta: '+8.4% vs prev quarter',
      soldTons: '192.4 tons',
      soldConversionRate: '93.7%',
      wasteDollarLoss: '$42,000',
      wasteSavings: '−$14,600 reduced by ML',
      grossProfit: '$1,336,000',
      profitMargin: '68.9%',
      profitDelta: '+$182,300 added to EBITDA',
      co2eAvoided: '759.6 t',
      costSaved: '$328,400',
      financialData: networkMonthlyFinancials,
      dailyWasteData: networkDailyWaste90d,
      chartSlice: 30,
    },
    '1y': {
      label: 'Last 12 months',
      periodSubtitle: '(12 months)',
      activeDelta: '+12 annual expansion',
      avgDailyWaste: '34.80 kg',
      avgWasteDelta: '−3.4 kg annual',
      wasteRate: '7.20 %',
      rateDelta: '▼ −0.5% annual',
      rateDeltaColor: '#34d399',
      totalWastePeriod: '2,183.2 t',
      revenue: '$7,760,000',
      revenuePeriodType: 'Annual',
      revenueDelta: '+24.6% YoY growth',
      soldTons: '769.6 tons',
      soldConversionRate: '92.9%',
      wasteDollarLoss: '$168,000',
      wasteSavings: '−$62,400 annual ML impact',
      grossProfit: '$5,344,000',
      profitMargin: '68.8%',
      profitDelta: '+$748,000 annual uplift',
      co2eAvoided: '3,038.4 t',
      costSaved: '$1,313,600',
      financialData: [
        { month: 'Q1', revenue: 1820000, profit: 1240000, cogs: 520000, wasteLoss: 41000, soldTons: 178, wastedTons: 13.2 },
        { month: 'Q2', revenue: 1910000, profit: 1310000, cogs: 540000, wasteLoss: 39500, soldTons: 188, wastedTons: 12.8 },
        { month: 'Q3', revenue: 1990000, profit: 1370000, cogs: 565000, wasteLoss: 38200, soldTons: 196, wastedTons: 12.1 },
        { month: 'Q4', revenue: 2040000, profit: 1424000, cogs: 575000, wasteLoss: 37100, soldTons: 207, wastedTons: 11.7 },
      ],
      dailyWasteData: networkDailyWaste90d,
      chartSlice: 30,
    },
  }[period]

  const selectedRestaurant = restaurants.find(r => r.id === selectedRestId) || restaurants[0]

  const topWorst = [
    { rank: 1, id: 13, name: 'Restaurant 13', waste: '92.1 kg/day', rate: '8.4 %', link: '/admin/restaurants/rest-13-uuid' },
    { rank: 2, id: 43, name: 'Restaurant 43', waste: '80.8 kg/day', rate: '6.9 %', link: '/admin/restaurants/rest-43-uuid' },
    { rank: 3, id: 10, name: 'Restaurant 10', waste: '71.7 kg/day', rate: '7.1 %', link: '/admin/restaurants/rest-10-uuid' },
    { rank: 4, id: 137, name: 'Restaurant 137', waste: '66.4 kg/day', rate: '6.8 %', link: '/admin/restaurants/rest-137-uuid' },
    { rank: 5, id: 52, name: 'Restaurant 52', waste: '64.9 kg/day', rate: '6.5 %', link: '/admin/restaurants/rest-52-uuid' },
  ]

  // Filter restaurants for explorer dropdown
  const filteredRestList = restaurants.filter(r =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(r.code || '').includes(searchTerm) ||
    r.city.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handlePeriodChange = (newPeriod: '30d' | '90d' | '1y') => {
    setPeriod(newPeriod)
    const label = newPeriod === '30d' ? 'Last 30 days' : newPeriod === '90d' ? 'Last 90 days' : 'Last 12 months'
    toast.success(`Dashboard recalibrated for: ${label}`)
  }

  return (
    <div className="admin-dashboard-page" style={{ maxWidth: 1440, margin: '0 auto' }}>
      {/* Top Page Header */}
      <div className="admin-dashboard-header" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 28 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc', margin: 0, letterSpacing: '-0.5px' }}>
              Network Overview & ERP Telemetry
            </h1>
            <span style={{ fontSize: 11, background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '3px 10px', borderRadius: 999, fontWeight: 700, border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              77 Locations
            </span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '6px 0 0' }}>
            Enterprise executive intelligence: track physical food conversion (Sold vs Waste) and dollarized profit margins
          </p>
        </div>

        {/* Controls: Mode Switcher + Period Filter */}
        <div className="admin-dashboard-controls" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Mode Switcher */}
          <div style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.05)', padding: 4, borderRadius: 10, border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <button
              onClick={() => setDashboardMode('finance')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 8,
                background: dashboardMode === 'finance' ? '#3b82f6' : 'transparent',
                color: dashboardMode === 'finance' ? '#ffffff' : '#94a3b8',
                border: 'none',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <DollarSign size={14} /> Revenue & Profit
            </button>
            <button
              onClick={() => setDashboardMode('operations')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 8,
                background: dashboardMode === 'operations' ? '#10b981' : 'transparent',
                color: dashboardMode === 'operations' ? '#ffffff' : '#94a3b8',
                border: 'none',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Scale size={14} /> Waste & Mass Flow
            </button>
          </div>

          {/* Period selector */}
          <select
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value as '30d' | '90d' | '1y')}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              background: '#0b1120',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#f8fafc',
              fontSize: 13,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last 12 months</option>
          </select>
        </div>
      </div>

      {/* KPI Cards (Dynamic based on Mode and Period) */}
      {dashboardMode === 'finance' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18, marginBottom: 28 }}>
          {/* Total Revenue */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: 16, padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: 13, fontWeight: 500 }}>
              <span>Total Network Revenue</span>
              <span style={{ color: '#60a5fa' }}>{periodConfig.revenuePeriodType}</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#f8fafc', marginTop: 8 }}>{periodConfig.revenue}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              ▲ {periodConfig.revenueDelta}
            </div>
          </div>

          {/* Food Sold (Tons) */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 16, padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: 13, fontWeight: 500 }}>
              <span>Food Sold (Actuals)</span>
              <span style={{ color: '#34d399' }}>Conversion</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#f8fafc', marginTop: 8 }}>{periodConfig.soldTons}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              ▲ {periodConfig.soldConversionRate} <span style={{ color: '#64748b', fontWeight: 400 }}>food mass sold</span>
            </div>
          </div>

          {/* Waste Cost Loss Incurred */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 16, padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: 13, fontWeight: 500 }}>
              <span>Waste Dollar Loss</span>
              <span style={{ color: '#f87171' }}>COGS Leakage</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#f87171', marginTop: 8 }}>{periodConfig.wasteDollarLoss}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              ▼ {periodConfig.wasteSavings}
            </div>
          </div>

          {/* Net Gross Profit */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(168, 85, 247, 0.25)', borderRadius: 16, padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: 13, fontWeight: 500 }}>
              <span>Gross Profit Realized</span>
              <span style={{ color: '#c084fc' }}>{periodConfig.profitMargin} Margin</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#f8fafc', marginTop: 8 }}>{periodConfig.grossProfit}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              ▲ {periodConfig.profitDelta}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18, marginBottom: 28 }}>
          {/* Card 1: 77 Restaurants active */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc' }}>77</div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Restaurants active</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              ▲ {periodConfig.activeDelta}
            </div>
          </div>

          {/* Card 2: Avg daily waste */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc' }}>{periodConfig.avgDailyWaste}</div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Avg daily waste</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              ▼ {periodConfig.avgWasteDelta} <span style={{ color: '#64748b', fontWeight: 400 }}>reduction</span>
            </div>
          </div>

          {/* Card 3: Waste rate */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc' }}>{periodConfig.wasteRate}</div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Waste rate</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: periodConfig.rateDeltaColor, fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              {periodConfig.rateDelta} <span style={{ color: '#64748b', fontWeight: 400 }}>vs target 6.5%</span>
            </div>
          </div>

          {/* Card 4: Total waste */}
          <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#f8fafc' }}>{periodConfig.totalWastePeriod}</div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', marginTop: 4 }}>Total waste (period)</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#60a5fa', fontSize: 12, fontWeight: 600, marginTop: 10 }}>
              Network sum <span style={{ color: '#64748b', fontWeight: 400 }}>{periodConfig.periodSubtitle}</span>
            </div>
          </div>
        </div>
      )}

      {/* ── INTERACTIVE MODULE: EXPLORE ANY RESTAURANT ────────────────────────────── */}
      <div className="restaurant-explorer" style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(11, 17, 32, 0.95))',
        border: '1px solid rgba(59, 130, 246, 0.3)',
        borderRadius: 20,
        padding: 26,
        marginBottom: 28,
        boxShadow: '0 15px 30px rgba(0, 0, 0, 0.5)',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 20, borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: 16 }}>
          <div className="restaurant-explorer-controls" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
              <Store size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                Explore Individual Restaurant Telemetry
              </h2>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>
                Select any location to drill down into its mass conversion, sales, food cost, and profit
              </span>
            </div>
          </div>

          {/* Restaurant Selector & Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <select
              value={selectedRestId}
              onChange={(e) => setSelectedRestId(e.target.value)}
              style={{
                padding: '9px 16px',
                borderRadius: 10,
                background: '#1e293b',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                color: '#f8fafc',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id}>
                  #{r.code || r.name.replace(/\D/g, '')} — {r.name} ({r.cuisine || 'Cuisine'} • City {r.city_code || r.city})
                </option>
              ))}
            </select>

            <Link
              to={`/admin/restaurants/${selectedRestaurant.id}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                borderRadius: 10,
                background: 'rgba(59, 130, 246, 0.15)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                color: '#60a5fa',
                fontSize: 13,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Full Profile <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Selected Restaurant Financial & Operational Metrics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
          {/* Revenue */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Monthly Revenue</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#f8fafc', marginTop: 4 }}>
              ${(selectedRestaurant.monthly_revenue || 124800).toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#34d399', marginTop: 4 }}>Gross intake</div>
          </div>

          {/* Food Sold */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Food Sold (kg)</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#38bdf8', marginTop: 4 }}>
              {(selectedRestaurant.monthly_sold_kg || 11850).toLocaleString()} kg
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>From {selectedRestaurant.monthly_prep_kg || 12730} kg prep</div>
          </div>

          {/* Food Waste */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Avg Daily Waste</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#f87171', marginTop: 4 }}>
              {selectedRestaurant.avg_waste_kg || 80.8} kg
            </div>
            <div style={{ fontSize: 11, color: '#f87171', marginTop: 4 }}>{selectedRestaurant.waste_rate_pct || 6.9}% waste rate</div>
          </div>

          {/* Waste Loss Cost */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Waste Dollar Loss</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#f59e0b', marginTop: 4 }}>
              ${(selectedRestaurant.waste_loss || 2640).toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Raw material loss</div>
          </div>

          {/* Gross Profit & Margin */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Gross Profit</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#34d399', marginTop: 4 }}>
              ${(selectedRestaurant.gross_profit || 86610).toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#34d399', fontWeight: 700, marginTop: 4 }}>
              {selectedRestaurant.profit_margin_pct || 69.4}% Margin
            </div>
          </div>
        </div>
      </div>

      {/* Row: Visualizations (Revenue vs Cost vs Profit & Cuisine Comparison) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 20, marginBottom: 28 }}>
        {/* Chart 1: Monthly Financials Trend */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Network Revenue, Food Cost & Gross Profit ($)
              </h3>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>{periodConfig.label} chronological financial trend</span>
            </div>
            <span style={{ fontSize: 12, color: '#34d399', fontWeight: 600 }}>▲ +18.2% EBITDA</span>
          </div>

          <div style={{ height: 260, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={periodConfig.financialData}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `$${val / 1000}k`} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Gross Revenue" />
                <Area type="monotone" dataKey="profit" stroke="#34d399" strokeWidth={2.5} fillOpacity={1} fill="url(#colorProfit)" name="Net Profit" />
                <Line type="monotone" dataKey="cogs" stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" name="Food Cost (COGS)" />
                <Line type="monotone" dataKey="wasteLoss" stroke="#ef4444" strokeWidth={2} name="Waste Loss ($)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Mass Flow: Food Sold vs Food Wasted (Tons) */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Food Mass Flow: Sold vs Wasted (Tons)
              </h3>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>Physical mass conversion efficiency across 77 kitchens</span>
            </div>
            <span style={{ fontSize: 12, color: '#38bdf8', fontWeight: 600 }}>{periodConfig.soldConversionRate} Sold Rate</span>
          </div>

          <div style={{ height: 260, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodConfig.financialData}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 220]} tickFormatter={(val) => `${val} t`} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: any) => [`${val} tons`, '']}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="soldTons" fill="#38bdf8" radius={[4, 4, 0, 0]} name="Food Sold (t)" />
                <Bar dataKey="wastedTons" fill="#f87171" radius={[4, 4, 0, 0]} name="Food Wasted (t)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row: Profitability by Cuisine Category */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
            Profitability & Waste Rate by Culinary Category
          </h3>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Category Benchmarking</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
          {cuisineProfitabilityStats.map((c) => (
            <div
              key={c.cuisine}
              style={{
                padding: '16px 18px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ color: '#f8fafc', fontSize: 14 }}>{c.cuisine}</strong>
                <span style={{ fontSize: 11, background: 'rgba(255, 255, 255, 0.06)', padding: '2px 8px', borderRadius: 999, color: '#94a3b8' }}>
                  {c.stores} stores
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: '#94a3b8' }}>Monthly Rev:</span>
                <span style={{ fontWeight: 600, color: '#f8fafc' }}>${c.revenue.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: '#94a3b8' }}>Profit Margin:</span>
                <span style={{ fontWeight: 700, color: '#34d399' }}>{c.profitMargin}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#94a3b8' }}>Waste Rate:</span>
                <span style={{ fontWeight: 700, color: c.wasteRate > 6 ? '#f87171' : '#34d399' }}>
                  {c.wasteRate}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 3: Daily Network Waste (90d) & Waste by Weekday (Original Wireframe) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 28 }}>
        {/* Daily Network Waste Chart */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Daily network waste ({periodConfig.label})
            </h3>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>kg / restaurant / day</span>
          </div>

          <div style={{ height: 220, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={periodConfig.dailyWasteData}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} interval={6} />
                <YAxis stroke="#64748b" fontSize={11} domain={[20, 50]} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: any) => [`${val} kg`, 'Waste']}
                />
                <Line type="monotone" dataKey="waste_kg" stroke="#34d399" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="target_kg" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Waste by Weekday */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Waste by weekday
            </h3>
            <span style={{ fontSize: 12, color: '#f87171' }}>Saturday Peak Warning</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {weekdayWasteStats.map((item) => {
              const maxVal = 50
              const pct = (item.waste_kg / maxVal) * 100
              return (
                <div key={item.day} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ width: 36, fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>{item.day}</span>
                  <div style={{ flex: 1, height: 14, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: item.warning ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #3b82f6, #34d399)',
                        borderRadius: 4,
                      }}
                    />
                  </div>
                  <span style={{ width: 90, textAlign: 'right', fontSize: 13, fontWeight: 600, color: item.warning ? '#f87171' : '#f8fafc' }}>
                    {item.waste_kg} kg {item.warning && '⚠'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Row 4: Top 10 worst restaurants & Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 28 }}>
        {/* Top 10 worst restaurants */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Top 10 worst restaurants (highest waste rate)
            </h3>
            <Link to="/admin/restaurants" style={{ color: '#60a5fa', fontSize: 13, textDecoration: 'none', fontWeight: 600 }}>
              View all →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topWorst.map((r) => (
              <div
                key={r.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#64748b', width: 18 }}>{r.rank}.</span>
                  <Link to={r.link} style={{ fontSize: 14, fontWeight: 600, color: '#f8fafc', textDecoration: 'none' }}>
                    #{r.id}
                  </Link>
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>{r.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#f8fafc' }}>{r.waste}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#f87171', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: 6 }}>
                    {r.rate}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts panel */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
              🔔 System Alerts
            </h3>
            <span style={{ color: '#60a5fa', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              Manage alerts →
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 14, background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f87171', fontWeight: 600, fontSize: 13 }}>
                <AlertTriangle size={16} /> #43 waste rate 8.4%
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4, paddingLeft: 24 }}>
                Ranked in top 5% worst in network. Cost leakage: $2,640/month.
              </div>
            </div>

            <div style={{ padding: 14, background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f59e0b', fontWeight: 600, fontSize: 13 }}>
                <ShieldAlert size={16} /> #24 missing 175 days
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4, paddingLeft: 24 }}>
                Store has not uploaded outcome feedback for over 5 months.
              </div>
            </div>

            <div style={{ padding: 14, background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#60a5fa', fontWeight: 600, fontSize: 13 }}>
                <Info size={16} /> Saturday expected surge
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4, paddingLeft: 24 }}>
                Expected to produce 27% more waste network-wide. Model auto-throttled.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 5: Simulated Impact banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(6, 182, 212, 0.12))',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        borderRadius: 16,
        padding: '24px 28px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <Sparkles size={20} style={{ color: '#34d399' }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
            Simulated economic impact ({periodConfig.label})
          </h3>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, fontSize: 15, fontWeight: 600, color: '#f8fafc', marginBottom: 12 }}>
          <div>
            Waste reduction: <span style={{ color: '#34d399', fontWeight: 800 }}>71%</span>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            CO₂e avoided: <span style={{ color: '#60a5fa', fontWeight: 800 }}>{periodConfig.co2eAvoided}</span>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div>
            EBITDA Cost Saved: <span style={{ color: '#f59e0b', fontWeight: 800 }}>{periodConfig.costSaved}</span>
          </div>
        </div>

        <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>ⓘ</span> Simulation outcomes calculated under Newsvendor Critical Ratio CR=0.75 (c_stockout=3, c_waste=1).
        </div>
      </div>
    </div>
  )
}
