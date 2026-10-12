FROM python:3.11-slim

# HuggingFace Spaces runs as user 1000 (non-root) — prepare safely
WORKDIR /app

# Install dependencies first (better Docker layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy API source (the adapted main.py in /app/app/main.py)
COPY app/ ./app/

# Copy trained model .pkl artifacts
COPY models/ ./models/

# Copy report CSVs (used by /metrics endpoint — optional but recommended)
COPY reports/ ./reports/

# HuggingFace Spaces REQUIRES port 7860
EXPOSE 7860

# Health-check (optional but good practice)
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:7860/health')" || exit 1

# Start Uvicorn on port 7860 (HF requirement)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860", "--workers", "1"]
