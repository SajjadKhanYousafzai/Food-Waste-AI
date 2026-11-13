-- ============================================================
-- 🌿 WasteWatch ERP — Complete Supabase Database Setup
-- ============================================================
-- HOW TO RUN:
--   1. Go to your Supabase project → SQL Editor → New Query
--   2. Paste this ENTIRE file and click Run
--   3. All tables, policies, indexes, and seed data will be created
-- ============================================================

-- Enable UUID extension (already enabled on most Supabase projects)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE 1: restaurants
-- ============================================================
-- Stores each physical restaurant / branch in the network.
-- One row = one location. Referenced by all other tables.
-- ============================================================
CREATE TABLE IF NOT EXISTS restaurants (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at      TIMESTAMPTZ DEFAULT now(),
  code            INT UNIQUE,                                 -- numeric shortcode e.g. 43, 13, 10
  name            TEXT NOT NULL,                              -- display name e.g. 'Restaurant 43'
  city            TEXT DEFAULT 'City 654',
  city_code       INT DEFAULT 654,
  region          TEXT DEFAULT 'Region 56',
  region_code     INT DEFAULT 56,
  center_type     TEXT DEFAULT 'TYPE_C',
  cuisine         TEXT DEFAULT 'Thai',                        -- Thai, Italian, Indian, Burgers…
  op_area         FLOAT DEFAULT 2.7,                          -- operational area (100s m²)
  status          TEXT DEFAULT 'active',
  avg_waste_kg    FLOAT DEFAULT 33.56,                        -- rolling avg daily waste
  waste_rate_pct  FLOAT DEFAULT 7.03,                         -- waste as % of food prepared
  monthly_revenue FLOAT DEFAULT 124800,
  monthly_sold_kg FLOAT DEFAULT 11850,
  monthly_prep_kg FLOAT DEFAULT 12730,
  food_cost       FLOAT DEFAULT 38190,
  waste_loss      FLOAT DEFAULT 2640,
  gross_profit    FLOAT DEFAULT 86610,
  profit_margin_pct FLOAT DEFAULT 69.4,
  manager         TEXT DEFAULT 'Alex Rivera',
  phone           TEXT DEFAULT '+1 (555) 019-2834',
  email           TEXT DEFAULT 'manager@wastewatch.io'
);

-- Ensure all columns exist even if the table already existed from an older migration
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS code INT;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS city_code INT DEFAULT 654;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS region_code INT DEFAULT 56;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS cuisine TEXT DEFAULT 'Thai';
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS avg_waste_kg FLOAT DEFAULT 33.56;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS waste_rate_pct FLOAT DEFAULT 7.03;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS monthly_revenue FLOAT DEFAULT 124800;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS monthly_sold_kg FLOAT DEFAULT 11850;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS monthly_prep_kg FLOAT DEFAULT 12730;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS food_cost FLOAT DEFAULT 38190;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS waste_loss FLOAT DEFAULT 2640;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS gross_profit FLOAT DEFAULT 86610;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS profit_margin_pct FLOAT DEFAULT 69.4;

-- ============================================================
-- TABLE 2: profiles
-- ============================================================
-- Linked to Supabase Auth (auth.users). Every authenticated
-- user gets one profile row.
-- Roles:
--   admin      → corporate admin — sees ALL restaurants
--   restaurant → store manager  — sees ONLY their restaurant
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  email         TEXT NOT NULL,
  full_name     TEXT,
  role          TEXT DEFAULT 'restaurant'
                CHECK (role IN ('admin', 'restaurant')),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  status        TEXT DEFAULT 'active'
                CHECK (status IN ('active', 'inactive'))
);

-- ============================================================
-- TABLE 3: predictions
-- ============================================================
-- Daily ML forecast records. One row = one day's prediction
-- for one restaurant. Managers run /predict and the result
-- is stored here along with input context.
-- ============================================================
CREATE TABLE IF NOT EXISTS predictions (
  id                      UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at              TIMESTAMPTZ DEFAULT now(),
  restaurant_id           UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  date                    DATE NOT NULL,

  -- ML Output (Newsvendor Quantile Model)
  prep_recommendation_kg  FLOAT NOT NULL,    -- Optimal prep quantity
  p50_kg                  FLOAT DEFAULT 395, -- Median demand forecast
  p75_kg                  FLOAT DEFAULT 412, -- 75th percentile demand
  p90_kg                  FLOAT DEFAULT 439, -- 90th percentile demand
  p95_kg                  FLOAT DEFAULT 452, -- 95th percentile demand
  expected_waste_kg       FLOAT DEFAULT 17,  -- prep - p50 (expected leftover)

  -- Risk metrics
  stockout_risk_pct       FLOAT DEFAULT 25.0, -- probability of running out
  critical_ratio          FLOAT DEFAULT 0.75, -- Newsvendor CR = c_waste/(c_waste+c_stockout)

  -- Context / Environmental Features
  expected_customers      INT DEFAULT 1500,
  temp_c                  FLOAT DEFAULT 24.0,
  rain_mm                 FLOAT DEFAULT 0.0,
  is_holiday              BOOLEAN DEFAULT false,
  is_event                BOOLEAN DEFAULT false,

  -- Metadata
  status   TEXT DEFAULT 'pending'
           CHECK (status IN ('pending', 'completed', 'overridden')),
  model_used TEXT DEFAULT 'Quantile LightGBM + Newsvendor CR=0.75',
  notes    TEXT DEFAULT '',

  UNIQUE (restaurant_id, date)   -- one prediction per restaurant per day
);

-- ============================================================
-- TABLE 4: outcomes
-- ============================================================
-- Actuals recorded by the store manager after each day closes.
-- ERP formula: food_prepared = food_sold + food_waste
-- This table closes the feedback loop for model improvement.
-- ============================================================
CREATE TABLE IF NOT EXISTS outcomes (
  id                  UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at          TIMESTAMPTZ DEFAULT now(),
  prediction_id       UUID REFERENCES predictions(id) ON DELETE SET NULL,
  restaurant_id       UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  date                DATE NOT NULL,

  -- Actuals (kg) — ERP formula: actual_prep_kg = actual_sold_kg + computed_waste_kg
  actual_prep_kg      FLOAT NOT NULL,  -- total food prepared today
  actual_sold_kg      FLOAT NOT NULL,  -- food sold / consumed
  actual_stockout_kg  FLOAT DEFAULT 0.0,
  computed_waste_kg   FLOAT NOT NULL,  -- prep - sold (physical waste)

  -- Financial
  revenue             FLOAT DEFAULT 0.0,   -- daily revenue from sales
  food_cost           FLOAT DEFAULT 0.0,   -- COGS for the day
  waste_dollar_loss   FLOAT DEFAULT 0.0,   -- financial value of wasted food

  -- Accuracy
  error_kg            FLOAT DEFAULT 0.0,   -- |actual_prep - predicted_prep|
  accuracy_badge      TEXT DEFAULT 'pending'
                      CHECK (accuracy_badge IN ('within_5', 'off_10', 'pending')),
  notes               TEXT DEFAULT '',

  UNIQUE (restaurant_id, date)
);

-- ============================================================
-- TABLE 5: restaurant_history
-- ============================================================
-- Aggregated daily summary for each restaurant (analytics view).
-- Populated by inserting one row per day after outcomes are recorded.
-- Used by Admin Dashboard charts and Restaurant Performance page.
-- ============================================================
CREATE TABLE IF NOT EXISTS restaurant_history (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at       TIMESTAMPTZ DEFAULT now(),
  restaurant_id    UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  date             DATE NOT NULL,

  -- Mass flow (ERP: prepared = sold + waste)
  food_prepared_kg FLOAT DEFAULT 0.0,
  food_sold_kg     FLOAT DEFAULT 0.0,
  food_waste_kg    FLOAT DEFAULT 0.0,
  sold_rate_pct    FLOAT GENERATED ALWAYS AS (
    CASE WHEN food_prepared_kg > 0
         THEN ROUND((food_sold_kg / food_prepared_kg * 100)::numeric, 2)
         ELSE 0.0 END
  ) STORED,

  -- Financials
  revenue          FLOAT DEFAULT 0.0,
  food_cost        FLOAT DEFAULT 0.0,
  gross_profit     FLOAT GENERATED ALWAYS AS (revenue - food_cost) STORED,
  waste_dollar_loss FLOAT DEFAULT 0.0,
  num_customers    INT DEFAULT 0,

  -- Predictions comparison
  predicted_prep_kg FLOAT DEFAULT 0.0,
  prediction_error  FLOAT DEFAULT 0.0,

  UNIQUE (restaurant_id, date)
);

-- ============================================================
-- TABLE 6: alerts
-- ============================================================
-- System-generated alerts for admin and restaurant managers.
-- Can be read/dismissed per user.
-- ============================================================
CREATE TABLE IF NOT EXISTS alerts (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at    TIMESTAMPTZ DEFAULT now(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,  -- NULL = network-wide
  alert_type    TEXT DEFAULT 'warning'
                CHECK (alert_type IN ('warning', 'info', 'alert', 'success')),
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  is_read       BOOLEAN DEFAULT false
);

-- ============================================================
-- TABLE 7: orders  (transaction-level, optional)
-- ============================================================
-- Raw daily order records. Granular source data that feeds
-- into restaurant_history aggregations.
-- ============================================================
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

-- ============================================================
-- TABLE 8: inventory  (stock management, optional)
-- ============================================================
-- Per-item inventory tracking for each restaurant.
-- Supports raw ingredient analysis and procurement planning.
-- ============================================================
CREATE TABLE IF NOT EXISTS inventory (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at    TIMESTAMPTZ DEFAULT now(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  item_name     TEXT NOT NULL,
  category      TEXT,          -- 'Protein', 'Vegetables', 'Grains', etc.
  quantity_kg   FLOAT,
  unit_cost     FLOAT,         -- cost per kg
  date          DATE,
  notes         TEXT DEFAULT ''
);

-- ============================================================
-- PERFORMANCE INDEXES
-- ============================================================
-- Speed up the most common dashboard queries:
-- "give me all data for restaurant X in date range Y→Z"
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_predictions_rest_date
  ON predictions (restaurant_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_outcomes_rest_date
  ON outcomes (restaurant_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_history_rest_date
  ON restaurant_history (restaurant_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_orders_rest_date
  ON orders (restaurant_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_alerts_rest_created
  ON alerts (restaurant_id, created_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
-- Enable RLS on every table that holds tenant data.
-- ============================================================
ALTER TABLE restaurants         ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE outcomes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_history  ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts              ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders              ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory           ENABLE ROW LEVEL SECURITY;

-- ── Helper: get the current user's role from profiles ─────────
-- Returns 'admin' or 'restaurant' (or NULL if not logged in)
CREATE OR REPLACE FUNCTION auth.user_role() RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ── Helper: get the current user's restaurant_id ──────────────
CREATE OR REPLACE FUNCTION auth.my_restaurant_id() RETURNS UUID AS $$
  SELECT restaurant_id FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ============================================================
-- RLS POLICIES — Using SIMPLE open policies for DEVELOPMENT
-- ============================================================
-- These allow ALL reads and writes so your demo/dev works
-- without authentication. Once you go to PRODUCTION, replace
-- them with the multi-tenant policies in the comment block below.
-- ============================================================

-- restaurants
CREATE POLICY "dev_all_restaurants" ON restaurants FOR ALL USING (true) WITH CHECK (true);

-- profiles
CREATE POLICY "dev_all_profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);

-- predictions
CREATE POLICY "dev_all_predictions" ON predictions FOR ALL USING (true) WITH CHECK (true);

-- outcomes
CREATE POLICY "dev_all_outcomes" ON outcomes FOR ALL USING (true) WITH CHECK (true);

-- restaurant_history
CREATE POLICY "dev_all_history" ON restaurant_history FOR ALL USING (true) WITH CHECK (true);

-- alerts
CREATE POLICY "dev_all_alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);

-- orders
CREATE POLICY "dev_all_orders" ON orders FOR ALL USING (true) WITH CHECK (true);

-- inventory
CREATE POLICY "dev_all_inventory" ON inventory FOR ALL USING (true) WITH CHECK (true);

/*
============================================================
PRODUCTION MULTI-TENANT RLS POLICIES
============================================================
When you're ready to go live, DROP the dev policies above
and run these instead. They enforce tenant isolation so
restaurant managers only see their own data.

-- Drop dev policies first:
DROP POLICY IF EXISTS "dev_all_restaurants"       ON restaurants;
DROP POLICY IF EXISTS "dev_all_profiles"          ON profiles;
DROP POLICY IF EXISTS "dev_all_predictions"       ON predictions;
DROP POLICY IF EXISTS "dev_all_outcomes"          ON outcomes;
DROP POLICY IF EXISTS "dev_all_history"           ON restaurant_history;
DROP POLICY IF EXISTS "dev_all_alerts"            ON alerts;
DROP POLICY IF EXISTS "dev_all_orders"            ON orders;
DROP POLICY IF EXISTS "dev_all_inventory"         ON inventory;

-- RESTAURANTS: admin sees all, manager sees only their own
CREATE POLICY "rls_restaurants_select" ON restaurants
  FOR SELECT TO authenticated USING (
    auth.user_role() = 'admin'
    OR id = auth.my_restaurant_id()
  );

-- PROFILES: users see only their own profile; admin sees all
CREATE POLICY "rls_profiles_select" ON profiles
  FOR SELECT TO authenticated USING (
    id = auth.uid()
    OR auth.user_role() = 'admin'
  );
CREATE POLICY "rls_profiles_update" ON profiles
  FOR UPDATE TO authenticated USING (id = auth.uid());

-- PREDICTIONS: admin sees all; manager sees only own restaurant
CREATE POLICY "rls_predictions_select" ON predictions
  FOR SELECT TO authenticated USING (
    auth.user_role() = 'admin'
    OR restaurant_id = auth.my_restaurant_id()
  );
CREATE POLICY "rls_predictions_insert" ON predictions
  FOR INSERT TO authenticated WITH CHECK (
    restaurant_id = auth.my_restaurant_id()
    OR auth.user_role() = 'admin'
  );
CREATE POLICY "rls_predictions_update" ON predictions
  FOR UPDATE TO authenticated USING (
    restaurant_id = auth.my_restaurant_id()
    OR auth.user_role() = 'admin'
  );
CREATE POLICY "rls_predictions_delete" ON predictions
  FOR DELETE TO authenticated USING (
    restaurant_id = auth.my_restaurant_id()
    OR auth.user_role() = 'admin'
  );

-- OUTCOMES: same pattern
CREATE POLICY "rls_outcomes_select" ON outcomes
  FOR SELECT TO authenticated USING (
    auth.user_role() = 'admin'
    OR restaurant_id = auth.my_restaurant_id()
  );
CREATE POLICY "rls_outcomes_insert" ON outcomes
  FOR INSERT TO authenticated WITH CHECK (
    restaurant_id = auth.my_restaurant_id()
    OR auth.user_role() = 'admin'
  );
CREATE POLICY "rls_outcomes_update" ON outcomes
  FOR UPDATE TO authenticated USING (
    restaurant_id = auth.my_restaurant_id()
    OR auth.user_role() = 'admin'
  );

-- DEMO / CLIENT PERMISSIONS: Allow anon key to read & record outcomes and predictions
DROP POLICY IF EXISTS "anon_restaurants_all" ON restaurants;
CREATE POLICY "anon_restaurants_all" ON restaurants FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_predictions_all" ON predictions;
CREATE POLICY "anon_predictions_all" ON predictions FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_outcomes_all" ON outcomes;
CREATE POLICY "anon_outcomes_all" ON outcomes FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_alerts_all" ON alerts;
CREATE POLICY "anon_alerts_all" ON alerts FOR ALL TO anon USING (true) WITH CHECK (true);

-- RESTAURANT HISTORY: same pattern
CREATE POLICY "rls_history_select" ON restaurant_history
  FOR SELECT TO authenticated USING (
    auth.user_role() = 'admin'
    OR restaurant_id = auth.my_restaurant_id()
  );
CREATE POLICY "rls_history_insert" ON restaurant_history
  FOR INSERT TO authenticated WITH CHECK (
    restaurant_id = auth.my_restaurant_id()
    OR auth.user_role() = 'admin'
  );

-- ALERTS: admin sees all; manager sees own + network-wide (NULL restaurant_id)
CREATE POLICY "rls_alerts_select" ON alerts
  FOR SELECT TO authenticated USING (
    auth.user_role() = 'admin'
    OR restaurant_id = auth.my_restaurant_id()
    OR restaurant_id IS NULL
  );

-- ORDERS + INVENTORY
CREATE POLICY "rls_orders_select" ON orders
  FOR SELECT TO authenticated USING (
    auth.user_role() = 'admin'
    OR restaurant_id = auth.my_restaurant_id()
  );
CREATE POLICY "rls_inventory_select" ON inventory
  FOR SELECT TO authenticated USING (
    auth.user_role() = 'admin'
    OR restaurant_id = auth.my_restaurant_id()
  );
============================================================
*/

-- ============================================================
-- TRIGGER: Auto-create profile on user sign-up
-- ============================================================
-- When a user signs up via Supabase Auth, automatically
-- create a matching profiles row with default role 'restaurant'.
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'restaurant')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SEED DATA: Demo Restaurants
-- ============================================================
-- First update any existing branches to map codes and telemetry
UPDATE restaurants SET code = 10, cuisine = 'Bistro & Cafe', avg_waste_kg = 71.7, waste_rate_pct = 7.1 WHERE id = '10000000-0000-0000-0000-000000000001' OR name ILIKE '%10%' OR name ILIKE '%Bistro%';
UPDATE restaurants SET code = 11, cuisine = 'Mediterranean Hub', avg_waste_kg = 31.4, waste_rate_pct = 4.2 WHERE id = '10000000-0000-0000-0000-000000000002' OR name ILIKE '%11%' OR name ILIKE '%QuickEats%';
UPDATE restaurants SET code = 13, cuisine = 'American Diner', avg_waste_kg = 92.1, waste_rate_pct = 8.4 WHERE id = '10000000-0000-0000-0000-000000000003' OR name ILIKE '%13%' OR name ILIKE '%Diner%';

-- Explicitly ensure Restaurant 43 exists with the known master UUID
INSERT INTO restaurants (id, code, name, city, city_code, region, region_code, center_type, cuisine, op_area, status, avg_waste_kg, waste_rate_pct, manager, email)
VALUES ('10000000-0000-0000-0000-000000000043', 43, 'Restaurant 43', 'City 654', 654, 'Region 56', 56, 'TYPE_C', 'Thai', 2.7, 'active', 80.8, 6.9, 'Alex Rivera', 'restaurant43@wastewatch.io')
ON CONFLICT (id) DO UPDATE SET code = 43, cuisine = 'Thai', avg_waste_kg = 80.8, waste_rate_pct = 6.9;

-- Also update by name if Restaurant 43 already existed with a different random UUID
UPDATE restaurants SET code = 43, cuisine = 'Thai', avg_waste_kg = 80.8, waste_rate_pct = 6.9 WHERE (code IS NULL OR code = 43) AND (name ILIKE '%43%' OR name ILIKE '%Thai%');

INSERT INTO restaurants (code, name, city, city_code, region, region_code, center_type, cuisine, op_area, status, avg_waste_kg, waste_rate_pct, manager, email)
VALUES
  (43,  'Restaurant 43',  'City 654', 654, 'Region 56', 56, 'TYPE_C', 'Thai',               2.7, 'active', 80.8, 6.9, 'Alex Rivera',   'restaurant43@wastewatch.io'),
  (13,  'Restaurant 13',  'City 590', 590, 'Region 56', 56, 'TYPE_B', 'American Diner',      6.7, 'active', 92.1, 8.4, 'Michael Chen',  'restaurant13@wastewatch.io'),
  (10,  'Restaurant 10',  'City 590', 590, 'Region 56', 56, 'TYPE_B', 'Bistro & Cafe',       6.3, 'active', 71.7, 7.1, 'Sarah Jenkins', 'restaurant10@wastewatch.io'),
  (137, 'Restaurant 137', 'City 522', 522, 'Region 56', 56, 'TYPE_A', 'Italian Trattoria',   4.5, 'active', 66.4, 6.8, 'Marco Rossi',   'restaurant137@wastewatch.io'),
  (52,  'Restaurant 52',  'City 679', 679, 'Region 56', 56, 'TYPE_B', 'QuickEats Express',   3.8, 'active', 64.9, 6.5, 'Elena Gilbert', 'restaurant52@wastewatch.io'),
  (64,  'Restaurant 64',  'City 517', 517, 'Region 56', 56, 'TYPE_A', 'Japanese Sushi',      3.2, 'active', 18.2, 1.9, 'Kenji Sato',    'restaurant64@wastewatch.io'),
  (110, 'Restaurant 110', 'City 522', 522, 'Region 56', 56, 'TYPE_A', 'Green Salad Bar',     2.9, 'active', 19.5, 2.1, 'Olivia Brown',  'restaurant110@wastewatch.io'),
  (11,  'Restaurant 11',  'City 679', 679, 'Region 56', 56, 'TYPE_A', 'Mediterranean Hub',   3.7, 'active', 31.4, 4.2, 'David Miller',  'restaurant11@wastewatch.io'),
  (22,  'Restaurant 22',  'City 501', 501, 'Region 56', 56, 'TYPE_B', 'Burger & Grill',      4.1, 'active', 45.2, 5.8, 'James Wilson',  'restaurant22@wastewatch.io'),
  (88,  'Restaurant 88',  'City 612', 612, 'Region 56', 56, 'TYPE_C', 'Indian Curry House',  3.0, 'active', 28.7, 3.9, 'Priya Patel',   'restaurant88@wastewatch.io')
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- SEED DATA: Demo Predictions (for Restaurant 43)
-- ============================================================
-- First get the UUID for restaurant 43, then insert predictions
INSERT INTO predictions (
  restaurant_id, date, prep_recommendation_kg, p50_kg, p75_kg, p90_kg, p95_kg,
  expected_waste_kg, stockout_risk_pct, expected_customers, temp_c, status
)
SELECT
  r.id,
  dates.d::DATE,
  412 + (random() * 20 - 10),   -- slight random variation
  395,
  412,
  439,
  452,
  17,
  25.0,
  1500 + floor(random() * 300)::INT,
  24.0 + random() * 6,
  CASE WHEN dates.d::DATE < CURRENT_DATE THEN 'completed' ELSE 'pending' END
FROM
  restaurants r,
  (SELECT generate_series(
    CURRENT_DATE - INTERVAL '30 days',
    CURRENT_DATE,
    INTERVAL '1 day'
  ) AS d) AS dates
WHERE r.code = 43
ON CONFLICT (restaurant_id, date) DO NOTHING;

-- ============================================================
-- SEED DATA: Demo Outcomes (actuals for completed predictions)
-- ============================================================
INSERT INTO outcomes (
  restaurant_id, date, actual_prep_kg, actual_sold_kg, computed_waste_kg,
  revenue, food_cost, waste_dollar_loss, error_kg, accuracy_badge
)
SELECT
  r.id,
  dates.d::DATE,
  410 + (random() * 25 - 12)::FLOAT,       -- actual prep
  390 + (random() * 20 - 10)::FLOAT,       -- actual sold
  20 + (random() * 15)::FLOAT,             -- waste = prep - sold
  8500 + (random() * 2000)::FLOAT,         -- revenue
  3200 + (random() * 800)::FLOAT,          -- food cost (COGS)
  180 + (random() * 120)::FLOAT,           -- waste dollar loss
  (random() * 15)::FLOAT,                  -- prediction error
  CASE WHEN random() < 0.7 THEN 'within_5' ELSE 'off_10' END
FROM
  restaurants r,
  (SELECT generate_series(
    CURRENT_DATE - INTERVAL '30 days',
    CURRENT_DATE - INTERVAL '1 day',
    INTERVAL '1 day'
  ) AS d) AS dates
WHERE r.code = 43
ON CONFLICT (restaurant_id, date) DO NOTHING;

-- ============================================================
-- SEED DATA: Restaurant History (daily aggregated analytics)
-- ============================================================
INSERT INTO restaurant_history (
  restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg,
  revenue, food_cost, waste_dollar_loss, num_customers, predicted_prep_kg, prediction_error
)
SELECT
  r.id,
  dates.d::DATE,
  410 + (random() * 25 - 12)::FLOAT,
  390 + (random() * 20 - 10)::FLOAT,
  20 + (random() * 15)::FLOAT,
  8500 + (random() * 2000)::FLOAT,
  3200 + (random() * 800)::FLOAT,
  180 + (random() * 120)::FLOAT,
  1450 + floor(random() * 300)::INT,
  412 + (random() * 15 - 7)::FLOAT,
  (random() * 15)::FLOAT
FROM
  restaurants r,
  (SELECT generate_series(
    CURRENT_DATE - INTERVAL '90 days',
    CURRENT_DATE - INTERVAL '1 day',
    INTERVAL '1 day'
  ) AS d) AS dates
WHERE r.code = 43
ON CONFLICT (restaurant_id, date) DO NOTHING;

-- ============================================================
-- SEED DATA: System Alerts
-- ============================================================
INSERT INTO alerts (restaurant_id, alert_type, title, message)
SELECT r.id, 'warning', 'Top 5% Network Waste', '#43 waste rate reached 6.9% (top 5% network tier)'
FROM restaurants r WHERE r.code = 43
ON CONFLICT DO NOTHING;

INSERT INTO alerts (alert_type, title, message)
VALUES
  ('alert', 'Missing Telemetry', '#24 missing outcomes for 175 consecutive days'),
  ('info',  'Weekend Surge Notice', 'Saturday network demand expected to produce +27% more waste')
ON CONFLICT DO NOTHING;

-- ============================================================
-- VERIFY: Check row counts after seeding
-- ============================================================
SELECT 'restaurants'        AS table_name, COUNT(*) AS rows FROM restaurants
UNION ALL
SELECT 'profiles',           COUNT(*) FROM profiles
UNION ALL
SELECT 'predictions',        COUNT(*) FROM predictions
UNION ALL
SELECT 'outcomes',           COUNT(*) FROM outcomes
UNION ALL
SELECT 'restaurant_history', COUNT(*) FROM restaurant_history
UNION ALL
SELECT 'alerts',             COUNT(*) FROM alerts
UNION ALL
SELECT 'orders',             COUNT(*) FROM orders
UNION ALL
SELECT 'inventory',          COUNT(*) FROM inventory
ORDER BY table_name;
