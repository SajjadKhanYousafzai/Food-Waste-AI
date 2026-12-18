import os
from pathlib import Path
import urllib.request
import json
import sys


def _load_env():
    env_path = Path(__file__).resolve().parents[1] / "frontend" / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())


_load_env()
base_url = (os.environ.get("SUPABASE_URL") or os.environ.get("VITE_SUPABASE_URL", "")).rstrip("/")
KEY = os.environ.get("SUPABASE_ANON_KEY") or os.environ.get("VITE_SUPABASE_ANON_KEY", "")
if not base_url or not KEY:
    raise RuntimeError("Missing SUPABASE_URL / SUPABASE_ANON_KEY (set in environment or frontend/.env).")
URL = f"{base_url}/rest/v1/"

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

