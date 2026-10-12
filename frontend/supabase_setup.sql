-- ============================================================
-- 🌿 WasteWatch — Supabase Complete Database Schema
-- Run this in your Supabase SQL Editor (SQL Editor -> New Query)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 1. Restaurants ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS restaurants (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at      TIMESTAMPTZ DEFAULT now(),
  code            INT,                                        -- e.g. 43, 13, 10
  name            TEXT NOT NULL,                              -- e.g. 'Restaurant 43' or 'Branch #43 — Thai Spice'
  city            TEXT DEFAULT 'City 654',
  city_code       INT DEFAULT 654,
  region          TEXT DEFAULT 'Region 56',
  region_code     INT DEFAULT 56,
  center_type     TEXT DEFAULT 'TYPE_C' CHECK (center_type IN ('TYPE_A', 'TYPE_B', 'TYPE_C')),
  cuisine         TEXT DEFAULT 'Thai',                       -- 'Thai', 'Italian', 'Indian', 'Burgers', 'Mexican', etc.
  op_area         FLOAT DEFAULT 2.7,                         -- in m² or 100s m²
  status          TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  avg_waste_kg    FLOAT DEFAULT 33.56,
  waste_rate_pct  FLOAT DEFAULT 7.03,
  manager         TEXT DEFAULT 'Alex Rivera',
  phone           TEXT DEFAULT '+1 (555) 019-2834',
  email           TEXT DEFAULT 'restaurant43@wastewatch.io'
);

-- ── 2. User Profiles (Linked to auth.users) ───────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  email         TEXT NOT NULL,
  full_name     TEXT,
  role          TEXT DEFAULT 'restaurant' CHECK (role IN ('admin', 'restaurant')),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  status        TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive'))
);

-- ── 3. Predictions / Daily Forecasts ──────────────────────────
CREATE TABLE IF NOT EXISTS predictions (
  id                      UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at              TIMESTAMPTZ DEFAULT now(),
  restaurant_id           UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  date                    DATE NOT NULL,
  prep_recommendation_kg  FLOAT NOT NULL,                      -- e.g. 412 kg
  p50_kg                  FLOAT DEFAULT 395,
  p75_kg                  FLOAT DEFAULT 412,
  p90_kg                  FLOAT DEFAULT 439,
  p95_kg                  FLOAT DEFAULT 452,
  expected_waste_kg       FLOAT DEFAULT 17,
  stockout_risk_pct       FLOAT DEFAULT 25.0,                  -- 25%
  critical_ratio          FLOAT DEFAULT 0.75,                  -- Newsvendor CR=0.75
  expected_customers      INT DEFAULT 1500,
  temp_c                  FLOAT DEFAULT 24.0,
  rain_mm                 FLOAT DEFAULT 0.0,
  is_holiday              BOOLEAN DEFAULT false,
  is_event                BOOLEAN DEFAULT false,
  status                  TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'overridden')),
  model_used              TEXT DEFAULT 'Quantile LightGBM + Newsvendor CR=0.75',
  notes                   TEXT DEFAULT ''
);

-- ── 4. Outcomes (Actuals Recorded by Manager) ─────────────────
CREATE TABLE IF NOT EXISTS outcomes (
  id                  UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at          TIMESTAMPTZ DEFAULT now(),
  prediction_id       UUID REFERENCES predictions(id) ON DELETE SET NULL,
  restaurant_id       UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  date                DATE NOT NULL,
  actual_prep_kg      FLOAT NOT NULL,                          -- e.g. 418 kg
  actual_sold_kg      FLOAT NOT NULL,                          -- e.g. 395 kg
  actual_stockout_kg  FLOAT DEFAULT 0.0,
  computed_waste_kg   FLOAT NOT NULL,                          -- prep - sold
  error_kg            FLOAT DEFAULT 0.0,
  accuracy_badge      TEXT DEFAULT 'within_5' CHECK (accuracy_badge IN ('within_5', 'off_10', 'pending')),
  notes               TEXT DEFAULT ''
);

-- ── 5. System Alerts ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alerts (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at    TIMESTAMPTZ DEFAULT now(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  alert_type    TEXT DEFAULT 'warning' CHECK (alert_type IN ('warning', 'info', 'alert', 'success')),
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  is_read       BOOLEAN DEFAULT false
);

-- ── 6. Orders & Inventory (Dataset / Analytics tables) ────────
CREATE TABLE IF NOT EXISTS orders (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at       TIMESTAMPTZ DEFAULT now(),
  restaurant_id    UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  date             DATE,
  food_prepared_kg FLOAT,
  food_sold_kg     FLOAT,
  food_waste_kg    FLOAT,
  num_orders       INT,
  revenue          FLOAT,
  notes            TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS inventory (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at    TIMESTAMPTZ DEFAULT now(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  item_name     TEXT NOT NULL,
  category      TEXT,
  quantity_kg   FLOAT,
  unit_cost     FLOAT,
  date          DATE,
  notes         TEXT DEFAULT ''
);

-- ── 7. Row Level Security (RLS) ───────────────────────────────
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE outcomes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts      ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory   ENABLE ROW LEVEL SECURITY;

-- Allow read/write for all users (or authenticated) so dev and demo operate smoothly
CREATE POLICY "public_read_restaurants" ON restaurants FOR SELECT USING (true);
CREATE POLICY "public_write_restaurants" ON restaurants FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public_read_profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "public_write_profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public_read_predictions" ON predictions FOR SELECT USING (true);
CREATE POLICY "public_write_predictions" ON predictions FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public_read_outcomes" ON outcomes FOR SELECT USING (true);
CREATE POLICY "public_write_outcomes" ON outcomes FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public_read_alerts" ON alerts FOR SELECT USING (true);
CREATE POLICY "public_write_alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public_read_orders" ON orders FOR SELECT USING (true);
CREATE POLICY "public_write_orders" ON orders FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public_read_inventory" ON inventory FOR SELECT USING (true);
CREATE POLICY "public_write_inventory" ON inventory FOR ALL USING (true) WITH CHECK (true);

-- ── 8. Seed Demo Restaurants (Key ones from wireframe) ────────
INSERT INTO restaurants (code, name, city, city_code, region, region_code, center_type, cuisine, op_area, status, avg_waste_kg, waste_rate_pct, manager, email)
VALUES
  (43, 'Restaurant 43', '654', 654, '56', 56, 'TYPE_C', 'Thai', 2.7, 'active', 80.8, 6.9, 'Alex Rivera', 'restaurant43@wastewatch.io'),
  (13, 'Restaurant 13', '590', 590, '56', 56, 'TYPE_B', 'American Diner', 6.7, 'active', 92.1, 8.4, 'Michael Chen', 'restaurant13@wastewatch.io'),
  (10, 'Restaurant 10', '590', 590, '56', 56, 'TYPE_B', 'Bistro & Cafe', 6.3, 'active', 71.7, 7.1, 'Sarah Jenkins', 'restaurant10@wastewatch.io'),
  (137, 'Restaurant 137', '522', 522, '56', 56, 'TYPE_A', 'Italian Trattoria', 4.5, 'active', 66.4, 6.8, 'Marco Rossi', 'restaurant137@wastewatch.io'),
  (52, 'Restaurant 52', '679', 679, '56', 56, 'TYPE_B', 'QuickEats Express', 3.8, 'active', 64.9, 6.5, 'Elena Gilbert', 'restaurant52@wastewatch.io'),
  (64, 'Restaurant 64', '517', 517, '56', 56, 'TYPE_A', 'Japanese Sushi', 3.2, 'active', 18.2, 1.9, 'Kenji Sato', 'restaurant64@wastewatch.io'),
  (110, 'Restaurant 110', '522', 522, '56', 56, 'TYPE_A', 'Green Salad Bar', 2.9, 'active', 19.5, 2.1, 'Olivia Brown', 'restaurant110@wastewatch.io'),
  (11, 'Restaurant 11', '679', 679, '56', 56, 'TYPE_A', 'Mediterranean Hub', 3.7, 'active', 31.4, 4.2, 'David Miller', 'restaurant11@wastewatch.io')
ON CONFLICT DO NOTHING;

-- ── 9. Seed Alerts ───────────────────────────────────────────
INSERT INTO alerts (alert_type, title, message)
VALUES
  ('warning', 'Top 5% Network Waste', '#43 waste rate reached 6.9% (top 5% network tier)'),
  ('alert', 'Missing Telemetry', '#24 missing outcomes for 175 consecutive days'),
  ('info', 'Weekend Surge Notice', 'Saturday network demand expected to produce +27% more waste')
ON CONFLICT DO NOTHING;
