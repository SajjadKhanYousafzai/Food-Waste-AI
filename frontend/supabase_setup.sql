-- ============================================================
-- FoodWaste AI — Supabase Database Setup
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- ── Restaurants ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS restaurants (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT now(),
  name        TEXT NOT NULL,
  city        TEXT,
  region      TEXT,
  center_type TEXT CHECK (center_type IN ('TYPE_A','TYPE_B','TYPE_C')),
  op_area     FLOAT,
  status      TEXT DEFAULT 'active' CHECK (status IN ('active','inactive')),
  manager     TEXT,
  phone       TEXT,
  email       TEXT
);

-- ── Inventory ─────────────────────────────────────────────────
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

-- ── Orders / Sales ────────────────────────────────────────────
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

-- ── ML Predictions ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS predictions (
  id                 UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at         TIMESTAMPTZ DEFAULT now(),
  restaurant_id      UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  model_used         TEXT,
  predicted_waste_kg FLOAT,
  input_features     JSONB,
  assessment         TEXT,
  date               DATE
);

-- ── User Profiles (mirrors auth.users) ───────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT,
  full_name  TEXT,
  role       TEXT DEFAULT 'staff',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory   ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;

-- Full access for authenticated users
CREATE POLICY "authenticated_all" ON restaurants  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "authenticated_all" ON inventory    FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "authenticated_all" ON orders       FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "authenticated_all" ON predictions  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "view_all_profiles" ON profiles     FOR SELECT USING (true);
CREATE POLICY "update_own_profile" ON profiles    FOR UPDATE USING (auth.uid() = id);

-- ── Auto-create profile on signup ────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
