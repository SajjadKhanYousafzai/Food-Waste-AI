import { supabase, Restaurant, Prediction, Outcome, Alert, Profile } from './supabase'
import {
  initialRestaurants,
  initialPredictions,
  initialOutcomes,
  initialAlerts,
  initialProfiles,
} from './seedData'

const STORAGE_KEYS = {
  restaurants: 'ww_data_restaurants_v4',
  predictions: 'ww_data_predictions_v4',
  outcomes: 'ww_data_outcomes_v4',
  alerts: 'ww_data_alerts_v4',
  profiles: 'ww_data_profiles_v4',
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
    return getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants)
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
    try {
      let query = supabase.from('predictions').select('*').order('date', { ascending: false })
      if (restaurantId) query = query.eq('restaurant_id', restaurantId)
      const { data, error } = await query
      if (!error && data && data.length > 0) {
        return data as Prediction[]
      }
    } catch {}
    const all = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions)
    return restaurantId ? all.filter(p => p.restaurant_id === restaurantId) : all
  },

  async addPrediction(pred: Omit<Prediction, 'id' | 'created_at'>): Promise<Prediction> {
    const newRecord: Prediction = {
      id: `pred-${Date.now()}`,
      created_at: new Date().toISOString(),
      ...pred,
    }
    try {
      await supabase.from('predictions').insert([newRecord])
    } catch {}
    const current = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions)
    const updated = [newRecord, ...current]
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
    notifyChange()

    return newRecord
  },

  // ── Alerts ───────────────────────────────────────────────────────────────
  async getAlerts(): Promise<Alert[]> {
    try {
      const { data, error } = await supabase.from('alerts').select('*').order('created_at', { ascending: false })
      if (!error && data && data.length > 0) {
        return data as Alert[]
      }
    } catch {}
    return getStored<Alert>(STORAGE_KEYS.alerts, initialAlerts)
  },

  async updateAlert(id: string, updates: Partial<Alert>): Promise<void> {
    try {
      await supabase.from('alerts').update(updates).eq('id', id)
    } catch {}
    const current = getStored<Alert>(STORAGE_KEYS.alerts, initialAlerts)
    const updated = current.map(a => a.id === id ? { ...a, ...updates } : a)
    setStored(STORAGE_KEYS.alerts, updated)
    notifyChange()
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

  // ── Legacy Helpers for Inventory & Orders ────────────────────────────────
  async getInventory(): Promise<any[]> {
    return []
  },
  async addInventory(item: any): Promise<any> {
    return item
  },
  async updateInventory(_id: string, _item: any): Promise<void> {},
  async deleteInventory(_id: string): Promise<void> {},

  async getOrders(): Promise<any[]> {
    return []
  },
  async addOrder(order: any): Promise<any> {
    return order
  },
  async updateOrder(_id: string, _order: any): Promise<void> {},
  async deleteOrder(_id: string): Promise<void> {},

  resetToDefault(): void {
    localStorage.clear()
  },
}
