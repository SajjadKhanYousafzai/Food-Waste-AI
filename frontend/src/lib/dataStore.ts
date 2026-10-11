import { supabase, Restaurant, InventoryItem, Order, Prediction } from './supabase'
import {
  initialRestaurants,
  initialInventory,
  initialOrders,
  initialPredictions,
} from './seedData'

const STORAGE_KEYS = {
  restaurants: 'fw_data_restaurants_v2',
  inventory: 'fw_data_inventory_v2',
  orders: 'fw_data_orders_v2',
  predictions: 'fw_data_predictions_v2',
}

// ── Local Storage Helpers ───────────────────────────────────────────────────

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

// ── Unified Data Store with Supabase + Local Fallback ────────────────────────

export const dataStore = {
  // ── Restaurants ──────────────────────────────────────────────────────────
  async getRestaurants(): Promise<Restaurant[]> {
    try {
      const { data, error } = await supabase.from('restaurants').select('*').order('name')
      if (!error && data && data.length > 0) {
        setStored(STORAGE_KEYS.restaurants, data)
        return data as Restaurant[]
      }
    } catch {}
    return getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
  },

  async addRestaurant(item: Omit<Restaurant, 'id' | 'created_at'>): Promise<Restaurant> {
    const newId = crypto.randomUUID()
    const newRecord: Restaurant = {
      id: newId,
      created_at: new Date().toISOString(),
      ...item,
    }

    try {
      await supabase.from('restaurants').insert([newRecord])
    } catch {}

    const current = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
    const updated = [newRecord, ...current]
    setStored(STORAGE_KEYS.restaurants, updated)
    return newRecord
  },

  async updateRestaurant(id: string, updates: Partial<Restaurant>): Promise<void> {
    try {
      await supabase.from('restaurants').update(updates).eq('id', id)
    } catch {}

    const current = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
    const updated = current.map(r => r.id === id ? { ...r, ...updates } : r)
    setStored(STORAGE_KEYS.restaurants, updated)
  },

  async deleteRestaurant(id: string): Promise<void> {
    try {
      await supabase.from('restaurants').delete().eq('id', id)
    } catch {}

    const current = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
    const updated = current.filter(r => r.id !== id)
    setStored(STORAGE_KEYS.restaurants, updated)
  },

  // ── Inventory ────────────────────────────────────────────────────────────
  async getInventory(): Promise<any[]> {
    try {
      const { data, error } = await supabase.from('inventory').select('*, restaurants(name)').order('date', { ascending: false })
      if (!error && data && data.length > 0) {
        setStored(STORAGE_KEYS.inventory, data)
        return data
      }
    } catch {}

    const list = getStored<InventoryItem>(STORAGE_KEYS.inventory, initialInventory as unknown as InventoryItem[])
    const rests = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
    const restMap = Object.fromEntries(rests.map(r => [r.id, r.name]))

    return list.map(item => ({
      ...item,
      restaurants: { name: restMap[item.restaurant_id] || 'Unknown Branch' },
    }))
  },

  async addInventory(item: any): Promise<void> {
    const newId = crypto.randomUUID()
    const newRecord = { id: newId, ...item }
    try {
      await supabase.from('inventory').insert([newRecord])
    } catch {}

    const current = getStored<InventoryItem>(STORAGE_KEYS.inventory, initialInventory as unknown as InventoryItem[])
    setStored(STORAGE_KEYS.inventory, [newRecord, ...current])
  },

  async updateInventory(id: string, updates: any): Promise<void> {
    try {
      await supabase.from('inventory').update(updates).eq('id', id)
    } catch {}

    const current = getStored<InventoryItem>(STORAGE_KEYS.inventory, initialInventory as unknown as InventoryItem[])
    setStored(STORAGE_KEYS.inventory, current.map(i => i.id === id ? { ...i, ...updates } : i))
  },

  async deleteInventory(id: string): Promise<void> {
    try {
      await supabase.from('inventory').delete().eq('id', id)
    } catch {}

    const current = getStored<InventoryItem>(STORAGE_KEYS.inventory, initialInventory as unknown as InventoryItem[])
    setStored(STORAGE_KEYS.inventory, current.filter(i => i.id !== id))
  },

  // ── Orders ───────────────────────────────────────────────────────────────
  async getOrders(): Promise<any[]> {
    try {
      const { data, error } = await supabase.from('orders').select('*, restaurants(name)').order('date', { ascending: false })
      if (!error && data && data.length > 0) {
        setStored(STORAGE_KEYS.orders, data)
        return data
      }
    } catch {}

    const list = getStored<Order>(STORAGE_KEYS.orders, initialOrders as unknown as Order[])
    const rests = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
    const restMap = Object.fromEntries(rests.map(r => [r.id, r.name]))

    return list.map(o => ({
      ...o,
      restaurants: { name: restMap[o.restaurant_id] || 'Unknown Branch' },
    }))
  },

  async addOrder(order: any): Promise<void> {
    const newId = crypto.randomUUID()
    const newRecord = { id: newId, ...order }
    try {
      await supabase.from('orders').insert([newRecord])
    } catch {}

    const current = getStored<Order>(STORAGE_KEYS.orders, initialOrders as unknown as Order[])
    setStored(STORAGE_KEYS.orders, [newRecord, ...current])
  },

  async updateOrder(id: string, updates: any): Promise<void> {
    try {
      await supabase.from('orders').update(updates).eq('id', id)
    } catch {}

    const current = getStored<Order>(STORAGE_KEYS.orders, initialOrders as unknown as Order[])
    setStored(STORAGE_KEYS.orders, current.map(o => o.id === id ? { ...o, ...updates } : o))
  },

  async deleteOrder(id: string): Promise<void> {
    try {
      await supabase.from('orders').delete().eq('id', id)
    } catch {}

    const current = getStored<Order>(STORAGE_KEYS.orders, initialOrders as unknown as Order[])
    setStored(STORAGE_KEYS.orders, current.filter(o => o.id !== id))
  },

  // ── Predictions ──────────────────────────────────────────────────────────
  async getPredictions(): Promise<any[]> {
    try {
      const { data, error } = await supabase.from('predictions').select('*, restaurants(name)').order('date', { ascending: false })
      if (!error && data && data.length > 0) {
        setStored(STORAGE_KEYS.predictions, data)
        return data
      }
    } catch {}

    const list = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions as unknown as Prediction[])
    const rests = getStored<Restaurant>(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
    const restMap = Object.fromEntries(rests.map(r => [r.id, r.name]))

    return list.map(p => ({
      ...p,
      restaurants: { name: restMap[p.restaurant_id] || 'General' },
    }))
  },

  async addPrediction(pred: any): Promise<void> {
    const newId = crypto.randomUUID()
    const newRecord = { id: newId, ...pred }
    try {
      await supabase.from('predictions').insert([newRecord])
    } catch {}

    const current = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions as unknown as Prediction[])
    setStored(STORAGE_KEYS.predictions, [newRecord, ...current])
  },

  async deletePrediction(id: string): Promise<void> {
    try {
      await supabase.from('predictions').delete().eq('id', id)
    } catch {}

    const current = getStored<Prediction>(STORAGE_KEYS.predictions, initialPredictions as unknown as Prediction[])
    setStored(STORAGE_KEYS.predictions, current.filter(p => p.id !== id))
  },

  // ── Reset to Initial Dataset ─────────────────────────────────────────────
  resetToDefault(): void {
    setStored(STORAGE_KEYS.restaurants, initialRestaurants as unknown as Restaurant[])
    setStored(STORAGE_KEYS.inventory, initialInventory as unknown as InventoryItem[])
    setStored(STORAGE_KEYS.orders, initialOrders as unknown as Order[])
    setStored(STORAGE_KEYS.predictions, initialPredictions as unknown as Prediction[])
  },
}
