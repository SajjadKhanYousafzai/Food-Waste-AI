-- ============================================================
-- FoodWaste AI — Sample Seed Data from Real Dataset
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Optional: ensure open access if you want anonymous read/write
DROP POLICY IF EXISTS "anon_read_restaurants" ON restaurants;
CREATE POLICY "anon_read_restaurants" ON restaurants FOR ALL USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_read_inventory" ON inventory;
CREATE POLICY "anon_read_inventory" ON inventory FOR ALL USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_read_orders" ON orders;
CREATE POLICY "anon_read_orders" ON orders FOR ALL USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_read_predictions" ON predictions;
CREATE POLICY "anon_read_predictions" ON predictions FOR ALL USING (true) WITH CHECK (true);

-- 1. Insert Restaurants
INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000001', 'Branch #10 — Downtown Gourmet Bistro', 'City #590', 'Region #56', 'TYPE_B', 6.3, 'active', 'Sarah Jenkins', '+1 (555) 100-1000', 'branch10@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000002', 'Branch #11 — Westside QuickEats Hub', 'City #679', 'Region #56', 'TYPE_A', 3.7, 'active', 'Alex Rivera', '+1 (555) 123-1077', 'branch11@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000003', 'Branch #13 — Metro Central Diner', 'City #590', 'Region #56', 'TYPE_B', 6.7, 'active', 'Michael Chen', '+1 (555) 146-1154', 'branch13@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000004', 'Branch #14 — Northgate Fresh Express', 'City #654', 'Region #56', 'TYPE_C', 2.7, 'active', 'Emily Watson', '+1 (555) 169-1231', 'branch14@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000005', 'Branch #17 — Bayside Burger & Grill', 'City #517', 'Region #56', 'TYPE_A', 3.2, 'active', 'David Miller', '+1 (555) 192-1308', 'branch17@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000006', 'Branch #20 — Harborview FastFood Cafe', 'City #522', 'Region #56', 'TYPE_A', 4.0, 'active', 'Jessica Taylor', '+1 (555) 215-1385', 'branch20@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000007', 'Branch #23 — East Park Kitchen', 'City #698', 'Region #23', 'TYPE_A', 3.4, 'active', 'James Anderson', '+1 (555) 238-1462', 'branch23@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000008', 'Branch #24 — Valley Food Center', 'City #614', 'Region #85', 'TYPE_B', 3.6, 'active', 'Rachel Thomas', '+1 (555) 261-1539', 'branch24@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000009', 'Branch #26 — Summit Heights Eatery', 'City #515', 'Region #77', 'TYPE_C', 3.0, 'active', 'Daniel White', '+1 (555) 284-1616', 'branch26@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)
VALUES ('10000000-0000-0000-0000-000000000010', 'Branch #27 — Riverside Food Hub', 'City #713', 'Region #85', 'TYPE_A', 4.5, 'active', 'Lisa Harris', '+1 (555) 307-1693', 'branch27@foodwaste-ai.com')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- 2. Insert Inventory Items
INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Raw Chicken Breast', 'Meat & Poultry', 240.5, 4.5, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Ground Beef 80/20', 'Meat & Poultry', 185.0, 5.2, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Basmati Rice', 'Grains & Pasta', 350.0, 1.8, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 'Frozen French Fries', 'Frozen Foods', 210.0, 2.1, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', 'Vegetable Cooking Oil', 'Oils & Sauces', 120.0, 3.4, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000006', 'Sesame Burger Buns', 'Bakery', 450.0, 0.65, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000007', 'Fresh Romaine Lettuce', 'Produce', 85.0, 2.3, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000008', 'Cheddar Cheese Slices', 'Dairy', 95.0, 4.8, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000009', 'Tomato Ketchup & Sauces', 'Oils & Sauces', 140.0, 2.9, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000010', 'Soft Drink Soda Syrup', 'Beverages', 80.0, 6.5, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', 'Pizza Flour Blend', 'Bakery', 260.0, 1.2, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000002', 'Frozen Mozzarella', 'Dairy', 115.0, 5.8, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000003', 'Fresh Yellow Onions', 'Produce', 90.0, 1.4, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000004', 'Mayonnaise & Dressings', 'Oils & Sauces', 75.0, 3.6, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)
VALUES ('20000000-0000-0000-0000-000000000015', '10000000-0000-0000-0000-000000000005', 'Crispy Bacon Rashers', 'Meat & Poultry', 65.0, 7.2, '2024-06-15', 'Optimal temperature stored in cold storage')
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Orders & Food Waste Records
INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '2024-06-02', 986.32, 898.56, 87.76, 3016, 84189.8, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '2024-06-03', 665.45, 605.61, 59.84, 2100, 54451.98, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', '2024-06-04', 1177.65, 1072.0, 105.65, 3678, 96893.63, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', '2024-06-05', 358.36, 325.74, 32.62, 1107, 30102.92, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', '2024-06-06', 311.81, 283.79, 28.02, 982, 26677.43, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000006', '2024-06-07', 324.0, 294.74, 29.26, 1024, 27802.99, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000007', '2024-06-08', 489.85, 445.96, 43.89, 1441, 42188.5, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000008', '2024-06-09', 579.11, 527.44, 51.67, 1804, 48429.62, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000009', '2024-06-10', 241.82, 220.02, 21.8, 726, 19868.09, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000010', '2024-06-11', 673.29, 612.64, 60.65, 2059, 53931.41, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', '2024-06-12', 262.03, 238.66, 23.37, 820, 23332.83, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000001', '2024-06-13', 457.86, 416.45, 41.41, 1388, 38580.48, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000001', '2024-06-14', 262.82, 239.37, 23.45, 787, 22528.38, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000001', '2024-06-15', 293.86, 267.66, 26.2, 895, 27923.24, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000015', '10000000-0000-0000-0000-000000000001', '2024-06-16', 507.11, 461.25, 45.86, 1565, 41550.84, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000016', '10000000-0000-0000-0000-000000000001', '2024-06-17', 262.26, 238.48, 23.78, 804, 25727.07, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000017', '10000000-0000-0000-0000-000000000001', '2024-06-18', 171.4, 155.99, 15.41, 509, 16726.82, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000018', '10000000-0000-0000-0000-000000000001', '2024-06-19', 253.16, 230.53, 22.63, 796, 21050.58, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000019', '10000000-0000-0000-0000-000000000001', '2024-06-20', 974.22, 886.2, 88.02, 3048, 78753.77, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000020', '10000000-0000-0000-0000-000000000001', '2024-06-21', 359.65, 327.53, 32.12, 1124, 28795.45, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000021', '10000000-0000-0000-0000-000000000001', '2024-06-22', 678.84, 617.94, 60.9, 2027, 54451.31, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000022', '10000000-0000-0000-0000-000000000001', '2024-06-23', 711.7, 647.98, 63.72, 2260, 60751.18, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000023', '10000000-0000-0000-0000-000000000001', '2024-06-24', 303.48, 276.01, 27.47, 927, 25237.77, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000024', '10000000-0000-0000-0000-000000000001', '2024-06-25', 331.89, 301.93, 29.96, 998, 29998.71, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)
VALUES ('30000000-0000-0000-0000-000000000025', '10000000-0000-0000-0000-000000000001', '2024-06-26', 185.92, 169.18, 16.74, 540, 15865.51, 'Recorded from POS and waste scale')
ON CONFLICT (id) DO NOTHING;

-- 4. Insert ML Predictions
INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Random Forest', 14.5, '{"op_area": 6.3, "center_type": "TYPE_B"}'::jsonb, 'Low Waste (<20kg)', '2024-06-10')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Gradient Boosting', 18.8, '{"op_area": 3.7, "center_type": "TYPE_A"}'::jsonb, 'Low Waste (<20kg)', '2024-06-11')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Decision Tree', 23.1, '{"op_area": 6.7, "center_type": "TYPE_B"}'::jsonb, 'Moderate Waste', '2024-06-12')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 'Linear Regression', 27.4, '{"op_area": 2.7, "center_type": "TYPE_C"}'::jsonb, 'Moderate Waste', '2024-06-13')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', 'Random Forest', 31.7, '{"op_area": 3.2, "center_type": "TYPE_A"}'::jsonb, 'High Waste Risk', '2024-06-14')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000006', 'Gradient Boosting', 36.0, '{"op_area": 4.0, "center_type": "TYPE_A"}'::jsonb, 'High Waste Risk', '2024-06-15')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000007', 'Decision Tree', 40.3, '{"op_area": 3.4, "center_type": "TYPE_A"}'::jsonb, 'High Waste Risk', '2024-06-16')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000008', 'Linear Regression', 44.6, '{"op_area": 3.6, "center_type": "TYPE_B"}'::jsonb, 'High Waste Risk', '2024-06-17')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000009', 'Random Forest', 16.9, '{"op_area": 3.0, "center_type": "TYPE_C"}'::jsonb, 'Low Waste (<20kg)', '2024-06-18')
ON CONFLICT (id) DO NOTHING;

INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)
VALUES ('40000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000010', 'Gradient Boosting', 21.2, '{"op_area": 4.5, "center_type": "TYPE_A"}'::jsonb, 'Moderate Waste', '2024-06-19')
ON CONFLICT (id) DO NOTHING;

