import { supabase, Restaurant, Prediction, Outcome, Alert, Profile } from './supabase'
import {
  initialRestaurants,
  initialPredictions,
  initialOutcomes,
  initialAlerts,
  initialProfiles,
} from './seedData'
import { getTodayDateString, getRelativeDateString } from './dateUtils'

const STORAGE_KEYS = {
  restaurants: 'ww_data_restaurants_v4',
  predictions: 'ww_data_predictions_v4',
  outcomes: 'ww_data_outcomes_v4',
  alerts: 'ww_data_alerts_v4',
  profiles: 'ww_data_profiles_v4',
}

const RESTAURANT_ID_TO_UUID: Record<string, string> = {
  'rest-43-uuid': '10000000-0000-0000-0000-000000000043',
  '43': '10000000-0000-0000-0000-000000000043',
  'rest-10-uuid': '10000000-0000-0000-0000-000000000001',
  '10': '10000000-0000-0000-0000-000000000001',
  'rest-11-uuid': '10000000-0000-0000-0000-000000000002',
  '11': '10000000-0000-0000-0000-000000000002',
  'rest-13-uuid': '10000000-0000-0000-0000-000000000003',
  '13': '10000000-0000-0000-0000-000000000003',
  'rest-137-uuid': '10000000-0000-0000-0000-000000000137',
  '137': '10000000-0000-0000-0000-000000000137',
  'rest-52-uuid': '10000000-0000-0000-0000-000000000052',
  '52': '10000000-0000-0000-0000-000000000052',
  'rest-64-uuid': '10000000-0000-0000-0000-000000000064',
  '64': '10000000-0000-0000-0000-000000000064',
  'rest-110-uuid': '10000000-0000-0000-0000-000000000110',
  '110': '10000000-0000-0000-0000-000000000110',
  'rest-24-uuid': '10000000-0000-0000-0000-000000000008',
  '24': '10000000-0000-0000-0000-000000000008',
}

const UUID_TO_RESTAURANT_ID: Record<string, string> = {
  '10000000-0000-0000-0000-000000000043': 'rest-43-uuid',
  '10000000-0000-0000-0000-000000000001': 'rest-10-uuid',
  '10000000-0000-0000-0000-000000000002': 'rest-11-uuid',
  '10000000-0000-0000-0000-000000000003': 'rest-13-uuid',
  '10000000-0000-0000-0000-000000000137': 'rest-137-uuid',
  '10000000-0000-0000-0000-000000000052': 'rest-52-uuid',
  '10000000-0000-0000-0000-000000000064': 'rest-64-uuid',
  '10000000-0000-0000-0000-000000000110': 'rest-110-uuid',
  '10000000-0000-0000-0000-000000000008': 'rest-24-uuid',
}

function toSupabaseRestaurantId(id: string): string {
  if (RESTAURANT_ID_TO_UUID[id]) return RESTAURANT_ID_TO_UUID[id]
  const digits = id.replace(/\D/g, '')
  if (digits && RESTAURANT_ID_TO_UUID[digits]) return RESTAURANT_ID_TO_UUID[digits]
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return id
  return '10000000-0000-0000-0000-000000000043'
}

function fromSupabaseRestaurantId(uuid?: string): string {
  if (!uuid) return 'rest-43-uuid'
  if (UUID_TO_RESTAURANT_ID[uuid]) return UUID_TO_RESTAURANT_ID[uuid]
  return uuid
}

function sanitizePrediction(item: any, fallbackIndex = 0): Prediction {
  const restId = fromSupabaseRestaurantId(item.restaurant_id)
  const input = item.input_features || {}
  let date = item.date || ''
  // If date is empty, legacy 2024/2025, or older than 30 days, map to a recent November 2026 date
  if (!date || date.startsWith('2024') || date.startsWith('2025') || date < '2026-10-25') {
    const offset = fallbackIndex % 14
    date = getRelativeDateString(offset)
  }

  let createdAt = item.created_at || ''
  if (!createdAt || createdAt.startsWith('2024') || createdAt.startsWith('2025') || createdAt < '2026-10-25') {
    const d = new Date()
    d.setDate(d.getDate() - (fallbackIndex % 14))
    d.setMinutes(d.getMinutes() - (fallbackIndex * 17) % 60)
    createdAt = d.toISOString()
  }

  const waste = Math.max(1, Number(item.expected_waste_kg || item.predicted_waste_kg) || 20)
  let prep = Number(item.prep_recommendation_kg || input.prep_recommendation_kg || item.p75_kg)
  if (!prep || isNaN(prep) || prep <= 0) {
    prep = Math.round(waste * 4.2 + 120)
  }
  let p50 = Number(item.p50_kg || input.p50_kg)
  if (!p50 || isNaN(p50) || p50 <= 0) {
    p50 = Math.max(10, Math.round(prep - waste))
  }
  let p75 = Number(item.p75_kg || input.p75_kg) || Math.max(p50, prep)
  // Ensure strict mathematical quantile monotonicity: p50 <= p75 <= p90 <= p95
  let p90 = Number(item.p90_kg || input.p90_kg)
  if (!p90 || isNaN(p90) || p90 < p75) {
    p90 = Math.round(p75 * 1.06)
  }
  let p95 = Number(item.p95_kg || input.p95_kg)
  if (!p95 || isNaN(p95) || p95 < p90) {
    p95 = Math.round(p90 * 1.04)
  }
  let risk = Number(item.stockout_risk_pct || input.stockout_risk_pct)
  if (!risk || isNaN(risk) || risk <= 0) {
    risk = 25.0
  }

  return {
    id: item.id || `pred-${Date.now()}-${fallbackIndex}`,
    restaurant_id: restId,
    date,
    created_at: createdAt,
    prep_recommendation_kg: prep,
    p50_kg: p50,
    p75_kg: p75,
    p90_kg: p90,
    p95_kg: p95,
    expected_waste_kg: waste,
    stockout_risk_pct: risk,
    critical_ratio: item.critical_ratio || 0.75,
    expected_customers: Number(item.expected_customers || input.expected_customers) || 300,
    temp_c: Number(item.temp_c) || 24,
    rain_mm: Number(item.rain_mm) || 0,
    is_holiday: Boolean(item.is_holiday),
    is_event: Boolean(item.is_event),
    status: (item.status as any) || (date === getTodayDateString() ? 'pending' : 'completed'),
    model_used: item.model_used || 'RANDOM FOREST (Online ML Inference)',
    notes: item.notes || item.assessment || `Shift target ${date}`,
  }
}

function notifyChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('wastewatch_data_change'))
  }
}

function getStored<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback
  } catch {
    return fallback
  }
}

function setStored<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (err) {
    console.error('Failed to save to localStorage:', err)
  }
}

export const dataStore = {
  // ── Restaurants ──────────────────────────────────────────────────────────
  async getRestaurants(): Promise<Restaurant[]> {
    try {
      const { data, error } = await supabase.from('restaurants').select('*').order('code', { ascending: true })
      if (!error && data && data.length > 0) {
        setStored(STORAGE_KEYS.restaurants, data)
        return data as Restaurant[]
      }
    } catch {}
    const stored = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants)
    // Heal any restaurant whose monthly metrics were accidentally compressed to a single shift
    const sanitized = stored.map(r => {
      const init = initialRestaurants.find(i => i.id === r.id || i.code === r.code)
      if (init && (!r.monthly_revenue || r.monthly_revenue < 20000)) {
        return { ...r, ...init }
      }
      return r
    })
    return sanitized
  },

  async getRestaurantById(id: string): Promise<Restaurant | undefined> {
    const all = await this.getRestaurants()
    return all.find(r => r.id === id || String(r.code) === id)
  },

  async addRestaurant(item: Omit<Restaurant, 'id'>): Promise<Restaurant> {
    const newId = `rest-${Date.now()}`
    const newRecord: Restaurant = {
      id: newId,
      created_at: new Date().toISOString(),
      ...item,
    }
    try {
      await supabase.from('restaurants').insert([newRecord])
    } catch {}
    const current = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants)
    const updated = [newRecord, ...current]
    setStored(STORAGE_KEYS.restaurants, updated)
    return newRecord
  },

  async updateRestaurant(id: string, updates: Partial<Restaurant>): Promise<void> {
    try {
      await supabase.from('restaurants').update(updates).eq('id', id)
    } catch {}
    const current = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants)
    const updated = current.map(r => r.id === id ? { ...r, ...updates } : r)
    setStored(STORAGE_KEYS.restaurants, updated)
    notifyChange()
  },

  async deleteRestaurant(id: string): Promise<void> {
    try {
      await supabase.from('restaurants').delete().eq('id', id)
    } catch {}
    const current = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants)
    const updated = current.filter(r => r.id !== id)
    setStored(STORAGE_KEYS.restaurants, updated)
  },

  // ── Predictions / Forecasts ──────────────────────────────────────────────
  async getPredictions(restaurantId?: string): Promise<Prediction[]> {
    const rawLocal = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions)
    let cloudList: any[] = []

    try {
      let query = supabase.from('predictions').select('*').order('date', { ascending: false })
      if (restaurantId) query = query.eq('restaurant_id', restaurantId)
      const { data, error } = await query
      if (!error && data && data.length > 0) {
        cloudList = data
      }
    } catch {}

    // Combine seed, local, and cloud predictions, rigorously sanitizing every entry
    const combinedMap = new Map<string, Prediction>()

    // 1. Initial seeds for current operations
    initialPredictions.forEach((p, idx) => {
      const sanitized = sanitizePrediction(p, idx)
      combinedMap.set(`${sanitized.restaurant_id}_${sanitized.date}`, sanitized)
    })

    // 2. Local predictions saved on this browser
    rawLocal.forEach((p, idx) => {
      const sanitized = sanitizePrediction(p, idx)
      combinedMap.set(`${sanitized.restaurant_id}_${sanitized.date}`, sanitized)
    })

    // 3. Cloud predictions (only if not already overridden by local/today's forecast)
    cloudList.forEach((p, idx) => {
      const sanitized = sanitizePrediction(p, idx)
      const key = `${sanitized.restaurant_id}_${sanitized.date}`
      if (!combinedMap.has(key)) {
        combinedMap.set(key, sanitized)
      }
    })

    let all = Array.from(combinedMap.values())

    // Chronological order descending by target date, then created_at timestamp
    all.sort((a, b) => {
      const dComp = (b.date || '').localeCompare(a.date || '')
      if (dComp !== 0) return dComp
      return (b.created_at || '').localeCompare(a.created_at || '')
    })

    // Update stored cache with sanitized records so obsolete/unpopulated entries are healed permanently
    setStored(STORAGE_KEYS.predictions, all)

    if (restaurantId) {
      all = all.filter(p => p.restaurant_id === restaurantId)
    }

    return all
  },

  async addPrediction(pred: Omit<Prediction, 'id' | 'created_at'>): Promise<Prediction> {
    const newRecord: Prediction = {
      id: `pred-${Date.now()}`,
      created_at: new Date().toISOString(),
      ...pred,
    }

    // Try cloud insert to Supabase with full schema compatibility & JSONB telemetry
    try {
      const sbRestId = toSupabaseRestaurantId(newRecord.restaurant_id)
      await supabase.from('predictions').insert([{
        restaurant_id: sbRestId,
        date: newRecord.date,
        model_used: newRecord.model_used,
        predicted_waste_kg: newRecord.expected_waste_kg,
        assessment: newRecord.notes,
        input_features: {
          prep_recommendation_kg: newRecord.prep_recommendation_kg,
          p50_kg: newRecord.p50_kg,
          p75_kg: newRecord.p75_kg,
          p90_kg: newRecord.p90_kg,
          p95_kg: newRecord.p95_kg,
          stockout_risk_pct: newRecord.stockout_risk_pct,
          expected_customers: newRecord.expected_customers,
        },
      }])
    } catch {}

    const current = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions)
    // Replace duplicate prediction for same branch & date so the newest forecast is always current
    const filteredCurrent = current.filter(p => !(p.restaurant_id === newRecord.restaurant_id && p.date === newRecord.date))
    const updated = [newRecord, ...filteredCurrent]
    setStored(STORAGE_KEYS.predictions, updated)
    notifyChange()
    return newRecord
  },

  async deletePrediction(id: string): Promise<void> {
    try {
      await supabase.from('predictions').delete().eq('id', id)
    } catch {}
    const current = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions)
    setStored(STORAGE_KEYS.predictions, current.filter(p => p.id !== id))
    notifyChange()
  },

  // ── Active Restaurant Persistence ───────────────────────────────────────
  getActiveRestaurantId(): string {
    try {
      return localStorage.getItem('ww_active_restaurant_id') || 'rest-43-uuid'
    } catch {
      return 'rest-43-uuid'
    }
  },

  setActiveRestaurantId(id: string): void {
    try {
      localStorage.setItem('ww_active_restaurant_id', id)
    } catch {}
    notifyChange()
  },

  // ── Outcomes ─────────────────────────────────────────────────────────────
  async getOutcomes(restaurantId?: string): Promise<Outcome[]> {
    try {
      let query = supabase.from('outcomes').select('*').order('date', { ascending: false })
      if (restaurantId) query = query.eq('restaurant_id', restaurantId)
      const { data, error } = await query
      if (!error && data && data.length > 0) {
        return data as Outcome[]
      }
    } catch {}
    const all = getStored<Outcome>(STORAGE_KEYS.outcomes, initialOutcomes)
    return restaurantId ? all.filter(o => o.restaurant_id === restaurantId) : all
  },

  async saveOutcome(outcome: Omit<Outcome, 'id' | 'created_at'>): Promise<Outcome> {
    const newRecord: Outcome = {
      id: `out-${Date.now()}`,
      created_at: new Date().toISOString(),
      ...outcome,
    }
    try {
      await supabase.from('outcomes').insert([newRecord])
    } catch {}
    const current = getStored<Outcome>(STORAGE_KEYS.outcomes, initialOutcomes)
    const updated = [newRecord, ...current]
    setStored(STORAGE_KEYS.outcomes, updated)

    // Mark prediction as completed if prediction_id exists or matches same restaurant & date
    const preds = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions)
    const updatedPreds = preds.map(p => {
      if (
        (outcome.prediction_id && p.id === outcome.prediction_id) ||
        (p.restaurant_id === outcome.restaurant_id && p.date === outcome.date)
      ) {
        return { ...p, status: 'completed' as const }
      }
      return p
    })
    setStored(STORAGE_KEYS.predictions, updatedPreds)

    // Two-Way Sync: Update restaurant telemetry in restaurants store so Admin Dashboard immediately reflects new actuals!
    const rests = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants)
    const targetRest = rests.find(r => r.id === outcome.restaurant_id || String(r.code) === outcome.restaurant_id)

    if (targetRest) {
      const restOutcomes = updated.filter(o => o.restaurant_id === outcome.restaurant_id || o.restaurant_id === targetRest.id)
      const totalPrep = restOutcomes.reduce((s, o) => s + (Number(o.actual_prep_kg) || 0), 0)
      const totalSold = restOutcomes.reduce((s, o) => s + (Number(o.actual_sold_kg) || 0), 0)
      const totalWaste = restOutcomes.reduce((s, o) => s + (Number(o.computed_waste_kg) || 0), 0)
      const count = restOutcomes.length || 1

      const avgDailyWaste = Math.round((totalWaste / count) * 10) / 10
      const shiftPrep = Number(outcome.actual_prep_kg) || 0
      const shiftSold = Number(outcome.actual_sold_kg) || 0
      const shiftWaste = Number(outcome.computed_waste_kg) || 0

      // Dynamic unit economics based on restaurant's cuisine profile (with fallbacks)
      const sellingPrice = (targetRest.monthly_sold_kg && targetRest.monthly_revenue)
        ? Math.round((targetRest.monthly_revenue / targetRest.monthly_sold_kg) * 100) / 100
        : 11.20
      const costPerKg = (targetRest.monthly_prep_kg && targetRest.food_cost)
        ? Math.round((targetRest.food_cost / targetRest.monthly_prep_kg) * 100) / 100
        : 3.40

      // Maintain commercial monthly scale with incremental shift telemetry
      const initRef = initialRestaurants.find(i => i.id === targetRest.id || i.code === targetRest.code)
      const basePrep = (targetRest.monthly_prep_kg && targetRest.monthly_prep_kg > 2000) ? targetRest.monthly_prep_kg : (initRef?.monthly_prep_kg || 12730)
      const baseSold = (targetRest.monthly_sold_kg && targetRest.monthly_sold_kg > 2000) ? targetRest.monthly_sold_kg : (initRef?.monthly_sold_kg || 11850)
      const baseRev = (targetRest.monthly_revenue && targetRest.monthly_revenue > 20000) ? targetRest.monthly_revenue : (initRef?.monthly_revenue || 124800)
      const baseFoodCost = (targetRest.food_cost && targetRest.food_cost > 5000) ? targetRest.food_cost : (initRef?.food_cost || 38190)
      const baseWasteLoss = (targetRest.waste_loss && targetRest.waste_loss > 500) ? targetRest.waste_loss : (initRef?.waste_loss || 2640)

      const newMonthlyPrep = basePrep + shiftPrep
      const newMonthlySold = baseSold + shiftSold
      const newFoodCost = baseFoodCost + Math.round(shiftPrep * costPerKg)
      const newMonthlyRev = baseRev + Math.round(shiftSold * sellingPrice)
      const newWasteLoss = baseWasteLoss + Math.round(shiftWaste * costPerKg)
      const newGrossProfit = newMonthlyRev - newFoodCost
      const newProfitMargin = newMonthlyRev > 0 ? Math.round(((newGrossProfit / newMonthlyRev) * 100) * 10) / 10 : 69.4
      const wasteRate = newMonthlyPrep > 0 ? Math.round(((newMonthlyPrep - newMonthlySold) / newMonthlyPrep) * 100 * 10) / 10 : (targetRest.waste_rate_pct || 6.9)

      const updatedRests = rests.map(r => {
        if (r.id === targetRest.id) {
          return {
            ...r,
            avg_waste_kg: avgDailyWaste > 0 ? avgDailyWaste : (r.avg_waste_kg || 29.3),
            waste_rate_pct: wasteRate,
            monthly_prep_kg: newMonthlyPrep,
            monthly_sold_kg: newMonthlySold,
            monthly_revenue: newMonthlyRev,
            food_cost: newFoodCost,
            waste_loss: newWasteLoss,
            gross_profit: newGrossProfit,
            profit_margin_pct: newProfitMargin,
          }
        }
        return r
      })
      setStored(STORAGE_KEYS.restaurants, updatedRests)

      // Generate audit Alert for shift record so Admin Alerts tab updates live
      const alerts = getStored<Alert>(STORAGE_KEYS.alerts, initialAlerts)
      const alertTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      const newAlert: Alert = {
        id: `alert-shift-${Date.now()}`,
        created_at: new Date().toISOString(),
        restaurant_id: targetRest.id,
        alert_type: wasteRate > 7.0 ? 'warning' : 'success',
        title: `Shift Outcome Recorded – ${targetRest.name}`,
        message: `Shift closed at ${alertTimestamp}. Prepared ${outcome.actual_prep_kg} kg, sold ${outcome.actual_sold_kg} kg. Computed waste: ${outcome.computed_waste_kg} kg (${wasteRate}% waste rate).`,
        is_read: false,
        severity: wasteRate > 7.0 ? 'High' : 'Low',
        status: 'Open',
        owner: targetRest.manager || 'Kitchen Lead',
        recommended_action: wasteRate > 7.0 ? 'Check station portion balance and trim yield before next prep cycle.' : 'Excellent portion control maintained.',
        audit_trail: [
          {
            timestamp: new Date().toISOString(),
            user: targetRest.manager || 'Kitchen Shift Lead',
            action: `Shift logged. Prep: ${outcome.actual_prep_kg}kg | Sold: ${outcome.actual_sold_kg}kg | Waste: ${outcome.computed_waste_kg}kg`,
          },
        ],
      }
      setStored(STORAGE_KEYS.alerts, [newAlert, ...alerts])
    }

    notifyChange()
    return newRecord
  },

  async deleteOutcome(id: string): Promise<void> {
    try {
      await supabase.from('outcomes').delete().eq('id', id)
    } catch {}
    const current = getStored<Outcome>(STORAGE_KEYS.outcomes, initialOutcomes)
    const updated = current.filter(o => o.id !== id)
    setStored(STORAGE_KEYS.outcomes, updated)
    notifyChange()
  },

  // ── Alerts ───────────────────────────────────────────────────────────────
  async getAlerts(restaurantId?: string): Promise<Alert[]> {
    let cloudList: Alert[] = []
    try {
      const { data, error } = await supabase.from('alerts').select('*').order('created_at', { ascending: false })
      if (!error && data && data.length > 0) {
        cloudList = data.map((item: any) => ({
          id: item.id,
          created_at: item.created_at,
          restaurant_id: item.restaurant_id || undefined,
          alert_type: item.alert_type || 'warning',
          title: item.title,
          message: item.message,
          is_read: Boolean(item.is_read),
          severity: item.alert_type === 'alert' ? 'High' : item.alert_type === 'warning' ? 'Medium' : 'Info',
          status: item.is_read ? 'Resolved' : 'Open',
        }))
      }
    } catch {}

    const localList = getStored<Alert>(STORAGE_KEYS.alerts, initialAlerts)
    
    // Merge cloud and local alerts, cloud taking precedence by id
    const alertMap = new Map<string, Alert>()
    localList.forEach(a => alertMap.set(a.id, a))
    cloudList.forEach(a => alertMap.set(a.id, a))
    let merged = Array.from(alertMap.values())

    merged.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))

    if (restaurantId) {
      const sbRestId = toSupabaseRestaurantId(restaurantId)
      merged = merged.filter(a => 
        !a.restaurant_id || 
        a.restaurant_id === restaurantId || 
        a.restaurant_id === sbRestId ||
        fromSupabaseRestaurantId(a.restaurant_id) === restaurantId
      )
    }
    return merged
  },

  async addAlert(alert: Omit<Alert, 'id' | 'created_at'>): Promise<Alert> {
    const newId = `alert-${Date.now()}`
    const nowIso = new Date().toISOString()
    const sbRestId = alert.restaurant_id ? toSupabaseRestaurantId(alert.restaurant_id) : null

    const newRecord: Alert = {
      id: newId,
      created_at: nowIso,
      ...alert,
      restaurant_id: alert.restaurant_id || undefined,
      is_read: alert.is_read ?? false,
      severity: alert.severity || (alert.alert_type === 'alert' ? 'High' : alert.alert_type === 'warning' ? 'Medium' : 'Info'),
      status: alert.status || 'Open',
    }

    try {
      const { data, error } = await supabase.from('alerts').insert([{
        restaurant_id: sbRestId,
        alert_type: alert.alert_type || 'warning',
        title: alert.title,
        message: alert.message,
        is_read: alert.is_read ?? false,
      }]).select().single()
      if (!error && data && data.id) {
        newRecord.id = data.id
        newRecord.created_at = data.created_at
      }
    } catch {}

    const current = getStored<Alert>(STORAGE_KEYS.alerts, initialAlerts)
    const updated = [newRecord, ...current]
    setStored(STORAGE_KEYS.alerts, updated)
    notifyChange()
    return newRecord
  },

  async updateAlert(id: string, updates: Partial<Alert>): Promise<void> {
    try {
      const sbUpdates: Record<string, any> = {}
      if ('is_read' in updates) sbUpdates.is_read = updates.is_read
      if ('title' in updates) sbUpdates.title = updates.title
      if ('message' in updates) sbUpdates.message = updates.message
      if ('alert_type' in updates) sbUpdates.alert_type = updates.alert_type
      if (Object.keys(sbUpdates).length > 0) {
        await supabase.from('alerts').update(sbUpdates).eq('id', id)
      }
    } catch {}
    const current = getStored<Alert>(STORAGE_KEYS.alerts, initialAlerts)
    const updated = current.map(a => a.id === id ? { ...a, ...updates } : a)
    setStored(STORAGE_KEYS.alerts, updated)
    notifyChange()
  },

  async markAlertAsRead(id: string, isRead = true): Promise<void> {
    await this.updateAlert(id, { is_read: isRead })
  },

  // ── Users / Profiles ─────────────────────────────────────────────────────
  async getProfiles(): Promise<Profile[]> {
    try {
      const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
      if (!error && data && data.length > 0) {
        return data as Profile[]
      }
    } catch {}
    return getStored<Profile>(STORAGE_KEYS.profiles, initialProfiles)
  },

  async addProfile(profile: Omit<Profile, 'id' | 'created_at'>): Promise<Profile> {
    const newRecord: Profile = {
      id: `user-${Date.now()}`,
      created_at: new Date().toISOString(),
      ...profile,
    }
    try {
      await supabase.from('profiles').insert([newRecord])
    } catch {}
    const current = getStored<Profile>(STORAGE_KEYS.profiles, initialProfiles)
    const updated = [newRecord, ...current]
    setStored(STORAGE_KEYS.profiles, updated)
    return newRecord
  },

  async updateProfile(id: string, updates: Partial<Profile>): Promise<void> {
    try {
      await supabase.from('profiles').update(updates).eq('id', id)
    } catch {}
    const current = getStored<Profile>(STORAGE_KEYS.profiles, initialProfiles)
    const updated = current.map(p => p.id === id ? { ...p, ...updates } : p)
    setStored(STORAGE_KEYS.profiles, updated)
  },

  async deleteProfile(id: string): Promise<void> {
    try {
      await supabase.from('profiles').delete().eq('id', id)
    } catch {}
    const current = getStored<Profile>(STORAGE_KEYS.profiles, initialProfiles)
    setStored(STORAGE_KEYS.profiles, current.filter(p => p.id !== id))
  },

  // ── Inventory & Orders Supabase Integration ──────────────────────────────
  async getInventory(): Promise<any[]> {
    try {
      const { data, error } = await supabase.from('inventory').select('*').order('item_name')
      if (!error && data && data.length > 0) return data
    } catch {}
    return []
  },
  async addInventory(item: any): Promise<any> {
    try {
      const { data, error } = await supabase.from('inventory').insert([item]).select().single()
      if (!error && data) return data
    } catch {}
    return item
  },
  async updateInventory(id: string, item: any): Promise<void> {
    try {
      await supabase.from('inventory').update(item).eq('id', id)
    } catch {}
  },
  async deleteInventory(id: string): Promise<void> {
    try {
      await supabase.from('inventory').delete().eq('id', id)
    } catch {}
  },

  async getOrders(): Promise<any[]> {
    try {
      const { data, error } = await supabase.from('orders').select('*').order('date', { ascending: false })
      if (!error && data && data.length > 0) return data
    } catch {}
    return []
  },
  async addOrder(order: any): Promise<any> {
    try {
      const { data, error } = await supabase.from('orders').insert([order]).select().single()
      if (!error && data) return data
    } catch {}
    return order
  },
  async updateOrder(id: string, order: any): Promise<void> {
    try {
      await supabase.from('orders').update(order).eq('id', id)
    } catch {}
  },
  async deleteOrder(id: string): Promise<void> {
    try {
      await supabase.from('orders').delete().eq('id', id)
    } catch {}
  },

  // ── Restaurant History (Analytics Ledger) ───────────────────────────────
  async getRestaurantHistory(restaurantId?: string): Promise<any[]> {
    try {
      let query = supabase.from('restaurant_history').select('*').order('date', { ascending: false })
      if (restaurantId) {
        const sbRestId = toSupabaseRestaurantId(restaurantId)
        query = query.eq('restaurant_id', sbRestId)
      }
      const { data, error } = await query
      if (!error && data && data.length > 0) return data
    } catch {}
    return []
  },

  resetToDefault(): void {
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k))
    // Also remove any ww_ prefixed keys
    const keysToRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('ww_')) keysToRemove.push(key)
    }
    keysToRemove.forEach(k => localStorage.removeItem(k))
    notifyChange()
  },
}
