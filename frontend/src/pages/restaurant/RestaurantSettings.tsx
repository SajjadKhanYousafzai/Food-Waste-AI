import { useState, useEffect } from 'react'
import {
  Save,
  Store,
  User,
  Bell,
  DollarSign,
  Cpu,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Settings as SettingsIcon,
  Phone,
  Mail,
  Scale,
} from 'lucide-react'
import { dataStore } from '../../lib/dataStore'
import { Restaurant } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function RestaurantSettings() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [selectedRestId, setSelectedRestId] = useState<string>(dataStore.getActiveRestaurantId())
  const [loading, setLoading] = useState(false)

  // Form State
  const [name, setName] = useState('Restaurant 43 (Thai Spice)')
  const [cuisine, setCuisine] = useState('Thai')
  const [opArea, setOpArea] = useState('2.7')
  const [city, setCity] = useState('City 654')
  const [centerType, setCenterType] = useState<'TYPE_A' | 'TYPE_B' | 'TYPE_C'>('TYPE_A')
  const [weekendBuffer, setWeekendBuffer] = useState('15')

  // Economic Defaults
  const [defaultPrice, setDefaultPrice] = useState('12.50')
  const [defaultCost, setDefaultCost] = useState('3.80')
  const [targetFillRate, setTargetFillRate] = useState('75.0')

  // Kitchen Manager Details
  const [managerName, setManagerName] = useState('Alex Rivera')
  const [phone, setPhone] = useState('+1 (555) 043-4343')
  const [email, setEmail] = useState('restaurant43@wastewatch.io')

  // AI & Alert Notifications
  const [defaultModel, setDefaultModel] = useState('random_forest')
  const [enableAdaptiveOffset, setEnableAdaptiveOffset] = useState(true)
  const [notifySurge, setNotifySurge] = useState(true)
  const [notifyWasteTier, setNotifyWasteTier] = useState(true)
  const [notifyMissingTelemetry, setNotifyMissingTelemetry] = useState(true)

  const loadData = async (targetId?: string) => {
    const list = await dataStore.getRestaurants()
    setRestaurants(list)
    const activeId = targetId || selectedRestId || dataStore.getActiveRestaurantId()
    const found = list.find(r => r.id === activeId || String(r.code) === activeId)
    if (found) {
      setName(found.name)
      setCuisine(found.cuisine || 'Thai')
      setOpArea(String(found.op_area || 2.7))
      setCity(found.city || 'City 654')
      setCenterType(found.center_type || 'TYPE_A')
      setManagerName(found.manager || 'Alex Rivera')
      setPhone(found.phone || '+1 (555) 043-4343')
      setEmail(found.email || 'restaurant43@wastewatch.io')
    }

    // Load any store-level saved operational preferences from localStorage
    try {
      const storedPrefs = localStorage.getItem(`ww_restaurant_prefs_${activeId}`)
      if (storedPrefs) {
        const parsed = JSON.parse(storedPrefs)
        if (parsed.defaultPrice) setDefaultPrice(parsed.defaultPrice)
        if (parsed.defaultCost) setDefaultCost(parsed.defaultCost)
        if (parsed.targetFillRate) setTargetFillRate(parsed.targetFillRate)
        if (parsed.weekendBuffer) setWeekendBuffer(parsed.weekendBuffer)
        if (parsed.defaultModel) setDefaultModel(parsed.defaultModel)
        if (parsed.enableAdaptiveOffset !== undefined) setEnableAdaptiveOffset(parsed.enableAdaptiveOffset)
        if (parsed.notifySurge !== undefined) setNotifySurge(parsed.notifySurge)
        if (parsed.notifyWasteTier !== undefined) setNotifyWasteTier(parsed.notifyWasteTier)
        if (parsed.notifyMissingTelemetry !== undefined) setNotifyMissingTelemetry(parsed.notifyMissingTelemetry)
      }
    } catch {}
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
    loadData(newId)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const currentRest = restaurants.find(r => r.id === selectedRestId || String(r.code) === selectedRestId)
    const targetId = currentRest?.id || selectedRestId

    // 1. Update Core Restaurant Profile in Supabase & dataStore
    await dataStore.updateRestaurant(targetId, {
      name: name.trim(),
      cuisine: cuisine.trim(),
      op_area: Number(opArea) || 2.7,
      city: city.trim(),
      center_type: centerType,
      manager: managerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
    })

    // 2. Persist local operational preferences
    try {
      localStorage.setItem(`ww_restaurant_prefs_${targetId}`, JSON.stringify({
        defaultPrice,
        defaultCost,
        targetFillRate,
        weekendBuffer,
        defaultModel,
        enableAdaptiveOffset,
        notifySurge,
        notifyWasteTier,
        notifyMissingTelemetry,
      }))
    } catch {}

    setLoading(false)
    toast.success(`Settings saved & synchronized for ${name}!`)
    loadData(targetId)
  }

  const selectedRest = restaurants.find(r => r.id === selectedRestId || String(r.code) === selectedRestId) || {
    name: 'Restaurant 43 (Thai Spice)',
    code: 43,
    cuisine: 'Thai',
  }

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', paddingBottom: 40 }}>
      {/* Top Header & Restaurant Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              {name} Settings
            </h1>
            <span style={{ fontSize: 12, background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '3px 10px', borderRadius: 999, fontWeight: 700 }}>
              #{selectedRest.code || 43} • {cuisine}
            </span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: '4px 0 0' }}>
            Kitchen operating area, economic parameters, manager contacts, and telemetry preferences
          </p>
        </div>

        {/* Location Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#0b1120', padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }}>
          <Store size={14} style={{ color: '#34d399' }} />
          <select
            value={selectedRestId}
            onChange={e => handleRestaurantSwitch(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: '#f8fafc', fontSize: 13, outline: 'none', cursor: 'pointer' }}
          >
            {restaurants.map(r => (
              <option key={r.id} value={r.id} style={{ background: '#0b1120', color: '#fff' }}>
                #{r.code || 43} – {r.name} ({r.cuisine || 'Restaurant'})
              </option>
            ))}
          </select>
        </div>
      </div>

      <form onSubmit={handleSave}>
        {/* Section 1: Branch Profile & Kitchen Specifications */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <Store size={18} style={{ color: '#34d399' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Branch Profile & Culinary Constraints
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Restaurant Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Cuisine Profile</label>
              <input
                type="text"
                value={cuisine}
                onChange={e => setCuisine(e.target.value)}
                placeholder="e.g. Thai, Japanese Sushi, Italian"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Store Identifier</label>
              <input
                type="text"
                value={`Branch #${selectedRest.code || 43}`}
                disabled
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#64748b', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Kitchen Operating Area (m²)</label>
              <input
                type="number"
                step="0.1"
                value={opArea}
                onChange={e => setOpArea(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Kitchen Center Type</label>
              <select
                value={centerType}
                onChange={e => setCenterType(e.target.value as any)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              >
                <option value="TYPE_A">TYPE_A (Commercial Flagship)</option>
                <option value="TYPE_B">TYPE_B (Mid-Scale Dining)</option>
                <option value="TYPE_C">TYPE_C (Compact Kitchen)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Economic & Inventory Cost Defaults */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <DollarSign size={18} style={{ color: '#38bdf8' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Economic Parameters & Default Costing
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Default Selling Price ($/kg)
              </label>
              <input
                type="number"
                step="0.10"
                value={defaultPrice}
                onChange={e => setDefaultPrice(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
              <span style={{ fontSize: 11, color: '#64748b' }}>Applies to new shift forecasts</span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Raw Ingredient Cost ($/kg)
              </label>
              <input
                type="number"
                step="0.10"
                value={defaultCost}
                onChange={e => setDefaultCost(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
              <span style={{ fontSize: 11, color: '#64748b' }}>Used to calculate waste dollar loss</span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Weekend Prep Surge Buffer (%)
              </label>
              <input
                type="number"
                value={weekendBuffer}
                onChange={e => setWeekendBuffer(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
              <span style={{ fontSize: 11, color: '#64748b' }}>Suggested extra margin for Fri/Sat</span>
            </div>
          </div>
        </div>

        {/* Section 3: Kitchen Manager & Emergency Contact */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <User size={18} style={{ color: '#60a5fa' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Lead Kitchen Manager & Operational Contact
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Lead Chef / Manager Name
              </label>
              <input
                type="text"
                value={managerName}
                onChange={e => setManagerName(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Primary Operations Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                Emergency Kitchen Hotline / Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
          </div>
        </div>

        {/* Section 4: Continuous Learning & Alert Preferences */}
        <div style={{ background: '#0b1120', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <Bell size={18} style={{ color: '#f59e0b' }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              Continuous Learning & Kitchen Alert Subscriptions
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={enableAdaptiveOffset}
                onChange={e => setEnableAdaptiveOffset(e.target.checked)}
                style={{ accentColor: '#10b981', width: 16, height: 16 }}
              />
              <div>
                <strong>Online ML Adaptive Bias Calibration</strong>
                <div style={{ fontSize: 11, color: '#64748b' }}>
                  Automatically adjusts daily prep recommendations based on live shift feedback
                </div>
              </div>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={notifySurge}
                onChange={e => setNotifySurge(e.target.checked)}
                style={{ accentColor: '#10b981', width: 16, height: 16 }}
              />
              <div>
                <strong>Weekend Surge & Weather Spike Warnings</strong>
                <div style={{ fontSize: 11, color: '#64748b' }}>
                  Receive kitchen alerts when demand volatility exceeds +20%
                </div>
              </div>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={notifyWasteTier}
                onChange={e => setNotifyWasteTier(e.target.checked)}
                style={{ accentColor: '#10b981', width: 16, height: 16 }}
              />
              <div>
                <strong>Network High Waste Tier Alert (&gt;6.8%)</strong>
                <div style={{ fontSize: 11, color: '#64748b' }}>
                  Alert kitchen lead if waste rate enters the top 5% network tier
                </div>
              </div>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={notifyMissingTelemetry}
                onChange={e => setNotifyMissingTelemetry(e.target.checked)}
                style={{ accentColor: '#10b981', width: 16, height: 16 }}
              />
              <div>
                <strong>Missing Shift Outcome Feedback Reminders</strong>
                <div style={{ fontSize: 11, color: '#64748b' }}>
                  Prompt kitchen staff at shift closing if actuals have not been logged
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Submit Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 28px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              border: 'none',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 14,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
            }}
          >
            <Save size={16} /> {loading ? 'Saving Preferences…' : 'Save Changes'}
          </button>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Updates Supabase profile and propagates across all kitchen terminals
          </span>
        </div>
      </form>
    </div>
  )
}
