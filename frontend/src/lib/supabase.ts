import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo-placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface Restaurant {
  id: string
  created_at?: string
  code?: number
  name: string
  city: string
  city_code?: number
  region: string
  region_code?: number
  center_type: 'TYPE_A' | 'TYPE_B' | 'TYPE_C'
  cuisine?: string
  op_area: number
  status: 'active' | 'inactive'
  avg_waste_kg?: number
  waste_rate_pct?: number
  monthly_revenue?: number
  monthly_sold_kg?: number
  monthly_prep_kg?: number
  food_cost?: number
  waste_loss?: number
  gross_profit?: number
  profit_margin_pct?: number
  manager: string
  phone: string
  email: string
}

export interface Profile {
  id: string
  created_at?: string
  email: string
  full_name: string
  role: 'admin' | 'restaurant'
  restaurant_id?: string
  status: 'active' | 'inactive'
}

export interface Prediction {
  id: string
  created_at?: string
  restaurant_id: string
  date: string
  prep_recommendation_kg?: number
  predicted_waste_kg?: number
  p50_kg?: number
  p75_kg?: number
  p90_kg?: number
  p95_kg?: number
  expected_waste_kg?: number
  stockout_risk_pct?: number
  critical_ratio?: number
  expected_customers?: number
  temp_c?: number
  rain_mm?: number
  is_holiday?: boolean
  is_event?: boolean
  status?: 'pending' | 'completed' | 'overridden'
  model_used: string
  notes?: string
  input_features?: Record<string, any>
  assessment?: string
}

export interface Outcome {
  id: string
  created_at?: string
  prediction_id?: string
  restaurant_id: string
  date: string
  actual_prep_kg: number
  actual_sold_kg: number
  actual_stockout_kg: number
  computed_waste_kg: number
  error_kg: number
  accuracy_badge: 'within_5' | 'off_10' | 'pending'
  notes?: string
}

export interface Alert {
  id: string
  created_at?: string
  restaurant_id?: string
  alert_type: 'warning' | 'info' | 'alert' | 'success'
  title: string
  message: string
  is_read: boolean
  severity?: 'High' | 'Medium' | 'Low' | 'Info'
  status?: 'Open' | 'In Progress' | 'Resolved' | 'Dismissed'
  owner?: string
  recommended_action?: string
  audit_trail?: { timestamp: string; user: string; action: string }[]
}

export interface InventoryItem {
  id: string
  created_at?: string
  restaurant_id: string
  item_name: string
  category: string
  quantity_kg: number
  unit_cost: number
  date: string
  notes: string
}

export interface Order {
  id: string
  created_at?: string
  restaurant_id: string
  date: string
  food_prepared_kg: number
  food_sold_kg: number
  food_waste_kg: number
  num_orders: number
  revenue: number
  notes: string
}

export interface RestaurantHistoryRecord {
  id: string
  created_at?: string
  restaurant_id: string
  date: string
  food_prepared_kg: number
  food_sold_kg: number
  food_waste_kg: number
  sold_rate_pct?: number
  waste_rate_pct?: number
  revenue: number
  food_cost: number
  gross_profit?: number
  profit_margin_pct?: number
  waste_dollar_loss: number
  num_customers: number
  predicted_prep_kg: number
  prediction_error: number
}
