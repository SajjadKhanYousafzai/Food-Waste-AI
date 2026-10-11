import urllib.request
import json

KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwaW1jemJmdnFraWlzenZxcmlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE2NTQ4MDAsImV4cCI6MjEwNzIzMDgwMH0._OoiJQf-Jw0HxTZzbIfJqVZbrKWk1U8DvmTny6MfOhk"
URL = "https://bpimczbfvqkiiszvqrik.supabase.co"

# 1. Fetch all orders
req = urllib.request.Request(
    f"{URL}/rest/v1/orders?select=id,date&order=id.asc",
    headers={"apikey": KEY, "Authorization": f"Bearer {KEY}"}
)

with urllib.request.urlopen(req) as resp:
    orders = json.loads(resp.read().decode())

print(f"Fetched {len(orders)} orders from Supabase.")

# 2. Update each order with progressive dates in June 2024
for i, o in enumerate(orders):
    day = (i % 28) + 1
    new_date = f"2024-06-{day:02d}"
    order_id = o['id']
    
    patch_req = urllib.request.Request(
        f"{URL}/rest/v1/orders?id=eq.{order_id}",
        data=json.dumps({"date": new_date}).encode('utf-8'),
        headers={
            "apikey": KEY,
            "Authorization": f"Bearer {KEY}",
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
        },
        method="PATCH"
    )
    try:
        with urllib.request.urlopen(patch_req) as p_resp:
            pass
    except Exception as e:
        print(f"Failed to update order {order_id}: {e}")

print(f"Successfully updated {len(orders)} order dates to progressive June 2024 dates!")
