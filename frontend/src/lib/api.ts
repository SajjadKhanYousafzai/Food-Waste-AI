import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

export interface PredictRequest {
  model_name: string
  year: number
  month: number
  week: number
  day_of_week: number
  restaurant_id: number
  city_code: number
  region_code: number
  center_type: number
  op_area: number
  unique_meals: number
  dominant_category: number
  dominant_cuisine: number
  avg_checkout_price: number
  avg_base_price: number
  emailer_promo_rate: number
  homepage_feature_rate: number
  is_weekend: number
  is_holiday: number
  temperature_c: number
}

export interface PredictResponse {
  model_name: string
  predicted_waste_kg: number
  all_model_predictions: Record<string, number>
  assessment: string
  features_used: string[]
  adaptive_offset_applied?: number
  feedback_samples_count?: number
}

export interface FeedbackRequest {
  restaurant_id: number
  actual_prep_kg: number
  actual_sold_kg: number
  actual_waste_kg: number
  predicted_waste_kg: number
  notes?: string
  features?: Record<string, any>
}

export interface FeedbackStatus {
  status: string
  feedback_samples: number
  restaurant_biases: Record<string, number>
  last_updated: string | null
  model_retrain_status: string
}

export interface ModelMetrics {
  Model: string
  MAE: number
  RMSE: number
  'R2 Score': number
}

export const mlApi = {
  predict: (data: PredictRequest) => api.post<PredictResponse>('/predict', data),
  getMetrics: () => api.get<any>('/metrics').then(res => (res.data?.results || res.data) as ModelMetrics[]),
  getModels: () => api.get('/models'),
  health: () => api.get('/health'),
  submitFeedback: (data: FeedbackRequest) => api.post<{ status: string; message: string; updated_adaptive_bias: number }>('/outcomes/feedback', data),
  getFeedbackStatus: () => api.get<FeedbackStatus>('/model/feedback-status'),
  retrainModel: () => api.post<{ status: string; message: string }>('/retrain'),
}
