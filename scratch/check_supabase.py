import urllib.request
import json

KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwaW1jemJmdnFraWlzenZxcmlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE2NTQ4MDAsImV4cCI6MjEwNzIzMDgwMH0._OoiJQf-Jw0HxTZzbIfJqVZbrKWk1U8DvmTny6MfOhk"
URL = "https://bpimczbfvqkiiszvqrik.supabase.co"

def check_table(name):
    req = urllib.request.Request(
        f"{URL}/rest/v1/{name}?select=*",
        headers={"apikey": KEY, "Authorization": f"Bearer {KEY}", "Range": "0-9"}
    )
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode())
            print(f"Table '{name}': fetched {len(data)} rows successfully!")
            if len(data) > 0 and 'date' in data[0]:
                print(f"  First item date: {data[0]['date']}")
    except Exception as e:
        print(f"Table '{name}' error: {e}")

for table in ["restaurants", "inventory", "orders", "predictions"]:
    check_table(table)
