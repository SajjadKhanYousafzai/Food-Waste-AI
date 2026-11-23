import urllib.request
import json
import sys

URL = 'https://bpimczbfvqkiiszvqrik.supabase.co/rest/v1/'
KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwaW1jemJmdnFraWlzenZxcmlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE2NTQ4MDAsImV4cCI6MjEwNzIzMDgwMH0._OoiJQf-Jw0HxTZzbIfJqVZbrKWk1U8DvmTny6MfOhk'

tables = ['restaurants', 'predictions', 'outcomes', 'profiles', 'alerts', 'orders', 'inventory', 'restaurant_history']

headers = {
    'apikey': KEY,
    'Authorization': f'Bearer {KEY}',
    'Content-Type': 'application/json'
}

print('=== SUPABASE CONNECTION & TABLE AUDIT ===')
for t in tables:
    req = urllib.request.Request(f'{URL}{t}?select=*&limit=5', headers=headers)
    req.add_header('Prefer', 'count=exact')
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            content_range = resp.headers.get('Content-Range', 'unknown')
            body = resp.read().decode('utf-8')
            data = json.loads(body)
            print(f'Table [{t}]: CONNECTED | Total rows (Range): {content_range} | Samples returned: {len(data)}')
            if data and len(data) > 0:
                print(f'   Sample row keys: {list(data[0].keys())}')
                if t == 'restaurants':
                    for r in data[:3]:
                        print(f"   -> #{r.get('code', '?')} {r.get('name', '')} (id: {r.get('id', '')})")
                elif t == 'predictions':
                    for p in data[:3]:
                        print(f"   -> Pred ID: {p.get('id', '')} | Rest: {p.get('restaurant_id', '')} | Date: {p.get('date', '')} | Prep: {p.get('prep_recommendation_kg', '')}")
                elif t == 'outcomes':
                    for o in data[:3]:
                        print(f"   -> Outcome ID: {o.get('id', '')} | Rest: {o.get('restaurant_id', '')} | Date: {o.get('date', '')} | Waste: {o.get('computed_waste_kg', '')}")
    except urllib.error.HTTPError as e:
        err_msg = e.read().decode('utf-8')
        print(f'Table [{t}]: HTTPError {e.code} - {err_msg}')
    except Exception as e:
        print(f'Table [{t}]: Connection Error: {e}')

