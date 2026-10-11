import re

# Update seedData.ts
with open("d:/Project/restaurant-food-management-ml/frontend/src/lib/seedData.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Replace orders dates progressively
order_count = 0
def replace_order_date(match):
    global order_count
    order_count += 1
    day = (order_count % 28) + 1
    return f'"date": "2024-06-{day:02d}",'

# Find the initialOrders section
orders_start = content.find("export const initialOrders = [")
if orders_start != -1:
    before = content[:orders_start]
    orders_part = content[orders_start:]
    orders_part = re.sub(r'"date": "2018-01-01",', replace_order_date, orders_part)
    with open("d:/Project/restaurant-food-management-ml/frontend/src/lib/seedData.ts", "w", encoding="utf-8") as f:
        f.write(before + orders_part)
    print(f"Updated {order_count} order dates in seedData.ts")

# Update supabase_seed_data.sql
with open("d:/Project/restaurant-food-management-ml/frontend/supabase_seed_data.sql", "r", encoding="utf-8") as f:
    sql = f.read()

sql_count = 0
def replace_sql_date(match):
    global sql_count
    sql_count += 1
    day = (sql_count % 28) + 1
    return f", '2024-06-{day:02d}',"

sql_orders_start = sql.find("-- 3. Insert Orders")
if sql_orders_start != -1:
    before_sql = sql[:sql_orders_start]
    after_sql = sql[sql_orders_start:]
    after_sql = re.sub(r", '2018-01-01',", replace_sql_date, after_sql)
    with open("d:/Project/restaurant-food-management-ml/frontend/supabase_seed_data.sql", "w", encoding="utf-8") as f:
        f.write(before_sql + after_sql)
    print(f"Updated {sql_count} order dates in supabase_seed_data.sql")
