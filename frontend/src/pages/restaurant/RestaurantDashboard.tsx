import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Info,
  CheckCircle2,
  Store,
  ChefHat,
  Utensils,
  Layers,
  Flame,
  Check,
  TrendingUp,
  Scale,
  DollarSign,
  Clock,
  ShieldAlert,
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
import { Prediction, Outcome, Restaurant } from '../../lib/supabase'
import { getTodayDateString, formatNiceDate } from '../../lib/dateUtils'
import LiveClockBadge from '../../components/LiveClockBadge'

interface CulinaryStation {
  name: string
  dish: string
  image: string
  sharePct: number
  wasteSensitivity: 'High' | 'Medium' | 'Low'
  shelfLife: string
  ingredients: { name: string; perishability: string }[]
  technique: string
}

const CULINARY_MENUS: Record<string, CulinaryStation[]> = {
  Thai: [
    {
      name: 'Wok Station 1',
      dish: 'Pad Thai Gai & Wild King Prawn',
      image: '/images/food/thai.jpg',
      sharePct: 0.35,
      wasteSensitivity: 'High',
      shelfLife: '24 hours',
      ingredients: [
        { name: 'Fresh Rice Noodles', perishability: '36h' },
        { name: 'Black Tiger Prawns', perishability: '18h (Chilled)' },
        { name: 'Tamarind Palm Glaze', perishability: '72h' },
        { name: 'Bean Sprouts & Chives', perishability: '24h' },
      ],
      technique: 'Flash-seared in 380°C wok; assemble sauce per order to preserve noodle elasticity.',
    },
    {
      name: 'Curry & Stew Station',
      dish: 'Royal Green Curry with Jasmine Rice',
      image: '/images/food/thai.jpg',
      sharePct: 0.40,
      wasteSensitivity: 'Medium',
      shelfLife: '48 hours',
      ingredients: [
        { name: 'Coconut Cream & Broth', perishability: '48h' },
        { name: 'Free-Range Chicken Breast', perishability: '36h' },
        { name: 'Thai Sweet Basil & Eggplant', perishability: '48h' },
        { name: 'Kaffir Lime Leaves', perishability: '5 days' },
      ],
      technique: 'Simmered in 50L batch kettles at 82°C holding temperature. Rapid blast-chilled at shift close.',
    },
    {
      name: 'Soup & Broth Station',
      dish: 'Tom Yum Goong Seafood Broth',
      image: '/images/food/thai.jpg',
      sharePct: 0.25,
      wasteSensitivity: 'High',
      shelfLife: '24 hours',
      ingredients: [
        { name: 'Galangal Root & Lemongrass', perishability: '72h' },
        { name: 'Enoki & Straw Mushrooms', perishability: '24h' },
        { name: 'Calamari & Scallops', perishability: '18h' },
        { name: 'Fresh Lime Juice', perishability: '24h' },
      ],
      technique: 'Infused stock base prepared at 09:00 AM; seafood added strictly per ticket.',
    },
  ],
  Japanese: [
    {
      name: 'Nigiri Raw Station',
      dish: 'Atlantic Salmon & Bluefin Tuna Nigiri',
      image: '/images/food/sushi.jpg',
      sharePct: 0.45,
      wasteSensitivity: 'High',
      shelfLife: '18 hours',
      ingredients: [
        { name: 'Grade-A Salmon Loin', perishability: '18h (Raw)' },
        { name: 'Bluefin Akami Tuna', perishability: '18h (Raw)' },
        { name: 'Calrose Seasoned Rice', perishability: '12h (Room Temp)' },
        { name: 'Shizuoka Fresh Wasabi', perishability: '48h' },
      ],
      technique: 'Cut against the grain at 12g per piece; cold chain maintained at 2°C–4°C on prep line.',
    },
    {
      name: 'Maki Roll Station',
      dish: 'Crispy Tempura & Dragon Maki',
      image: '/images/food/sushi.jpg',
      sharePct: 0.35,
      wasteSensitivity: 'Medium',
      shelfLife: '24 hours',
      ingredients: [
        { name: 'Panko Tiger Shrimp', perishability: '36h' },
        { name: 'Hass Avocado Slices', perishability: '12h (Oxidation risk)' },
        { name: 'Nori Seaweed Sheets', perishability: 'Ambient' },
        { name: 'Spicy Kewpie Mayo', perishability: '7 days' },
      ],
      technique: 'Double rolled with bamboo mat; avocado sliced in 30-minute micro-batches to prevent browning.',
    },
    {
      name: 'Chirashi Bowl Station',
      dish: 'Chirashi Sashimi Rice Bowl',
      image: '/images/food/sushi.jpg',
      sharePct: 0.20,
      wasteSensitivity: 'High',
      shelfLife: '18 hours',
      ingredients: [
        { name: 'Hamachi Yellowtail', perishability: '18h' },
        { name: 'Sweet Egg Tamago', perishability: '48h' },
        { name: 'Ikura Salmon Caviar', perishability: '24h' },
        { name: 'Pickled Ginger Gari', perishability: '14 days' },
      ],
      technique: 'Chilled rice bed seasoned with akasu vinegar; delicate fish arranged under ambient mist.',
    },
  ],
  Mediterranean: [
    {
      name: 'Rotisserie & Grill',
      dish: 'Slow-Roasted Lamb Souvlaki & Tzatziki',
      image: '/images/food/mediterranean.jpg',
      sharePct: 0.50,
      wasteSensitivity: 'Medium',
      shelfLife: '48 hours',
      ingredients: [
        { name: 'Grass-Fed Lamb Shoulder', perishability: '48h' },
        { name: 'Greek Artisanal Pita', perishability: '36h' },
        { name: 'Cucumber Mint Tzatziki', perishability: '48h' },
        { name: 'Crumbled Sheep Feta', perishability: '7 days' },
      ],
      technique: '24-hour oregano marinade; slow roasted on vertical spits and sliced to weight.',
    },
    {
      name: 'Cold Mezze Station',
      dish: 'Authentic Falafel & Hummus Mezze',
      image: '/images/food/mediterranean.jpg',
      sharePct: 0.50,
      wasteSensitivity: 'Low',
      shelfLife: '72 hours',
      ingredients: [
        { name: 'Stone-Ground Chickpeas', perishability: '72h' },
        { name: 'Organic Sesame Tahini', perishability: '14 days' },
        { name: 'Kalamata Olives', perishability: '30 days' },
        { name: 'Fresh Coriander & Cumin', perishability: '5 days' },
      ],
      technique: 'Falafel batter portioned using 40mm scoops; fried fresh in clean high-smoke oil at 175°C.',
    },
  ],
  Italian: [
    {
      name: 'Fresh Pasta Station',
      dish: 'Handcrafted Truffle & Porcini Fettuccine',
      image: '/images/food/pasta.jpg',
      sharePct: 0.55,
      wasteSensitivity: 'High',
      shelfLife: '36 hours',
      ingredients: [
        { name: 'Durum Semolina Dough', perishability: '36h' },
        { name: 'Umbrian Black Truffle', perishability: '5 days' },
        { name: 'Wild Porcini Mushrooms', perishability: '48h' },
        { name: 'Parmigiano Reggiano 24mo', perishability: '30 days' },
      ],
      technique: 'Fresh pasta extruded daily at 07:30 AM; portions weighed to exactly 140g per nest.',
    },
    {
      name: 'Woodfire Hearth',
      dish: 'San Marzano Margherita & Burrata Pizza',
      image: '/images/food/pasta.jpg',
      sharePct: 0.45,
      wasteSensitivity: 'Medium',
      shelfLife: '48 hours',
      ingredients: [
        { name: '48h Cold-Fermented Dough', perishability: '48h' },
        { name: 'DOP San Marzano Tomatoes', perishability: '72h' },
        { name: 'Fresh Puglia Burrata', perishability: '36h' },
        { name: 'Sweet Genovese Basil', perishability: '24h' },
      ],
      technique: 'Baked at 450°C in refractory stone oven for 90 seconds. Burrata added post-bake.',
    },
  ],
  FastFood: [
    {
      name: 'Flat-top Grill',
      dish: 'Double Smoked Angus Cheeseburger',
      image: '/images/food/burger.jpg',
      sharePct: 0.60,
      wasteSensitivity: 'Medium',
      shelfLife: '48 hours',
      ingredients: [
        { name: '100% Angus Beef Patties (80/20)', perishability: '48h' },
        { name: 'Brioche Buns', perishability: '48h' },
        { name: 'Wisconsin Sharp Cheddar', perishability: '14 days' },
        { name: 'House Dill Pickles', perishability: '30 days' },
      ],
      technique: 'Smashed on 220°C chrome griddle with caramelized crust; cheese melted under basting dome.',
    },
    {
      name: 'Fryer Line',
      dish: 'Crispy Truffle Parmesan Fries',
      image: '/images/food/burger.jpg',
      sharePct: 0.40,
      wasteSensitivity: 'Low',
      shelfLife: '36 hours',
      ingredients: [
        { name: 'Russet Burbank Potatoes', perishability: 'Ambient' },
        { name: 'White Truffle Oil', perishability: '60 days' },
        { name: 'Finely Grated Grana Padano', perishability: '14 days' },
        { name: 'Rosemary Sea Salt', perishability: 'Ambient' },
      ],
      technique: 'Two-stage blanch and crisp fry in beef tallow blend; tossed in heated stainless bowl.',
    },
  ],
  Salad: [
    {
      name: 'Greens & Cold Bar',
      dish: 'Avocado & Quinoa Superfood Crunch Bowl',
      image: '/images/food/salad.jpg',
      sharePct: 1.0,
      wasteSensitivity: 'High',
      shelfLife: '24 hours',
      ingredients: [
        { name: 'Baby Spinach & Kale', perishability: '24h' },
        { name: 'Hass Avocado Halves', perishability: '12h' },
        { name: 'Cooked Tri-Color Quinoa', perishability: '48h' },
        { name: 'Shelled Edamame & Seeds', perishability: '72h' },
      ],
      technique: 'Greens spin-dried and stored in perforated humidity pans; dressed immediately prior to handover.',
    },
  ],
  Diner: [
    {
      name: 'Griddle & Breakfast Station',
      dish: 'Buttermilk Pancakes & Maple Bacon Stack',
      image: '/images/food/diner.jpg',
      sharePct: 1.0,
      wasteSensitivity: 'Low',
      shelfLife: '48 hours',
      ingredients: [
        { name: 'Cultured Buttermilk Batter', perishability: '36h' },
        { name: 'Applewood Smoked Bacon', perishability: '7 days' },
        { name: 'Grade-A Amber Maple Syrup', perishability: 'Ambient' },
        { name: 'Salted Sweet Cream Butter', perishability: '21 days' },
      ],
      technique: 'Poured in 120mm circles on buttered steel; turned once bubbles crown on surface.',
    },
  ],
}

export default function RestaurantDashboard() {
  const navigate = useNavigate()
  const [metricTab, setMetricTab] = useState<'financial' | 'mass'>('financial')
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [selectedRestId, setSelectedRestId] = useState<string>(dataStore.getActiveRestaurantId())
  const [todayPrediction, setTodayPrediction] = useState<Prediction | null>(null)
  const [todayOutcome, setTodayOutcome] = useState<Outcome | null>(null)
  const [recentOutcomes, setRecentOutcomes] = useState<Outcome[]>([])

  const loadData = async (targetId: string) => {
    const todayStr = getTodayDateString()
    const [rests, preds, outs] = await Promise.all([
      dataStore.getRestaurants(),
      dataStore.getPredictions(targetId),
      dataStore.getOutcomes(targetId),
    ])
    setRestaurants(rests)
    const foundPred = preds.find(p => p.date === todayStr) || preds[0] || null
    const foundOut = outs.find(o => o.date === todayStr) || null
    setTodayPrediction(foundPred)
    setTodayOutcome(foundOut)
    setRecentOutcomes(outs)
  }

  useEffect(() => {
    loadData(selectedRestId)
    const handleSync = () => {
      const active = dataStore.getActiveRestaurantId()
      setSelectedRestId(active)
      loadData(active)
    }
    window.addEventListener('wastewatch_data_change', handleSync)
    return () => window.removeEventListener('wastewatch_data_change', handleSync)
  }, [selectedRestId])

  const handleRestaurantSwitch = (newId: string) => {
    setSelectedRestId(newId)
    dataStore.setActiveRestaurantId(newId)
  }

  // Find active restaurant profile
  const currentRest = restaurants.find(r => r.id === selectedRestId || String(r.code) === selectedRestId) || {
    id: 'rest-43-uuid',
    name: 'Restaurant 43 (Thai Spice)',
    code: 43,
    cuisine: 'Thai',
    city: 'City 654',
    manager: 'Kasem Siriporn',
  }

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

  // Resolve culinary menu stations based on restaurant cuisine
  const cuisineKey = currentRest.cuisine?.includes('Sushi') || currentRest.cuisine?.includes('Japanese')
    ? 'Japanese'
    : currentRest.cuisine?.includes('Med')
      ? 'Mediterranean'
      : currentRest.cuisine?.includes('Italian') || currentRest.cuisine?.includes('Pasta')
        ? 'Italian'
        : currentRest.cuisine?.includes('Burger') || currentRest.cuisine?.includes('Fast')
          ? 'FastFood'
          : currentRest.cuisine?.includes('Salad')
            ? 'Salad'
            : currentRest.cuisine?.includes('Diner')
              ? 'Diner'
              : 'Thai'

  const culinaryStations = CULINARY_MENUS[cuisineKey] || CULINARY_MENUS.Thai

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
    <div style={{ maxWidth: 1300, margin: '0 auto', paddingBottom: 40 }}>
      {/* Top Header with Restaurant Switcher & Live Shift Status */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              {currentRest.name}
            </h1>
            <span style={{ fontSize: 12, background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '3px 10px', borderRadius: 999, fontWeight: 700 }}>
              {currentRest.cuisine || 'Cuisine'}
            </span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Kitchen operations terminal • Managed by {currentRest.manager || 'Kitchen Lead'} • Code #{currentRest.code || 43}
          </p>
        </div>

        {/* Action Controls: Live Clock & Quick Restaurant Switcher */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <LiveClockBadge />

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#0b1120', padding: '4px 10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)' }}>
            <Store size={14} style={{ color: '#34d399' }} />
            <select
              value={selectedRestId}
              onChange={e => handleRestaurantSwitch(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#f8fafc',
                fontSize: 13,
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {restaurants.length > 0 ? (
                restaurants.map(r => (
                  <option key={r.id} value={r.id} style={{ background: '#0f172a', color: '#f8fafc' }}>
                    #{r.code || 43} – {r.name} ({r.cuisine || 'Restaurant'})
                  </option>
                ))
              ) : (
                <option value="rest-43-uuid">#43 – Restaurant 43 (Thai)</option>
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Hero: Today's AI Recommendation Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(5, 150, 105, 0.06))',
        border: '1px solid rgba(16, 185, 129, 0.35)',
        borderRadius: 20,
        padding: '26px 32px',
        marginBottom: 24,
        boxShadow: '0 15px 35px rgba(0, 0, 0, 0.4)',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontSize: 14, fontWeight: 700 }}>
            <Sparkles size={18} /> 🎯 Shift Production Recommendation (Newsvendor CR=0.75)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {todayOutcome ? (
              <span style={{ fontSize: 12, background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '4px 12px', borderRadius: 999, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={13} /> Actuals Logged Today ({todayOutcome.actual_prep_kg} kg prep • {todayOutcome.actual_sold_kg} kg sold)
              </span>
            ) : (
              <span style={{ fontSize: 12, background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b', padding: '4px 12px', borderRadius: 999, fontWeight: 700 }}>
                ⏳ Kitchen Prep In Progress
              </span>
            )}
            <div style={{ fontSize: 12, background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', padding: '4px 12px', borderRadius: 999, fontWeight: 700 }}>
              Target Margin: {profitMargin}%
            </div>
            <div style={{
              fontSize: 12,
              background: 'rgba(56, 189, 248, 0.2)',
              color: '#38bdf8',
              padding: '4px 12px',
              borderRadius: 999,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
              Stockout Risk: 25.0% (75.0% Fill Rate)
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 20, marginBottom: 12 }}>
          <div style={{ fontSize: 'clamp(34px, 4.5vw, 48px)', fontWeight: 900, color: '#ffffff', letterSpacing: '-1px' }}>
            Prepare <span style={{ color: '#34d399' }}>{prepKg} kg</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#60a5fa' }}>
            Expected Sold: {soldKg} kg
          </div>
        </div>

        {/* Operational & Financial Ledger Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: 14, color: '#cbd5e1', marginBottom: 22 }}>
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={16} /> Launch Forecast Studio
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={16} style={{ color: '#38bdf8' }} /> Record Shift Outcome
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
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

      {/* 🍲 Culinary Prep Stations & Ingredient Breakdown Gallery */}
      <div style={{
        background: '#0b1120',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 18,
        padding: 24,
        marginBottom: 28,
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ChefHat size={18} style={{ color: '#10b981' }} />
              <h2 style={{ fontSize: 17, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                Culinary Stations & Perishable Ingredient Prep Target
              </h2>
            </div>
            <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
              Station-level mass breakdown for {currentRest.name} ({currentRest.cuisine || 'Cuisine'}) • Total target: {prepKg} kg
            </p>
          </div>
          <span style={{ fontSize: 12, background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '4px 12px', borderRadius: 8, fontWeight: 600 }}>
            {culinaryStations.length} Active Stations
          </span>
        </div>

        {/* Gallery Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
          {culinaryStations.map((station, idx) => {
            const stationTargetKg = Math.round(prepKg * station.sharePct)
            const stationSoldKg = Math.round(soldKg * station.sharePct)
            const stationWasteKg = Math.max(0, stationTargetKg - stationSoldKg)

            return (
              <div
                key={idx}
                style={{
                  background: 'rgba(15, 23, 42, 0.65)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: 16,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}
              >
                {/* Culinary Food Image Banner */}
                <div style={{ position: 'relative', height: 160, width: '100%', overflow: 'hidden' }}>
                  <img
                    src={station.image}
                    alt={station.dish}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                    onError={(e) => {
                      // Fallback if image fails
                      (e.target as HTMLElement).style.display = 'none'
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(11, 17, 32, 0.95) 0%, rgba(11, 17, 32, 0.2) 60%, transparent 100%)',
                  }} />

                  {/* Waste Sensitivity Badge */}
                  <div style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: station.wasteSensitivity === 'High' ? 'rgba(239, 68, 68, 0.85)' : station.wasteSensitivity === 'Medium' ? 'rgba(245, 158, 11, 0.85)' : 'rgba(16, 185, 129, 0.85)',
                    color: '#fff',
                  }}>
                    {station.wasteSensitivity} Sensitivity
                  </div>

                  {/* Station Name */}
                  <div style={{
                    position: 'absolute',
                    bottom: 10,
                    left: 14,
                    right: 14,
                  }}>
                    <div style={{ fontSize: 11, color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {station.name}
                    </div>
                    <div style={{ fontSize: 15, color: '#ffffff', fontWeight: 800 }}>
                      {station.dish}
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    {/* Mass Target Breakdown */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      borderRadius: 10,
                      marginBottom: 14,
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                    }}>
                      <div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>Station Prep Target</div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: '#34d399' }}>{stationTargetKg} kg</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>Est. Sold / Waste</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#cbd5e1' }}>
                          <span style={{ color: '#60a5fa' }}>{stationSoldKg} kg</span> / <span style={{ color: '#f87171' }}>{stationWasteKg} kg</span>
                        </div>
                      </div>
                    </div>

                    {/* Key Perishable Ingredients */}
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Utensils size={13} style={{ color: '#f59e0b' }} /> Key Perishable Ingredients
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {station.ingredients.map((ing, iIdx) => (
                          <span
                            key={iIdx}
                            style={{
                              fontSize: 11,
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              color: '#cbd5e1',
                              padding: '3px 8px',
                              borderRadius: 6,
                            }}
                          >
                            {ing.name} <span style={{ color: '#94a3b8', fontSize: 10 }}>({ing.perishability})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Kitchen Prep Instructions */}
                  <div style={{
                    fontSize: 11,
                    color: '#94a3b8',
                    padding: '8px 10px',
                    background: 'rgba(16, 185, 129, 0.05)',
                    borderRadius: 8,
                    borderLeft: '2px solid #10b981',
                    marginTop: 10,
                  }}>
                    💡 {station.technique}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Row: Visualizations of Sold vs Waste & Alerts */}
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

        {/* Store Operational Alerts */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 16px', color: '#f8fafc' }}>
            🔔 Kitchen Alerts & Audit Log
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 14, background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f59e0b', fontWeight: 600, fontSize: 13 }}>
                <AlertTriangle size={16} /> Volume Spike Warning
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4 }}>
                Weekend dining surge forecast for {currentRest.cuisine || 'this cuisine'}. Use quantile prep targets to avoid overproduction.
              </div>
            </div>

            <div style={{ padding: 14, background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#60a5fa', fontWeight: 600, fontSize: 13 }}>
                <Info size={16} /> Continuous Learning Active
              </div>
              <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4 }}>
                Each daily outcome recorded updates Newsvendor quantile calibration for #{currentRest.code || 43} and synchronizes with Admin telemetry.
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
