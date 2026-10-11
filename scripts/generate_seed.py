import pandas as pd
import json
from pathlib import Path

DATA_FILE = Path("data/processed/restaurant_food_waste_final_dataset.csv")

if not DATA_FILE.exists():
    print("Dataset not found!")
    exit(1)

df = pd.read_csv(DATA_FILE)

# 10 Unique Restaurants from real dataset
rest_df = df[['restaurant_id', 'city_code', 'region_code', 'center_type', 'op_area']].drop_duplicates().head(10)

names = [
    'Downtown Gourmet Bistro', 'Westside QuickEats Hub', 'Metro Central Diner',
    'Northgate Fresh Express', 'Bayside Burger & Grill', 'Harborview FastFood Cafe',
    'East Park Kitchen', 'Valley Food Center', 'Summit Heights Eatery', 'Riverside Food Hub'
]
managers = [
    'Sarah Jenkins', 'Alex Rivera', 'Michael Chen', 'Emily Watson', 'David Miller',
    'Jessica Taylor', 'James Anderson', 'Rachel Thomas', 'Daniel White', 'Lisa Harris'
]

restaurants = []
rest_id_map = {}
for i, (_, row) in enumerate(rest_df.iterrows()):
    r_id = f"10000000-0000-0000-0000-0000000000{i+1:02d}"
    orig_id = int(row['restaurant_id'])
    rest_id_map[orig_id] = r_id
    restaurants.append({
        'id': r_id,
        'name': f"Branch #{orig_id} — {names[i]}",
        'city': f"City #{int(row['city_code'])}",
        'region': f"Region #{int(row['region_code'])}",
        'center_type': str(row['center_type']),
        'op_area': float(row['op_area']),
        'status': 'active',
        'manager': managers[i],
        'phone': f"+1 (555) {100+i*23:03d}-{1000+i*77:04d}",
        'email': f"branch{orig_id}@foodwaste-ai.com"
    })

# Realistic fast food inventory items
sample_inv = [
    ('Raw Chicken Breast', 'Meat & Poultry', 240.5, 4.50),
    ('Ground Beef 80/20', 'Meat & Poultry', 185.0, 5.20),
    ('Basmati Rice', 'Grains & Pasta', 350.0, 1.80),
    ('Frozen French Fries', 'Frozen Foods', 210.0, 2.10),
    ('Vegetable Cooking Oil', 'Oils & Sauces', 120.0, 3.40),
    ('Sesame Burger Buns', 'Bakery', 450.0, 0.65),
    ('Fresh Romaine Lettuce', 'Produce', 85.0, 2.30),
    ('Cheddar Cheese Slices', 'Dairy', 95.0, 4.80),
    ('Tomato Ketchup & Sauces', 'Oils & Sauces', 140.0, 2.90),
    ('Soft Drink Soda Syrup', 'Beverages', 80.0, 6.50),
    ('Pizza Flour Blend', 'Bakery', 260.0, 1.20),
    ('Frozen Mozzarella', 'Dairy', 115.0, 5.80),
    ('Fresh Yellow Onions', 'Produce', 90.0, 1.40),
    ('Mayonnaise & Dressings', 'Oils & Sauces', 75.0, 3.60),
    ('Crispy Bacon Rashers', 'Meat & Poultry', 65.0, 7.20),
]

inventory = []
for i, item in enumerate(sample_inv):
    assigned_rest = restaurants[i % len(restaurants)]
    inventory.append({
        'id': f"20000000-0000-0000-0000-0000000000{i+1:02d}",
        'restaurant_id': assigned_rest['id'],
        'item_name': item[0],
        'category': item[1],
        'quantity_kg': float(item[2]),
        'unit_cost': float(item[3]),
        'date': '2024-06-15',
        'notes': 'Optimal temperature stored in cold storage'
    })

# Real orders from dataset
order_sample = df[['restaurant_id', 'date', 'food_prepared_kg', 'food_sold_kg', 'food_waste_kg', 'num_orders', 'avg_checkout_price']].dropna().head(25)
orders = []
for i, (_, row) in enumerate(order_sample.iterrows()):
    orig_rid = int(row['restaurant_id'])
    mapped_rid = rest_id_map.get(orig_rid, restaurants[0]['id'])
    rev = round(float(row['num_orders']) * float(row['avg_checkout_price']) / 10, 2)
    orders.append({
        'id': f"30000000-0000-0000-0000-0000000000{i+1:02d}",
        'restaurant_id': mapped_rid,
        'date': str(row['date'])[:10],
        'food_prepared_kg': round(float(row['food_prepared_kg']), 2),
        'food_sold_kg': round(float(row['food_sold_kg']), 2),
        'food_waste_kg': round(float(row['food_waste_kg']), 2),
        'num_orders': int(row['num_orders']),
        'revenue': rev,
        'notes': 'Recorded from POS and waste scale'
    })

# Sample ML Predictions
models_list = ['Random Forest', 'Gradient Boosting', 'Decision Tree', 'Linear Regression']
predictions = []
for i in range(10):
    assigned_rest = restaurants[i % len(restaurants)]
    m = models_list[i % len(models_list)]
    predicted = round(14.5 + (i * 4.3) % 32.0, 2)
    assessment = 'Low Waste (<20kg)' if predicted < 20 else 'Moderate Waste' if predicted < 30 else 'High Waste Risk'
    predictions.append({
        'id': f"40000000-0000-0000-0000-0000000000{i+1:02d}",
        'restaurant_id': assigned_rest['id'],
        'model_used': m,
        'predicted_waste_kg': predicted,
        'input_features': {'op_area': assigned_rest['op_area'], 'center_type': assigned_rest['center_type']},
        'assessment': assessment,
        'date': f"2024-06-{10+i:02d}"
    })

seed_data = {
    'restaurants': restaurants,
    'inventory': inventory,
    'orders': orders,
    'predictions': predictions,
}

# Write TS/JSON file for frontend
out_ts_path = Path("frontend/src/lib/seedData.ts")
with open(out_ts_path, 'w', encoding='utf-8') as f:
    f.write("// Auto-generated from project dataset\n")
    f.write(f"export const initialRestaurants = {json.dumps(restaurants, indent=2)};\n\n")
    f.write(f"export const initialInventory = {json.dumps(inventory, indent=2)};\n\n")
    f.write(f"export const initialOrders = {json.dumps(orders, indent=2)};\n\n")
    f.write(f"export const initialPredictions = {json.dumps(predictions, indent=2)};\n")

print(f"Generated seedData.ts with {len(restaurants)} restaurants, {len(inventory)} inventory items, {len(orders)} orders, {len(predictions)} predictions.")

# Write SQL seed file for Supabase
sql_path = Path("frontend/supabase_seed_data.sql")
with open(sql_path, 'w', encoding='utf-8') as f:
    f.write("-- ============================================================\n")
    f.write("-- FoodWaste AI — Sample Seed Data from Real Dataset\n")
    f.write("-- Run this in your Supabase SQL Editor\n")
    f.write("-- ============================================================\n\n")

    # Disable RLS temporarily or insert with bypass
    f.write("-- Optional: ensure open access if you want anonymous read/write\n")
    f.write('DROP POLICY IF EXISTS "anon_read_restaurants" ON restaurants;\n')
    f.write('CREATE POLICY "anon_read_restaurants" ON restaurants FOR ALL USING (true) WITH CHECK (true);\n')
    f.write('DROP POLICY IF EXISTS "anon_read_inventory" ON inventory;\n')
    f.write('CREATE POLICY "anon_read_inventory" ON inventory FOR ALL USING (true) WITH CHECK (true);\n')
    f.write('DROP POLICY IF EXISTS "anon_read_orders" ON orders;\n')
    f.write('CREATE POLICY "anon_read_orders" ON orders FOR ALL USING (true) WITH CHECK (true);\n')
    f.write('DROP POLICY IF EXISTS "anon_read_predictions" ON predictions;\n')
    f.write('CREATE POLICY "anon_read_predictions" ON predictions FOR ALL USING (true) WITH CHECK (true);\n\n')

    f.write("-- 1. Insert Restaurants\n")
    for r in restaurants:
        f.write(f"INSERT INTO restaurants (id, name, city, region, center_type, op_area, status, manager, phone, email)\n")
        f.write(f"VALUES ('{r['id']}', '{r['name']}', '{r['city']}', '{r['region']}', '{r['center_type']}', {r['op_area']}, '{r['status']}', '{r['manager']}', '{r['phone']}', '{r['email']}')\n")
        f.write(f"ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;\n\n")

    f.write("-- 2. Insert Inventory Items\n")
    for inv in inventory:
        f.write(f"INSERT INTO inventory (id, restaurant_id, item_name, category, quantity_kg, unit_cost, date, notes)\n")
        f.write(f"VALUES ('{inv['id']}', '{inv['restaurant_id']}', '{inv['item_name']}', '{inv['category']}', {inv['quantity_kg']}, {inv['unit_cost']}, '{inv['date']}', '{inv['notes']}')\n")
        f.write(f"ON CONFLICT (id) DO NOTHING;\n\n")

    f.write("-- 3. Insert Orders & Food Waste Records\n")
    for o in orders:
        f.write(f"INSERT INTO orders (id, restaurant_id, date, food_prepared_kg, food_sold_kg, food_waste_kg, num_orders, revenue, notes)\n")
        f.write(f"VALUES ('{o['id']}', '{o['restaurant_id']}', '{o['date']}', {o['food_prepared_kg']}, {o['food_sold_kg']}, {o['food_waste_kg']}, {o['num_orders']}, {o['revenue']}, '{o['notes']}')\n")
        f.write(f"ON CONFLICT (id) DO NOTHING;\n\n")

    f.write("-- 4. Insert ML Predictions\n")
    for p in predictions:
        feat_json = json.dumps(p['input_features'])
        f.write(f"INSERT INTO predictions (id, restaurant_id, model_used, predicted_waste_kg, input_features, assessment, date)\n")
        f.write(f"VALUES ('{p['id']}', '{p['restaurant_id']}', '{p['model_used']}', {p['predicted_waste_kg']}, '{feat_json}'::jsonb, '{p['assessment']}', '{p['date']}')\n")
        f.write(f"ON CONFLICT (id) DO NOTHING;\n\n")

print(f"Wrote supabase_seed_data.sql.")
