import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Search, Brain, Zap } from 'lucide-react'
import { supabase, Prediction } from '../lib/supabase'
import { mlApi, PredictRequest } from '../lib/api'
import { dataStore } from '../lib/dataStore'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

const MODELS = ['random_forest', 'gradient_boosting', 'decision_tree', 'linear_regression']

export default function Predictions() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['predictions'],
    queryFn: () => dataStore.getPredictions(),
  })
  const { data: restaurants } = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => dataStore.getRestaurants(),
  })

  const { register, handleSubmit, watch, reset } = useForm<PredictRequest & { restaurant_id_str: string }>({
    defaultValues: {
      model_name: 'random_forest', year: 2024, month: 6, week: 24,
      day_of_week: 2, restaurant_id: 55, city_code: 4, region_code: 56,
      center_type: 1, op_area: 4, unique_meals: 5, dominant_category: 1,
      dominant_cuisine: 1, avg_checkout_price: 150, avg_base_price: 130,
      emailer_promo_rate: 0.3, homepage_feature_rate: 0.2, is_weekend: 0,
      is_holiday: 0, temperature_c: 28, restaurant_id_str: '',
    },
  })

  const [result, setResult] = useState<any>(null)

  const predictMutation = useMutation({
    mutationFn: async (form: any) => {
      const { restaurant_id_str, ...payload } = form
      const res = await mlApi.predict(payload)
      return { result: res.data, restaurantId: restaurant_id_str }
    },
    onSuccess: async ({ result: r, restaurantId }) => {
      setResult(r)
      await dataStore.addPrediction({
        restaurant_id: restaurantId || null,
        model_used: r.model_name,
        predicted_waste_kg: r.predicted_waste_kg,
        input_features: r.features_used,
        assessment: r.assessment,
        date: new Date().toISOString().slice(0, 10),
      })
      qc.invalidateQueries({ queryKey: ['predictions'] })
      toast.success('Prediction saved!')
    },
    onError: () => toast.error('ML API error. Is the backend running?'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dataStore.deletePrediction(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['predictions'] }); toast.success('Deleted') },
  })

  const list = (data ?? []).filter((p: any) =>
    p.model_used?.toLowerCase().includes(search.toLowerCase())
  )

  const wasteColor = (kg: number) => kg < 10 ? 'var(--green-400)' : kg < 20 ? 'var(--amber-400)' : 'var(--red-400)'

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Predictions</h1>
        <p>Run ML predictions and view historical results</p>
      </div>

      {/* Prediction Form */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showForm ? '20px' : 0 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>
            <Zap style={{ color: 'var(--purple-400)' }} /> Run a New Prediction
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            <Brain /> {showForm ? 'Hide Form' : 'Open Predictor'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit(d => predictMutation.mutate(d))}>
            <div className="grid-4" style={{ marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">Model</label>
                <select className="form-select" {...register('model_name')}>
                  {MODELS.map(m => <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Restaurant (for saving)</label>
                <select className="form-select" {...register('restaurant_id_str')}>
                  <option value="">— Select —</option>
                  {(restaurants ?? []).map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <input className="form-input" type="number" {...register('year', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Month</label>
                <input className="form-input" type="number" min={1} max={12} {...register('month', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Week</label>
                <input className="form-input" type="number" min={1} max={53} {...register('week', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Day of Week (0-6)</label>
                <input className="form-input" type="number" min={0} max={6} {...register('day_of_week', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Avg Checkout Price</label>
                <input className="form-input" type="number" step="0.01" {...register('avg_checkout_price', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Avg Base Price</label>
                <input className="form-input" type="number" step="0.01" {...register('avg_base_price', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Op Area (m²)</label>
                <input className="form-input" type="number" step="0.1" {...register('op_area', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Temperature (°C)</label>
                <input className="form-input" type="number" step="0.1" {...register('temperature_c', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Emailer Promo Rate</label>
                <input className="form-input" type="number" step="0.01" min={0} max={1} {...register('emailer_promo_rate', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Homepage Feature Rate</label>
                <input className="form-input" type="number" step="0.01" min={0} max={1} {...register('homepage_feature_rate', { valueAsNumber: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Is Weekend</label>
                <select className="form-select" {...register('is_weekend', { valueAsNumber: true })}>
                  <option value={0}>No</option>
                  <option value={1}>Yes</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Is Holiday</label>
                <select className="form-select" {...register('is_holiday', { valueAsNumber: true })}>
                  <option value={0}>No</option>
                  <option value={1}>Yes</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Unique Meals</label>
                <input className="form-input" type="number" {...register('unique_meals', { valueAsNumber: true })} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={predictMutation.isPending}>
                {predictMutation.isPending ? <span className="spinner" /> : <><Zap /> Predict Now</>}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => { reset(); setResult(null) }}>Reset</button>
            </div>

            {/* Result */}
            {result && (
              <div style={{ marginTop: '20px' }}>
                <div className="prediction-result">
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {result.model_name} Prediction
                  </div>
                  <div className="prediction-value">{result.predicted_waste_kg.toFixed(2)}</div>
                  <div className="prediction-unit">kg food waste</div>
                  <div style={{ marginTop: '12px' }}>
                    <span className={`badge ${result.predicted_waste_kg < 10 ? 'badge-green' : result.predicted_waste_kg < 20 ? 'badge-amber' : 'badge-red'}`}>
                      {result.assessment}
                    </span>
                  </div>
                </div>
                {/* All model comparison */}
                <div className="grid-4" style={{ marginTop: '16px' }}>
                  {Object.entries(result.all_model_predictions).map(([model, val]: [string, any]) => (
                    <div key={model} className="stat-card">
                      <div className="stat-label">{model}</div>
                      <div className="stat-value" style={{ fontSize: 20, color: wasteColor(val) }}>{(val as number).toFixed(2)}<span style={{ fontSize: 12, color: 'var(--text-muted)' }}> kg</span></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}
      </div>

      {/* History Table */}
      <div className="table-toolbar">
        <div className="search-input-wrap">
          <Search />
          <input className="form-input" placeholder="Search by model…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="empty-state"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : list.length === 0 ? (
          <div className="empty-state">
            <Brain />
            <h3>No predictions yet</h3>
            <p>Run a prediction above to see results here</p>
          </div>
        ) : (
          <table>
            <thead><tr>
              <th>Date</th><th>Restaurant</th><th>Model</th><th>Predicted Waste</th><th>Assessment</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {list.map((p: any) => (
                <tr key={p.id}>
                  <td>{p.date || p.created_at?.slice(0, 10)}</td>
                  <td>{p.restaurants?.name ?? '—'}</td>
                  <td><span className="badge badge-purple">{p.model_used}</span></td>
                  <td><strong style={{ color: wasteColor(p.predicted_waste_kg) }}>{p.predicted_waste_kg?.toFixed(2)} kg</strong></td>
                  <td>
                    <span className={`badge ${p.predicted_waste_kg < 10 ? 'badge-green' : p.predicted_waste_kg < 20 ? 'badge-amber' : 'badge-red'}`}>
                      {p.predicted_waste_kg < 10 ? 'Low' : p.predicted_waste_kg < 20 ? 'Moderate' : 'High'} Waste
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm('Delete prediction?')) deleteMutation.mutate(p.id) }}>
                      <Trash2 style={{ width: 14 }} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
