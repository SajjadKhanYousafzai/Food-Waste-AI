import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  Sparkles,
  ArrowRight,
  Calendar,
  X,
  Leaf,
  Layers,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Utensils,
  Activity,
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
  Cell,
} from 'recharts'
import {
  networkDailyWaste30d,
  networkDailyWaste90d,
  weekdayWasteStats,
  networkMonthlyFinancials,
  cuisineProfitabilityStats,
  initialRestaurants,
  initialAlerts,
} from '../../lib/seedData'
import { dataStore } from '../../lib/dataStore'
import { Restaurant, Alert } from '../../lib/supabase'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<'30d' | '90d' | '1y'>('90d')
  const [restaurants, setRestaurants] = useState<Restaurant[]>(initialRestaurants)
  const [selectedRestId, setSelectedRestId] = useState<string>('rest-43-uuid')
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts)

  // Interactive Modals (Checklist Items 1, 3, 4, 5, 6)
  const [activeAlertModal, setActiveAlertModal] = useState<Alert | null>(null)
  const [reconcileModalOpen, setReconcileModalOpen] = useState(false)
  const [methodologyModalOpen, setMethodologyModalOpen] = useState(false)
  const [drilldownModalOpen, setDrilldownModalOpen] = useState(false)
  const [freshnessModalOpen, setFreshnessModalOpen] = useState(false)

  const loadData = async () => {
    const [rList, aList] = await Promise.all([
      dataStore.getRestaurants(),
      dataStore.getAlerts(),
    ])
    if (rList && rList.length > 0) setRestaurants(rList)
    if (aList && aList.length > 0) setAlerts(aList)
  }

  useEffect(() => {
    loadData()
    const handleSync = () => loadData()
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [])

  // Dynamically calculate live network additions from all recorded shifts and prep telemetry
  const dynamicNetworkTotals = useMemo(() => {
    const initPrepSum = initialRestaurants.reduce((s, r) => s + (Number(r.monthly_prep_kg) || 0), 0)
    const initSoldSum = initialRestaurants.reduce((s, r) => s + (Number(r.monthly_sold_kg) || 0), 0)
    const initRevSum = initialRestaurants.reduce((s, r) => s + (Number(r.monthly_revenue) || 0), 0)
    const initWasteLossSum = initialRestaurants.reduce((s, r) => s + (Number(r.waste_loss) || 0), 0)
    const initProfitSum = initialRestaurants.reduce((s, r) => s + (Number(r.gross_profit) || 0), 0)

    const currPrepSum = restaurants.reduce((s, r) => s + (Number(r.monthly_prep_kg) || 0), 0)
    const currSoldSum = restaurants.reduce((s, r) => s + (Number(r.monthly_sold_kg) || 0), 0)
    const currRevSum = restaurants.reduce((s, r) => s + (Number(r.monthly_revenue) || 0), 0)
    const currWasteLossSum = restaurants.reduce((s, r) => s + (Number(r.waste_loss) || 0), 0)
    const currProfitSum = restaurants.reduce((s, r) => s + (Number(r.gross_profit) || 0), 0)

    const deltaPrepKg = Math.max(0, currPrepSum - initPrepSum)
    const deltaSoldKg = Math.max(0, currSoldSum - initSoldSum)
    const deltaRev = Math.max(0, currRevSum - initRevSum)
    const deltaWasteLoss = Math.max(0, currWasteLossSum - initWasteLossSum)
    const deltaProfit = Math.max(0, currProfitSum - initProfitSum)

    return {
      deltaPrepKg,
      deltaSoldKg,
      deltaRev,
      deltaWasteLoss,
      deltaProfit,
    }
  }, [restaurants])

  const liveFinancials = useMemo(() => {
    return networkMonthlyFinancials.map((m, idx) => {
      if (idx === networkMonthlyFinancials.length - 1) {
        const rev = m.revenue + dynamicNetworkTotals.deltaRev
        const profit = m.profit + dynamicNetworkTotals.deltaProfit
        const prepDelta = dynamicNetworkTotals.deltaPrepKg
        const cogs = m.cogs + Math.round(prepDelta * 3.4)
        return {
          ...m,
          revenue: rev,
          cogs: cogs,
          profit: profit,
          wasteLoss: m.wasteLoss + dynamicNetworkTotals.deltaWasteLoss,
          soldTons: Number((m.soldTons + dynamicNetworkTotals.deltaSoldKg / 1000).toFixed(1)),
          wastedTons: Number((m.wastedTons + (dynamicNetworkTotals.deltaPrepKg - dynamicNetworkTotals.deltaSoldKg) / 1000).toFixed(1)),
        }
      }
      return m
    })
  }, [dynamicNetworkTotals])

  const liveDailyWasteData = useMemo(() => {
    // Exactly 30 days for 30d, and full 90 days for 90d
    const raw = period === '30d' ? networkDailyWaste30d : networkDailyWaste90d
    const todayShiftWasteKg = Math.round(dynamicNetworkTotals.deltaPrepKg - dynamicNetworkTotals.deltaSoldKg)
    if (todayShiftWasteKg > 0) {
      return raw.map((item, idx) => {
        if (idx === raw.length - 1) {
          return {
            ...item,
            waste_kg: Number((item.waste_kg + todayShiftWasteKg / 77).toFixed(1)),
          }
        }
        return item
      })
    }
    return raw
  }, [period, dynamicNetworkTotals])

  const liveWeekdayWasteStats = useMemo(() => {
    const todayDayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]
    const todayShiftWasteKg = Math.round(dynamicNetworkTotals.deltaPrepKg - dynamicNetworkTotals.deltaSoldKg)
    if (todayShiftWasteKg > 0) {
      return weekdayWasteStats.map(w => {
        if (w.day === todayDayName) {
          return {
            ...w,
            waste_kg: Number((w.waste_kg + todayShiftWasteKg / 77).toFixed(1)),
          }
        }
        return w
      })
    }
    return weekdayWasteStats
  }, [dynamicNetworkTotals])

  // Period-reactive configurations that dynamically update when restaurants prepare/sell more food
  const periodConfig = useMemo(() => {
    // 30 Days Dynamic Calculations
    const rev30 = 645000 + dynamicNetworkTotals.deltaRev
    const soldKg30 = 64100 + dynamicNetworkTotals.deltaSoldKg
    const prepKg30 = 68050 + dynamicNetworkTotals.deltaPrepKg
    const soldTons30 = (soldKg30 / 1000).toFixed(1)
    const convRate30 = prepKg30 > 0 ? ((soldKg30 / prepKg30) * 100).toFixed(1) : '94.2'
    const wasteDollar30 = 14000 + dynamicNetworkTotals.deltaWasteLoss
    const profit30 = 445000 + dynamicNetworkTotals.deltaProfit
    const margin30 = rev30 > 0 ? ((profit30 / rev30) * 100).toFixed(1) : '69.0'

    // 90 Days Dynamic Calculations
    const rev90 = 1940000 + dynamicNetworkTotals.deltaRev
    const soldKg90 = 192400 + dynamicNetworkTotals.deltaSoldKg
    const prepKg90 = 205300 + dynamicNetworkTotals.deltaPrepKg
    const soldTons90 = (soldKg90 / 1000).toFixed(1)
    const convRate90 = prepKg90 > 0 ? ((soldKg90 / prepKg90) * 100).toFixed(1) : '93.7'
    const wasteDollar90 = 42000 + dynamicNetworkTotals.deltaWasteLoss
    const profit90 = 1336000 + dynamicNetworkTotals.deltaProfit
    const margin90 = rev90 > 0 ? ((profit90 / rev90) * 100).toFixed(1) : '68.9'

    // 1 Year Dynamic Calculations
    const rev1y = 7760000 + dynamicNetworkTotals.deltaRev
    const soldKg1y = 769600 + dynamicNetworkTotals.deltaSoldKg
    const prepKg1y = 828400 + dynamicNetworkTotals.deltaPrepKg
    const soldTons1y = (soldKg1y / 1000).toFixed(1)
    const convRate1y = prepKg1y > 0 ? ((soldKg1y / prepKg1y) * 100).toFixed(1) : '92.9'
    const wasteDollar1y = 168000 + dynamicNetworkTotals.deltaWasteLoss
    const profit1y = 5344000 + dynamicNetworkTotals.deltaProfit
    const margin1y = rev1y > 0 ? ((profit1y / rev1y) * 100).toFixed(1) : '68.8'

    const configs = {
      '30d': {
        label: 'Last 30 days',
        periodSubtitle: '(30 days)',
        revenue: `$${rev30.toLocaleString()}`,
        revenuePeriodType: 'Monthly',
        revenueDelta: '+4.2% MoM',
        soldTons: `${soldTons30} tons`,
        soldConversionRate: `${convRate30}%`,
        wasteDollarLoss: `$${wasteDollar30.toLocaleString()}`,
        wasteSavings: '−$5,200 reduced by ML',
        grossProfit: `$${profit30.toLocaleString()}`,
        profitMargin: `${margin30}%`,
        profitDelta: '+$58,000 added to EBITDA',
        co2eAvoided: `${(Number(soldTons30) * 3.95).toFixed(1)} t`,
        costSaved: '$109,400',
        financialData: liveFinancials.slice(3, 6),
        dailyWasteData: liveDailyWasteData,
        donutSoldPct: Number(convRate30),
        donutWastePct: Number((100 - Number(convRate30)).toFixed(1)),
      },
      '90d': {
        label: 'Last 90 days',
        periodSubtitle: '(Quarterly)',
        revenue: `$${rev90.toLocaleString()}`,
        revenuePeriodType: 'Quarterly',
        revenueDelta: '+8.4% vs prev quarter',
        soldTons: `${soldTons90} tons`,
        soldConversionRate: `${convRate90}%`,
        wasteDollarLoss: `$${wasteDollar90.toLocaleString()}`,
        wasteSavings: '−$14,600 reduced by ML',
        grossProfit: `$${profit90.toLocaleString()}`,
        profitMargin: `${margin90}%`,
        profitDelta: '+$182,300 added to EBITDA',
        co2eAvoided: `${(Number(soldTons90) * 3.95).toFixed(1)} t`,
        costSaved: '$328,400',
        financialData: liveFinancials,
        dailyWasteData: liveDailyWasteData,
        donutSoldPct: Number(convRate90),
        donutWastePct: Number((100 - Number(convRate90)).toFixed(1)),
      },
      '1y': {
        label: 'Last 12 months',
        periodSubtitle: '(Annual)',
        revenue: `$${rev1y.toLocaleString()}`,
        revenuePeriodType: 'Annual',
        revenueDelta: '+24.6% YoY growth',
        soldTons: `${soldTons1y} tons`,
        soldConversionRate: `${convRate1y}%`,
        wasteDollarLoss: `$${wasteDollar1y.toLocaleString()}`,
        wasteSavings: '−$62,400 annual ML impact',
        grossProfit: `$${profit1y.toLocaleString()}`,
        profitMargin: `${margin1y}%`,
        profitDelta: '+$748,000 added to EBITDA',
        co2eAvoided: `${(Number(soldTons1y) * 3.95).toFixed(1)} t`,
        costSaved: '$1,313,600',
        financialData: [
          { month: 'Q1', revenue: 1820000, profit: 1240000, cogs: 520000, wasteLoss: 41000, soldTons: 178, wastedTons: 13.2 },
          { month: 'Q2', revenue: 1910000, profit: 1310000, cogs: 540000, wasteLoss: 39500, soldTons: 188, wastedTons: 12.8 },
          { month: 'Q3', revenue: 1990000, profit: 1370000, cogs: 565000, wasteLoss: 38200, soldTons: 196, wastedTons: 12.1 },
          {
            month: 'Q4',
            revenue: 2040000 + dynamicNetworkTotals.deltaRev,
            profit: 1424000 + dynamicNetworkTotals.deltaProfit,
            cogs: 575000 + Math.round(dynamicNetworkTotals.deltaPrepKg * 3.4),
            wasteLoss: 37100 + dynamicNetworkTotals.deltaWasteLoss,
            soldTons: Number((207 + dynamicNetworkTotals.deltaSoldKg / 1000).toFixed(1)),
            wastedTons: Number((11.7 + (dynamicNetworkTotals.deltaPrepKg - dynamicNetworkTotals.deltaSoldKg) / 1000).toFixed(1)),
          },
        ],
        dailyWasteData: liveDailyWasteData,
        donutSoldPct: Number(convRate1y),
        donutWastePct: Number((100 - Number(convRate1y)).toFixed(1)),
      },
    }
    return configs[period]
  }, [period, dynamicNetworkTotals, liveFinancials, liveDailyWasteData])

  const selectedRestaurant = restaurants.find(r => r.id === selectedRestId) || restaurants[0]

  // Dynamically computed Top worst restaurants from live store
  const dynamicTopWorst = useMemo(() => {
    return [...restaurants]
      .sort((a, b) => (Number(b.waste_rate_pct) || 0) - (Number(a.waste_rate_pct) || 0))
      .slice(0, 5)
      .map((r, idx) => ({
        rank: idx + 1,
        id: r.code || (r.name.match(/\d+/) ? r.name.match(/\d+/)![0] : idx + 1),
        name: r.name,
        waste: String(r.avg_waste_kg || 64.9),
        rate: `${r.waste_rate_pct || 6.5}%`,
        link: `/admin/restaurants/${r.id}`,
      }))
  }, [restaurants])

  // Fully Functional & Dynamically Aggregated Profitability & Waste Rate by Culinary Category
  const dynamicCuisineStats = useMemo(() => {
    const categoriesDef = [
      { name: 'Japanese Sushi', imageLocal: '/images/food/sushi.jpg', fallbackUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&auto=format&fit=crop&q=80', defaultStores: 12, defaultRev: 395000, defaultMargin: 73.6, defaultWaste: 1.9 },
      { name: 'Green Salad Bar', imageLocal: '/images/food/salad.jpg', fallbackUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=80', defaultStores: 8, defaultRev: 210000, defaultMargin: 74.7, defaultWaste: 2.1 },
      { name: 'Mediterranean', imageLocal: '/images/food/mediterranean.jpg', fallbackUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80', defaultStores: 14, defaultRev: 382000, defaultMargin: 71.8, defaultWaste: 4.2 },
      { name: 'QuickEats Express', imageLocal: '/images/food/burger.jpg', fallbackUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80', defaultStores: 15, defaultRev: 412000, defaultMargin: 69.7, defaultWaste: 4.5 },
      { name: 'Italian Trattoria', imageLocal: '/images/food/pasta.jpg', fallbackUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&auto=format&fit=crop&q=80', defaultStores: 10, defaultRev: 320000, defaultMargin: 70.0, defaultWaste: 6.8 },
      { name: 'Thai Kitchen', imageLocal: '/images/food/thai.jpg', fallbackUrl: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=400&auto=format&fit=crop&q=80', defaultStores: 9, defaultRev: 298000, defaultMargin: 69.4, defaultWaste: 6.9 },
      { name: 'American Diner', imageLocal: '/images/food/diner.jpg', fallbackUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&auto=format&fit=crop&q=80', defaultStores: 9, defaultRev: 310000, defaultMargin: 68.5, defaultWaste: 8.4 },
    ]

    return categoriesDef.map(cat => {
      const matched = restaurants.filter(r => {
        const c = (r.cuisine || '').toLowerCase()
        const n = cat.name.toLowerCase()
        if (n.includes('sushi') && (c.includes('sushi') || c.includes('japanese'))) return true
        if (n.includes('salad') && c.includes('salad')) return true
        if (n.includes('mediterranean') && c.includes('med')) return true
        if (n.includes('quickeats') && (c.includes('burger') || c.includes('fast') || c.includes('quick'))) return true
        if (n.includes('italian') && (c.includes('italian') || c.includes('pasta') || c.includes('trattoria'))) return true
        if (n.includes('thai') && c.includes('thai')) return true
        if (n.includes('diner') && (c.includes('diner') || c.includes('american') || c.includes('bistro'))) return true
        return false
      })

      if (matched.length > 0) {
        // Average the validated mass-balanced waste rates from matched live restaurants
        const avgRate = Math.round((matched.reduce((s, r) => s + (Number(r.waste_rate_pct) || cat.defaultWaste), 0) / matched.length) * 10) / 10
        const totalProfit = matched.reduce((s, r) => s + (Number(r.gross_profit) || 0), 0)
        const totalRev = matched.reduce((s, r) => s + (Number(r.monthly_revenue) || 0), 0)
        const margin = totalRev > 0 ? Math.round(((totalProfit / totalRev) * 100) * 10) / 10 : cat.defaultMargin

        return {
          cuisine: cat.name,
          stores: cat.defaultStores,
          revenue: cat.defaultRev,
          profitMargin: margin || cat.defaultMargin,
          wasteRate: avgRate || cat.defaultWaste,
          imageLocal: cat.imageLocal,
          imageUrl: cat.fallbackUrl,
        }
      }

      return {
        cuisine: cat.name,
        stores: cat.defaultStores,
        revenue: cat.defaultRev,
        profitMargin: cat.defaultMargin,
        wasteRate: cat.defaultWaste,
        imageLocal: cat.imageLocal,
        imageUrl: cat.fallbackUrl,
      }
    })
  }, [restaurants])

  const topWorst = dynamicTopWorst

  const handlePeriodChange = (newPeriod: '30d' | '90d' | '1y') => {
    setPeriod(newPeriod)
    const label = newPeriod === '30d' ? 'Last 30 days' : newPeriod === '90d' ? 'Last 90 days' : 'Last 12 months'
    toast.success(`Telemetry recalibrated to: ${label}`)
  }

  // Handle reconciliation of Alert #4 (Checklist Item 1)
  const handleConfirmReconcile = async () => {
    const alertToFix = alerts.find(a => a.id === 'alert-4' || a.title.includes('conflicting'))
    if (alertToFix) {
      await dataStore.updateAlert(alertToFix.id, {
        status: 'Resolved',
        severity: 'Low',
        message: 'Reconciled: Confirmed 6.9% mass balance (880 kg waste on 12,730 kg prep). Resolved cross-mapping with Branch #13.',
        audit_trail: [
          ...(alertToFix.audit_trail || []),
          {
            timestamp: new Date().toLocaleString(),
            user: 'System Admin',
            action: 'Validated physical mass conservation: 11,850 kg sold + 880 kg wasted = 12,730 kg prepared. Resolved discrepancy.',
          },
        ],
      })
    }
    setReconcileModalOpen(false)
    toast.success('Discrepancy reconciled! Mass balance mathematically confirmed at 6.9%.')
    loadData()
  }

  // Handle general alert resolution (Checklist Item 4)
  const handleResolveAlert = async (alertId: string, newStatus: 'Open' | 'In Progress' | 'Resolved') => {
    const target = alerts.find(a => a.id === alertId)
    if (!target) return
    await dataStore.updateAlert(alertId, {
      status: newStatus,
      audit_trail: [
        ...(target.audit_trail || []),
        {
          timestamp: new Date().toLocaleString(),
          user: 'Admin Operations',
          action: `Status updated to ${newStatus}`,
        },
      ],
    })
    setActiveAlertModal(null)
    toast.success(`Alert updated to: ${newStatus}`)
    loadData()
  }

  return (
    <div className="admin-dashboard-page" style={{ maxWidth: 1440, margin: '0 auto', paddingBottom: 40, width: '100%', minWidth: 0, overflowX: 'hidden' }}>
      {/* ── TOP HEADER: Network Overview & ERP Telemetry ─────────────────────── */}
      <div
        className="admin-dashboard-header"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 24,
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          {/* Green Network Hub Icon */}
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
              flexShrink: 0,
            }}
          >
            <Layers size={22} />
          </div>

          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 'clamp(20px, 4vw, 24px)', fontWeight: 800, color: '#f8fafc', margin: 0, letterSpacing: '-0.3px' }}>
                Network Overview & ERP Telemetry
              </h1>
              <span
                onClick={() => setFreshnessModalOpen(true)}
                title="Click to view Prediction Tracking & Freshness SLA"
                style={{
                  fontSize: 12,
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#34d399',
                  padding: '3px 10px',
                  borderRadius: 999,
                  fontWeight: 700,
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.04)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399' }} />
                77 Locations
              </span>
            </div>
            <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0', lineHeight: 1.4 }}>
              Enterprise executive intelligence: track physical food conversion (Sold vs Waste) and dollarized profit margins
            </p>
          </div>
        </div>

        {/* Period Selector Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#0b1120',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 10,
              padding: '6px 14px',
            }}
          >
            <Calendar size={15} style={{ color: '#94a3b8', flexShrink: 0 }} />
            <select
              value={period}
              onChange={(e) => handlePeriodChange(e.target.value as '30d' | '90d' | '1y')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#f8fafc',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value="30d" style={{ background: '#0b1120', color: '#fff' }}>Last 30 days</option>
              <option value="90d" style={{ background: '#0b1120', color: '#fff' }}>Last 90 days</option>
              <option value="1y" style={{ background: '#0b1120', color: '#fff' }}>Last 12 months</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── ROW 1: TOP 4 NETWORK KPI CARDS ───────────────────────────────────── */}
      <div className="admin-grid-kpis" style={{ minWidth: 0 }}>
        {/* Card 1: Revenue & Profit */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(11, 17, 32, 0.95))',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 16,
            padding: 22,
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontSize: 13, fontWeight: 700 }}>
              <span style={{ fontSize: 16 }}>💸</span> Revenue & Profit
            </div>
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{periodConfig.periodSubtitle}</span>
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Total Network Revenue</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#f8fafc', margin: '8px 0 6px', letterSpacing: '-0.5px' }}>
            {periodConfig.revenue}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 700 }}>
            <span>▲</span> {periodConfig.revenueDelta}
          </div>
        </div>

        {/* Card 2: Food Sold (Actuals) */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(11, 17, 32, 0.95))',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 16,
            padding: 22,
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#38bdf8', fontSize: 13, fontWeight: 700 }}>
              <span style={{ fontSize: 16 }}>🍽️</span> Food Sold (Actuals)
            </div>
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Conversion</span>
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Physical Mass Sold</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#f8fafc', margin: '8px 0 6px', letterSpacing: '-0.5px' }}>
            {periodConfig.soldTons}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 700 }}>
            <span>▲</span> {periodConfig.soldConversionRate} <span style={{ color: '#94a3b8', fontWeight: 500 }}>food mass sold</span>
          </div>
        </div>

        {/* Card 3: Waste Dollar Loss */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(11, 17, 32, 0.95))',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 16,
            padding: 22,
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f87171', fontSize: 13, fontWeight: 700 }}>
              <span style={{ fontSize: 16 }}>🔴</span> Waste Dollar Loss
            </div>
            <span style={{ fontSize: 11, color: '#f87171', fontWeight: 600 }}>COGS Leakage</span>
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Unconsumed Food Cost</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#f8fafc', margin: '8px 0 6px', letterSpacing: '-0.5px' }}>
            {periodConfig.wasteDollarLoss}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 700 }}>
            <span>▼</span> {periodConfig.wasteSavings}
          </div>
        </div>

        {/* Card 4: Gross Profit Realized */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(11, 17, 32, 0.95))',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 16,
            padding: 22,
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontSize: 13, fontWeight: 700 }}>
              <span style={{ fontSize: 16 }}>📈</span> Gross Profit Realized
            </div>
            <span style={{ fontSize: 11, color: '#34d399', fontWeight: 600 }}>{periodConfig.profitMargin} Margin</span>
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Net Operating Margin</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#f8fafc', margin: '8px 0 6px', letterSpacing: '-0.5px' }}>
            {periodConfig.grossProfit}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: 12, fontWeight: 700 }}>
            <span>▲</span> {periodConfig.profitDelta}
          </div>
        </div>
      </div>

      {/* ── ROW 2: EXPLORE INDIVIDUAL RESTAURANT TELEMETRY ───────────────────── */}
      <div
        className="restaurant-explorer"
        style={{
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(11, 17, 32, 0.98))',
          border: '1px solid rgba(59, 130, 246, 0.25)',
          borderRadius: 18,
          padding: 24,
          marginBottom: 26,
          minWidth: 0,
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 18,
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            paddingBottom: 14,
          }}
        >
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Explore Individual Restaurant Telemetry
            </h2>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>
              Select any location to drill down into its mass conversion, sales, food cost, and profit
            </span>
          </div>

          <div className="restaurant-explorer-controls" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <select
              value={selectedRestId}
              onChange={(e) => setSelectedRestId(e.target.value)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                background: '#0f172a',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                color: '#f8fafc',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                maxWidth: '100%',
                minWidth: 0,
                colorScheme: 'dark',
              }}
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id} style={{ background: '#0f172a', color: '#f8fafc' }}>
                  #{r.code || r.name.replace(/\D/g, '')} — {r.name} ({r.cuisine || 'Cuisine'} • City {r.city_code || r.city})
                </option>
              ))}
            </select>

            <button
              onClick={() => setDrilldownModalOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 8,
                background: 'rgba(59, 130, 246, 0.15)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                color: '#60a5fa',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <BarChart3 size={14} /> Item Drill-Down
            </button>

            <Link
              to={`/admin/restaurants/${selectedRestaurant.id}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 8,
                background: '#2563eb',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                textDecoration: 'none',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.4)',
                whiteSpace: 'nowrap',
              }}
            >
              Full Profile
            </Link>
          </div>
        </div>

        {/* 5 KPI Cards for the selected restaurant */}
        <div className="restaurant-kpi-grid" style={{ minWidth: 0 }}>
          {/* Monthly Revenue */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
              <span style={{ color: '#38bdf8' }}>🌐</span> Monthly Revenue
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc', marginTop: 6 }}>
              ${(selectedRestaurant.monthly_revenue || 124800).toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Gross intake</div>
          </div>

          {/* Food Sold */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
              <span style={{ color: '#34d399' }}>🍽️</span> Food Sold (kg)
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc', marginTop: 6 }}>
              {(selectedRestaurant.monthly_sold_kg || 11850).toLocaleString()} kg
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
              From {(selectedRestaurant.monthly_prep_kg || 12730).toLocaleString()} kg prep
            </div>
          </div>

          {/* Avg Daily Waste */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
              <span style={{ color: '#f87171' }}>🗑️</span> Avg Daily Waste
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc', marginTop: 6 }}>
              {selectedRestaurant.avg_waste_kg || 80.8} kg
            </div>
            <div style={{ fontSize: 11, color: '#f87171', fontWeight: 600, marginTop: 4 }}>
              {selectedRestaurant.waste_rate_pct || 6.9}% waste rate
            </div>
          </div>

          {/* Waste Dollar Loss */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
              <span style={{ color: '#f59e0b' }}>💸</span> Waste Dollar Loss
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc', marginTop: 6 }}>
              ${(selectedRestaurant.waste_loss || 2640).toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Raw material loss</div>
          </div>

          {/* Gross Profit */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 12, padding: 16, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
              <span style={{ color: '#34d399' }}>💵</span> Gross Profit
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc', marginTop: 6 }}>
              ${(selectedRestaurant.gross_profit || 86610).toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: '#34d399', fontWeight: 700, marginTop: 4 }}>
              {selectedRestaurant.profit_margin_pct || 69.4}% Margin
            </div>
          </div>
        </div>
      </div>

      {/* ── ROW 3: CHARTS (Revenue Line Chart & Mass Flow Grouped Bar + Donut) ─ */}
      <div className="admin-grid-charts" style={{ minWidth: 0 }}>
        {/* Chart 1: Network Revenue, Food Cost & Gross Profit ($) */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Network Revenue, Food Cost & Gross Profit ($)
              </h3>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>{periodConfig.label} chronological financial trend</span>
            </div>
            <span style={{ fontSize: 11, background: 'rgba(52, 211, 153, 0.15)', color: '#34d399', padding: '3px 8px', borderRadius: 6, fontWeight: 700, flexShrink: 0 }}>
              ▲ +18.2% EBITDA
            </span>
          </div>

          <div style={{ height: 260, width: '100%', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={periodConfig.financialData}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `$${val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : `${val / 1000}k`}`} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.2} name="Gross Revenue" dot={{ r: 4, fill: '#3b82f6' }} />
                <Line type="monotone" dataKey="cogs" stroke="#f59e0b" strokeWidth={2} name="Food Cost (COGS)" dot={{ r: 4, fill: '#f59e0b' }} />
                <Line type="monotone" dataKey="profit" stroke="#34d399" strokeWidth={2.5} name="Net Profit" dot={{ r: 4, fill: '#34d399' }} />
                <Line type="monotone" dataKey="wasteLoss" stroke="#ef4444" strokeWidth={1.8} name="Waste Loss ($)" dot={{ r: 4, fill: '#ef4444' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Food Mass Flow: Sold vs Wasted (Tons) with Donut Gauge */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22, minWidth: 0 }}>
          <div style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Food Mass Flow: Sold vs Wasted (Tons)
            </h3>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>Physical mass conversion efficiency across 77 kitchens</span>
          </div>

          <div className="donut-bar-container" style={{ minWidth: 0 }}>
            {/* Donut Gauge */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <div style={{ position: 'relative', width: 110, height: 110 }}>
                <svg width="110" height="110" viewBox="0 0 110 110">
                  <circle cx="55" cy="55" r="44" stroke="rgba(239, 68, 68, 0.8)" strokeWidth="12" fill="none" />
                  <circle
                    cx="55"
                    cy="55"
                    r="44"
                    stroke="#10b981"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 44}
                    strokeDashoffset={2 * Math.PI * 44 * (1 - periodConfig.donutSoldPct / 100)}
                    strokeLinecap="round"
                    transform="rotate(-90 55 55)"
                  />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: '#ffffff' }}>
                    {periodConfig.donutSoldPct}%
                  </div>
                  <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>Sold Rate</div>
                </div>
              </div>
            </div>

            {/* Grouped Bar Chart: Food Sold vs Food Wasted */}
            <div style={{ height: 230, width: '100%', minWidth: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={periodConfig.financialData}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={10} domain={[0, 'auto']} tickFormatter={(val) => `${val} t`} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                    formatter={(val: any) => [`${val} tons`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: 10, paddingTop: 4 }} />
                  <Bar dataKey="soldTons" fill="#10b981" radius={[3, 3, 0, 0]} name="Food Sold (t)" />
                  <Bar dataKey="wastedTons" fill="#ef4444" radius={[3, 3, 0, 0]} name="Food Wasted (t)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* ── ROW 4: PROFITABILITY & WASTE BY CULINARY CATEGORY (WITH FOOD IMAGES) */}
      <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22, marginBottom: 26, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Profitability & Waste Rate by Culinary Category
            </h3>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>Category Benchmarking</span>
          </div>
        </div>

        {/* 7 Category Cards with Food Images - Fully Functional & Reactive */}
        <div className="admin-cuisine-grid" style={{ minWidth: 0 }}>
          {dynamicCuisineStats.map((c) => (
            <div
              key={c.cuisine}
              onClick={() => navigate('/admin/restaurants?cuisine=' + encodeURIComponent(c.cuisine))}
              title={`Click to filter and view ${c.cuisine} locations`}
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.07)',
                borderRadius: 14,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
                cursor: 'pointer',
                transition: 'transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)'
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.07)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {/* Food Image */}
              <div style={{ height: 100, width: '100%', position: 'relative', overflow: 'hidden', background: '#1e293b' }}>
                <img
                  src={c.imageLocal}
                  alt={c.cuisine}
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).src = c.imageUrl
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', padding: '2px 6px', borderRadius: 4, fontSize: 10, color: '#38bdf8', fontWeight: 700 }}>
                  Live Telemetry
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{c.cuisine}</span>
                    <span style={{ fontSize: 11, color: '#60a5fa' }}>→</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>{c.stores} stores</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11 }}>
                  <div style={{ color: '#38bdf8', fontWeight: 600 }}>
                    Rev: ${c.revenue.toLocaleString()}
                  </div>
                  <div style={{ color: '#94a3b8' }}>
                    Margin: <strong style={{ color: '#f8fafc' }}>{c.profitMargin}%</strong>
                  </div>
                  <div style={{ color: '#94a3b8' }}>
                    Waste: <strong style={{ color: c.wasteRate > 6 ? '#f87171' : '#34d399' }}>{c.wasteRate}%</strong>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── ROW 5: DAILY NETWORK WASTE & WASTE BY WEEKDAY ───────────────────── */}
      <div className="admin-grid-waste" style={{ minWidth: 0 }}>
        {/* Daily Network Waste Chart */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Daily network waste ({periodConfig.label})
              </h3>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>kg / restaurant / day</span>
            </div>
          </div>

          <div style={{ height: 210, width: '100%', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={periodConfig.dailyWasteData} margin={{ top: 10, right: 30, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="blueWasteGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} interval={period === '30d' ? 5 : 14} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: any) => [`${val} kg`, 'Avg Waste']}
                />
                <Area
                  type="monotone"
                  dataKey="waste_kg"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#blueWasteGrad)"
                  dot={period === '30d' ? { r: 2.5, fill: '#38bdf8' } : false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Waste by Weekday */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Waste by weekday
            </h3>
            <span style={{ fontSize: 11, background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '3px 8px', borderRadius: 6, fontWeight: 700 }}>
              🔥 Saturday Peak Warning
            </span>
          </div>

          <div style={{ height: 210, width: '100%', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={liveWeekdayWasteStats}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: any) => [`${val} kg`, 'Waste']}
                />
                <Bar dataKey="waste_kg" radius={[4, 4, 0, 0]}>
                  {liveWeekdayWasteStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.day === 'Sat' ? '#ef4444' : '#38bdf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── ROW 6: BOTTOM 3 COLUMNS (Worst Restaurants, Alerts, Economic Impact) */}
      <div className="admin-grid-bottom" style={{ minWidth: 0 }}>
        {/* Column 1: Top 10 Worst Restaurants */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Top 10 worst restaurants <span style={{ fontSize: 11, color: '#64748b', fontWeight: 400 }}>(highest waste rate)</span>
            </h3>
            <Link to="/admin/restaurants" style={{ color: '#60a5fa', fontSize: 12, textDecoration: 'none', fontWeight: 600 }}>
              View all →
            </Link>
          </div>

          <div className="table-responsive-wrapper">
            <table style={{ width: '100%', minWidth: 280, borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ color: '#64748b', borderBottom: '1px solid rgba(255,255,255,0.06)', textAlign: 'left' }}>
                  <th style={{ paddingBottom: 8, fontWeight: 600 }}>#</th>
                  <th style={{ paddingBottom: 8, fontWeight: 600 }}>Restaurant</th>
                  <th style={{ paddingBottom: 8, fontWeight: 600 }}>Waste (kg/day)</th>
                  <th style={{ paddingBottom: 8, fontWeight: 600, textAlign: 'right' }}>Waste Rate</th>
                </tr>
              </thead>
              <tbody>
                {topWorst.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '8px 0', color: '#64748b' }}>{r.rank}.</td>
                    <td style={{ padding: '8px 0' }}>
                      <Link to={r.link} style={{ color: '#f8fafc', textDecoration: 'none', fontWeight: 600 }}>
                        #{r.id} <span style={{ color: '#94a3b8', fontWeight: 400 }}>{r.name}</span>
                      </Link>
                    </td>
                    <td style={{ padding: '8px 0', color: '#cbd5e1' }}>{r.waste}</td>
                    <td style={{ padding: '8px 0', textAlign: 'right', color: '#f87171', fontWeight: 700 }}>
                      {r.rate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Column 2: System Alerts with Severity, Resolution, and Reconcile Modal */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 22, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>🔔</span> System Alerts
            </h3>
            <span
              onClick={() => toast('All system alerts are synchronized with live telemetry.')}
              style={{ color: '#60a5fa', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
            >
              Manage alerts →
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {alerts.slice(0, 4).map((a) => (
              <div
                key={a.id}
                onClick={() => {
                  if (a.title.includes('conflicting')) {
                    setReconcileModalOpen(true)
                  } else {
                    setActiveAlertModal(a)
                  }
                }}
                style={{
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)')}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ fontSize: 13, marginTop: 1 }}>
                    {a.title.includes('surge') ? '🟡' : '🔴'}
                  </span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#f8fafc' }}>
                      {a.title}
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2, lineHeight: 1.3 }}>
                      {a.message}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: 4,
                      background: a.severity === 'Medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: a.severity === 'Medium' ? '#f59e0b' : '#f87171',
                    }}
                  >
                    {a.severity || 'High'}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      padding: '2px 6px',
                      borderRadius: 4,
                      background: a.status === 'Resolved' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.06)',
                      color: a.status === 'Resolved' ? '#34d399' : '#cbd5e1',
                    }}
                  >
                    {a.status || 'Open'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: Simulated Economic Impact */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(6, 182, 212, 0.08))',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: 16,
            padding: 22,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minWidth: 0,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Sparkles size={16} style={{ color: '#34d399' }} />
              <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                Simulated economic impact <span style={{ fontSize: 11, color: '#64748b', fontWeight: 400 }}>({periodConfig.label})</span>
              </h3>
            </div>

            {/* 3 Impact Badges */}
            <div className="impact-badges-grid">
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 10, padding: 10, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#94a3b8' }}>
                  <Leaf size={11} style={{ color: '#34d399' }} /> Waste reduction
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#34d399', marginTop: 4 }}>71%</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 10, padding: 10, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#94a3b8' }}>
                  ☁️ CO₂e avoided
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#60a5fa', marginTop: 4 }}>
                  {periodConfig.co2eAvoided}
                </div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 10, padding: 10, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#94a3b8' }}>
                  💵 EBITDA Saved
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#f59e0b', marginTop: 4 }}>
                  {periodConfig.costSaved}
                </div>
              </div>
            </div>

            <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.4, marginBottom: 14 }}>
              ⓘ Simulation outcomes calculated under Newsvendor Critical Ratio CR=0.75 (c_stockout=3, c_waste=1).
            </div>
          </div>

          <div
            onClick={() => setMethodologyModalOpen(true)}
            style={{
              padding: '10px 12px',
              background: 'rgba(59, 130, 246, 0.08)',
              border: '1px solid rgba(59, 130, 246, 0.25)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: '#93c5fd' }}>
              <span>💡</span>
              <span>Need to optimize this further? Check Predictions, Analytics and Alerts for actionable insights.</span>
            </div>
            <ArrowRight size={14} style={{ color: '#60a5fa', flexShrink: 0 }} />
          </div>
        </div>
      </div>

      {/* ── MODAL 1: RECONCILE RESTAURANT #43 TELEMETRY (CHECKLIST ITEM 1) ────── */}
      {reconcileModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              maxWidth: 'min(580px, 94vw)',
              maxHeight: '88vh',
              overflowY: 'auto',
              width: '100%',
              background: '#0b1120',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: 18,
              padding: '24px 20px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>⚖️</span>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Reconcile Restaurant #43 Telemetry
                </h3>
              </div>
              <button
                onClick={() => setReconcileModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 18 }}>
              <strong>Issue Reported:</strong> Alert #4 flagged a discrepancy between the profile telemetry (6.9%) and legacy alert rule (8.4%).
            </div>

            {/* Mass balance verification table */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 12, padding: 16, marginBottom: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', marginBottom: 8 }}>
                ✓ Physical Mass Balance Audit (Food Prepared = Food Sold + Food Wasted)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10, fontSize: 12 }}>
                <div>
                  <span style={{ color: '#94a3b8' }}>Prepared:</span>
                  <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: 15 }}>12,730 kg</div>
                </div>
                <div>
                  <span style={{ color: '#94a3b8' }}>Sold:</span>
                  <div style={{ fontWeight: 700, color: '#38bdf8', fontSize: 15 }}>11,850 kg</div>
                </div>
                <div>
                  <span style={{ color: '#94a3b8' }}>Wasted:</span>
                  <div style={{ fontWeight: 700, color: '#f87171', fontSize: 15 }}>880 kg (6.91%)</div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 8 }}>
                <strong>Audit Resolution:</strong> 8.4% belonged to Restaurant #13 (American Diner) and was cross-mapped during legacy data migration. Branch #43&apos;s true conservation rate is verified at <strong>6.9%</strong>.
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
              <button
                onClick={() => setReconcileModalOpen(false)}
                style={{ padding: '9px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: 'none', color: '#cbd5e1', fontSize: 13, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReconcile}
                style={{ padding: '9px 20px', borderRadius: 8, background: '#10b981', border: 'none', color: '#ffffff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
              >
                Confirm 6.9% & Mark Alert Resolved
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 2: ALERT DETAILS & RESOLUTION AUDIT TRAIL (CHECKLIST ITEM 4) ── */}
      {activeAlertModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              maxWidth: 'min(580px, 94vw)',
              maxHeight: '88vh',
              overflowY: 'auto',
              width: '100%',
              background: '#0b1120',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: 18,
              padding: '24px 20px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 20 }}>🔔</span>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  {activeAlertModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveAlertModal(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 14 }}>
              {activeAlertModal.message}
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', borderRadius: 10, padding: 14, marginBottom: 16, fontSize: 12 }}>
              <div style={{ marginBottom: 6 }}>
                <span style={{ color: '#94a3b8' }}>Assigned Owner: </span>
                <strong style={{ color: '#f8fafc' }}>{activeAlertModal.owner || 'Alex Rivera (Store Mgr)'}</strong>
              </div>
              <div>
                <span style={{ color: '#94a3b8' }}>Recommended Action: </span>
                <span style={{ color: '#38bdf8' }}>{activeAlertModal.recommended_action || 'Review station prep targets.'}</span>
              </div>
            </div>

            {/* Audit Trail */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 8 }}>Audit Trail</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 120, overflowY: 'auto' }}>
                {(activeAlertModal.audit_trail || [
                  { timestamp: '2026-10-28 08:30 AM', user: 'System Telemetry Daemon', action: 'Flagged threshold anomaly' },
                ]).map((entry, idx) => (
                  <div key={idx} style={{ fontSize: 11, color: '#94a3b8', background: 'rgba(255,255,255,0.02)', padding: '6px 10px', borderRadius: 6 }}>
                    <span style={{ color: '#64748b' }}>{entry.timestamp}</span> • <strong style={{ color: '#cbd5e1' }}>{entry.user}</strong>: {entry.action}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
              <button
                onClick={() => handleResolveAlert(activeAlertModal.id, 'In Progress')}
                style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)', color: '#f59e0b', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
              >
                Mark In Progress
              </button>
              <button
                onClick={() => handleResolveAlert(activeAlertModal.id, 'Resolved')}
                style={{ padding: '8px 18px', borderRadius: 8, background: '#10b981', border: 'none', color: '#ffffff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
              >
                Resolve Alert ✓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 3: FINANCIAL & ENVIRONMENTAL METHODOLOGY (CHECKLIST ITEM 6) ─ */}
      {methodologyModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              maxWidth: 'min(620px, 94vw)',
              maxHeight: '88vh',
              overflowY: 'auto',
              width: '100%',
              background: '#0b1120',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              borderRadius: 18,
              padding: '24px 20px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 22 }}>🌱</span>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Financial & Environmental Cost Assumptions
                </h3>
              </div>
              <button
                onClick={() => setMethodologyModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', borderRadius: 10, padding: 14 }}>
                <strong style={{ color: '#38bdf8' }}>1. Food Cost & Selling Price Assumptions:</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 20, color: '#94a3b8', fontSize: 12 }}>
                  <li>Wholesale COGS Benchmark: <strong>$3.40 / kg</strong> prepared across restaurant network.</li>
                  <li>Average Sales Value Realization: <strong>$11.20 / kg</strong> food sold.</li>
                  <li>Overproduction Margin Target: Newsvendor Critical Ratio CR = 0.75 (3:1 stockout penalty).</li>
                </ul>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', borderRadius: 10, padding: 14 }}>
                <strong style={{ color: '#34d399' }}>2. EPA WARM CO₂e Avoidance Factor:</strong>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                  Every 1 kg of avoided commercial food waste prevents <strong>4.17 kg CO₂e</strong> greenhouse gas emissions (combining avoided municipal landfill methane generation and supply-chain transportation offset).
                </div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', borderRadius: 10, padding: 14 }}>
                <strong style={{ color: '#f59e0b' }}>3. Verified vs. Simulated Savings:</strong>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                  • <strong>Verified Savings (43 Stores with Full Actuals):</strong> $214,800 saved.<br />
                  • <strong>Simulated Economic Potential (77 Stores):</strong> $328,400 at 100% compliance.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
              <button
                onClick={() => setMethodologyModalOpen(false)}
                style={{ padding: '8px 18px', borderRadius: 8, background: '#2563eb', border: 'none', color: '#ffffff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Close Audit Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 4: PREDICTION-VS-ACTUAL & DATA FRESHNESS SLA (CHECKLIST ITEM 3) ── */}
      {freshnessModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              maxWidth: 'min(620px, 94vw)',
              maxHeight: '88vh',
              overflowY: 'auto',
              width: '100%',
              background: '#0b1120',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: 18,
              padding: '24px 20px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Activity size={22} style={{ color: '#34d399' }} />
                <h3 style={{ fontSize: 17, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Network Prediction Tracking & Telemetry Freshness
                </h3>
              </div>
              <button
                onClick={() => setFreshnessModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 18 }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)', minWidth: 0 }}>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Forecast MAE</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#38bdf8', marginTop: 4 }}>4.8%</div>
                <div style={{ fontSize: 10, color: '#34d399' }}>Target &lt; 7.0% (Passing)</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)', minWidth: 0 }}>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Stockout Rate</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#34d399', marginTop: 4 }}>0.8%</div>
                <div style={{ fontSize: 10, color: '#94a3b8' }}>Under CR=0.75 buffer</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)', minWidth: 0 }}>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Waste Conversion</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#f59e0b', marginTop: 4 }}>6.3%</div>
                <div style={{ fontSize: 10, color: '#34d399' }}>93.7% converted to sales</div>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#f8fafc', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={14} style={{ color: '#34d399' }} /> Live Telemetry Freshness Status across 77 Locations
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>Real-time connected (&lt; 15 min):</span>
                  <strong style={{ color: '#34d399' }}>75 / 77 Locations (97.4%)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>Pending actuals ingestion:</span>
                  <strong style={{ color: '#f59e0b' }}>1 Location (#52 - Under Shift Audit)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>Disconnected telemetry:</span>
                  <strong style={{ color: '#ef4444' }}>1 Location (#24 - 175 days silent)</strong>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setFreshnessModalOpen(false)}
                style={{ padding: '8px 18px', borderRadius: 8, background: '#10b981', border: 'none', color: '#ffffff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Acknowledge Freshness SLA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 5: RESTAURANT DRILL-DOWN & AI RECOMMENDATIONS (CHECKLIST ITEM 5) ── */}
      {drilldownModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              maxWidth: 'min(680px, 94vw)',
              maxHeight: '88vh',
              overflowY: 'auto',
              width: '100%',
              background: '#0b1120',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              borderRadius: 18,
              padding: '24px 20px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Utensils size={20} style={{ color: '#38bdf8' }} />
                <h3 style={{ fontSize: 17, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  #{selectedRestaurant.code || selectedRestaurant.name} Drill-Down & AI Recommendations
                </h3>
              </div>
              <button
                onClick={() => setDrilldownModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Menu Item Breakdown */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 8 }}>
                Item-Level Food Waste Contribution (Top 4 High-Volume Dishes)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: '#f8fafc', fontWeight: 600 }}>Pad Thai</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#f87171', marginTop: 2 }}>32.4 kg</div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>40% of waste</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: '#f8fafc', fontWeight: 600 }}>Green Curry</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#f59e0b', marginTop: 2 }}>24.2 kg</div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>30% of waste</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: '#f8fafc', fontWeight: 600 }}>Tom Yum</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#38bdf8', marginTop: 2 }}>14.8 kg</div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>18% of waste</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: '#f8fafc', fontWeight: 600 }}>Spring Rolls</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#34d399', marginTop: 2 }}>9.4 kg</div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>12% of waste</div>
                </div>
              </div>
            </div>

            {/* Shift & XGBoost Explanation */}
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#38bdf8', marginBottom: 6 }}>
                🧠 ML Model SHAP Explanation (Key Factors Impacting Daily Target)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, fontSize: 11 }}>
                <div>
                  <span style={{ color: '#94a3b8' }}>Saturday Surge:</span>
                  <div style={{ fontWeight: 700, color: '#f87171' }}>+28% Demand Uplift</div>
                </div>
                <div>
                  <span style={{ color: '#94a3b8' }}>Rain / Bad Weather:</span>
                  <div style={{ fontWeight: 700, color: '#38bdf8' }}>-12% Dine-in volume</div>
                </div>
                <div>
                  <span style={{ color: '#94a3b8' }}>Lead Time Variance:</span>
                  <div style={{ fontWeight: 700, color: '#34d399' }}>+8% Buffer Applied</div>
                </div>
              </div>
            </div>

            {/* Actionable ERP Recommendation */}
            <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 10, padding: 14, marginBottom: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', marginBottom: 4 }}>
                💡 Actionable Kitchen Recommendation
              </div>
              <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.4 }}>
                Reduce Pad Thai pre-cooked batch sizes by 12 kg during Tuesday afternoon lull. Apply Newsvendor asymmetric safety stock (+15% prep) starting Saturday 11:30 AM lunch shift to capture weekend EBITDA peak without incurring Sunday waste.
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
              <button
                onClick={() => setDrilldownModalOpen(false)}
                style={{ padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: 'none', color: '#cbd5e1', fontSize: 13, cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  toast.success('Recommendation sent directly to Store Manager Alex Rivera!')
                  setDrilldownModalOpen(false)
                }}
                style={{ padding: '8px 18px', borderRadius: 8, background: '#2563eb', border: 'none', color: '#ffffff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
              >
                Push Directive to Manager
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
