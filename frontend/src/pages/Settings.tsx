import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useForm } from 'react-hook-form'
import { supabase } from '../lib/supabase'
import { Settings as SettingsIcon, User, Key, Database, Server } from 'lucide-react'
import toast from 'react-hot-toast'
import { useQuery } from '@tanstack/react-query'
import { mlApi } from '../lib/api'

import { dataStore } from '../lib/dataStore'
import { useQueryClient } from '@tanstack/react-query'

export default function Settings() {
  const qc = useQueryClient()
  const { user } = useAuth()
  const [tab, setTab] = useState<'profile' | 'api' | 'supabase'>('profile')
  const [saving, setSaving] = useState(false)

  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: () => mlApi.health(),
    retry: 1,
  })

  const { register, handleSubmit } = useForm({
    defaultValues: {
      full_name: user?.user_metadata?.full_name ?? '',
      email: user?.email ?? '',
    },
  })

  const saveProfile = async (data: any) => {
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ data: { full_name: data.full_name } })
    setSaving(false)
    if (error) toast.error(error.message)
    else toast.success('Profile updated!')
  }

  const tabs = [
    { id: 'profile',  label: 'Profile',    icon: User },
    { id: 'api',      label: 'ML API',     icon: Server },
    { id: 'supabase', label: 'Database',   icon: Database },
  ] as const

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your profile, API connections and database configuration</p>
      </div>

      {/* Tab strip */}
      <div style={{
        display: 'flex', gap: '4px', background: 'rgba(99,102,241,0.08)',
        borderRadius: 'var(--radius-sm)', padding: '4px', marginBottom: '24px',
        width: 'fit-content', border: '1px solid var(--border)',
      }}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className="btn"
            style={{
              background: tab === id ? 'var(--gradient-primary)' : 'transparent',
              color: tab === id ? 'white' : 'var(--text-secondary)',
              border: 'none',
              boxShadow: tab === id ? 'var(--shadow-glow)' : 'none',
            }}
          >
            <Icon style={{ width: 15 }} /> {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="glass-card" style={{ maxWidth: 520 }}>
          <div className="section-title"><User style={{ width: 18 }} /> My Profile</div>
          <form onSubmit={handleSubmit(saveProfile)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" {...register('full_name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" value={user?.email ?? ''} disabled style={{ opacity: 0.6 }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Email cannot be changed here</span>
            </div>
            <div className="form-group">
              <label className="form-label">User ID</label>
              <input className="form-input" value={user?.id ?? ''} disabled style={{ opacity: 0.5, fontSize: 12 }} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Sign In</label>
              <input className="form-input" value={user?.last_sign_in_at?.slice(0, 19).replace('T', ' ') ?? ''} disabled style={{ opacity: 0.6 }} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: 'fit-content' }}>
              {saving ? <span className="spinner" /> : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {tab === 'api' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: 600 }}>
          <div className="glass-card">
            <div className="section-title"><Server style={{ width: 18 }} /> FastAPI ML Backend</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>API URL</span>
                <code style={{ fontSize: 13, color: 'var(--cyan-400)' }}>{import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Status</span>
                <span className={`badge ${health?.data ? 'badge-green' : 'badge-red'}`}>
                  {health?.data ? '● Online' : '● Offline'}
                </span>
              </div>
              {health?.data && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Models Loaded</span>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {Object.keys((health.data as any)?.models ?? {}).map(m => (
                        <span key={m} className="badge badge-purple" style={{ fontSize: 11 }}>{m.replace(/_/g, ' ')}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Features</span>
                    <span style={{ color: 'var(--text-primary)' }}>{(health.data as any)?.features} features</span>
                  </div>
                </>
              )}
            </div>
            <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(0,0,0,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 13 }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '6px' }}>Start the backend:</p>
              <code style={{ color: 'var(--cyan-400)' }}>uvicorn app.api:app --reload --port 8000</code>
            </div>
          </div>

          <div className="glass-card">
            <div className="section-title"><Key style={{ width: 18 }} /> API Endpoints Reference</div>
            {[
              ['GET /health',         'Health check + loaded models'],
              ['GET /models',         'List available models and features'],
              ['GET /metrics',        'Model performance metrics (MAE, RMSE, R²)'],
              ['GET /metrics/cv',     'Cross-validation summary'],
              ['GET /metrics/ablation','Ablation study results'],
              ['POST /predict',       'Single food waste prediction'],
              ['POST /predict/batch', 'Batch predictions'],
            ].map(([ep, desc]) => (
              <div key={ep} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <code style={{ color: 'var(--purple-400)', fontSize: 13 }}>{ep}</code>
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'supabase' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: 640 }}>
          <div className="glass-card">
            <div className="section-title"><Database style={{ width: 18 }} /> Supabase Configuration</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Project URL</span>
                <code style={{ fontSize: 12, color: 'var(--cyan-400)', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {import.meta.env.VITE_SUPABASE_URL}
                </code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Anon Key</span>
                <code style={{ fontSize: 12, color: 'var(--text-muted)' }}>{'*'.repeat(20)} (hidden)</code>
              </div>
            </div>
          </div>

          <div className="glass-card">
            <div className="section-title"><Database style={{ width: 18 }} /> Sample Dataset & Local Storage</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: '14px', lineHeight: 1.5 }}>
              Populate the dashboard and all CRUD tables with the real project dataset (10 restaurant branches, 15 inventory items, 25 daily orders & sales records, and 10 ML predictions).
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  dataStore.resetToDefault()
                  qc.invalidateQueries()
                  toast.success('🌱 Sample dataset loaded into all pages!')
                }}
              >
                🌱 Reload Sample Dataset (All Tables)
              </button>
            </div>
          </div>

          <div className="glass-card">
            <div className="section-title"><Database style={{ width: 18 }} /> Required Tables SQL</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: '12px' }}>
              Run this SQL in your Supabase SQL Editor to create all required tables:
            </p>
            <pre style={{
              background: 'rgba(0,0,0,0.5)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
              padding: '16px', fontSize: '11px', color: 'var(--cyan-400)', overflowX: 'auto', lineHeight: 1.6,
            }}>{`-- Restaurants
CREATE TABLE restaurants (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT now(),
  name        TEXT NOT NULL,
  city        TEXT,
  region      TEXT,
  center_type TEXT CHECK (center_type IN ('TYPE_A','TYPE_B','TYPE_C')),
  op_area     FLOAT,
  status      TEXT DEFAULT 'active',
  manager     TEXT,
  phone       TEXT,
  email       TEXT
);

-- Inventory
CREATE TABLE inventory (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at    TIMESTAMPTZ DEFAULT now(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  item_name     TEXT NOT NULL,
  category      TEXT,
  quantity_kg   FLOAT,
  unit_cost     FLOAT,
  date          DATE,
  notes         TEXT
);

-- Orders
CREATE TABLE orders (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at       TIMESTAMPTZ DEFAULT now(),
  restaurant_id    UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  date             DATE,
  food_prepared_kg FLOAT,
  food_sold_kg     FLOAT,
  food_waste_kg    FLOAT,
  num_orders       INT,
  revenue          FLOAT,
  notes            TEXT
);

-- Predictions
CREATE TABLE predictions (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at       TIMESTAMPTZ DEFAULT now(),
  restaurant_id    UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  model_used       TEXT,
  predicted_waste_kg FLOAT,
  input_features   JSONB,
  assessment       TEXT,
  date             DATE
);

-- Enable RLS on all tables
ALTER TABLE restaurants  ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory    ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders       ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions  ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users full access
CREATE POLICY "auth_all" ON restaurants  FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON inventory    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON orders       FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON predictions  FOR ALL USING (auth.role() = 'authenticated');`}</pre>
          </div>
        </div>
      )}
    </div>
  )
}
