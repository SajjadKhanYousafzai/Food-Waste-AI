import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      restaurants: {
        Row: Restaurant
        Insert: Omit<Restaurant, 'id' | 'created_at'>
        Update: Partial<Omit<Restaurant, 'id' | 'created_at'>>
      }
      inventory: {
        Row: InventoryItem
        Insert: Omit<InventoryItem, 'id' | 'created_at'>
        Update: Partial<Omit<InventoryItem, 'id' | 'created_at'>>
      }
      predictions: {
        Row: Prediction
        Insert: Omit<Prediction, 'id' | 'created_at'>
        Update: Partial<Omit<Prediction, 'id' | 'created_at'>>
      }
      orders: {
        Row: Order
        Insert: Omit<Order, 'id' | 'created_at'>
        Update: Partial<Omit<Order, 'id' | 'created_at'>>
      }
    }
  }
}

export interface Restaurant {
  id: string
  created_at: string
  name: string
  city: string
  region: string
  center_type: 'TYPE_A' | 'TYPE_B' | 'TYPE_C'
  op_area: number
  status: 'active' | 'inactive'
  manager: string
  phone: string
  email: string
}

export interface InventoryItem {
  id: string
  created_at: string
  restaurant_id: string
  item_name: string
  category: string
  quantity_kg: number
  unit_cost: number
  date: string
  notes: string
}

export interface Prediction {
  id: string
  created_at: string
  restaurant_id: string
  model_used: string
  predicted_waste_kg: number
  input_features: Record<string, number>
  assessment: string
  date: string
}

export interface Order {
  id: string
  created_at: string
  restaurant_id: string
  date: string
  food_prepared_kg: number
  food_sold_kg: number
  food_waste_kg: number
  num_orders: number
  revenue: number
  notes: string
}
