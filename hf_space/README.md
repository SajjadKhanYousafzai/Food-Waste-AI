---
title: Food Waste AI - ML Prediction API
emoji: 🍽️
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
license: mit
---

# 🍽️ Food Waste AI — ML Prediction API

FastAPI backend serving 4 trained ML models (Random Forest, Gradient Boosting, Decision Tree, Linear Regression) for restaurant food waste prediction.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Service info & loaded models |
| GET | `/health` | Health check |
| GET | `/models` | List available models & features |
| GET | `/metrics` | Model evaluation metrics |
| POST | `/predict` | Single prediction |
| POST | `/predict/batch` | Batch predictions |
| GET | `/docs` | Interactive Swagger UI |

## Quick Test

```bash
curl -X POST https://YOUR_HF_USERNAME-food-waste-ai.hf.space/predict \
  -H "Content-Type: application/json" \
  -d '{
    "model_name": "random_forest",
    "year": 2024, "month": 6, "week": 24,
    "day_of_week": 2, "restaurant_id": 55,
    "city_code": 4, "region_code": 56, "center_type": 1,
    "op_area": 4.0, "unique_meals": 5, "dominant_category": 1,
    "dominant_cuisine": 1, "avg_checkout_price": 150.0,
    "avg_base_price": 130.0, "emailer_promo_rate": 0.3,
    "homepage_feature_rate": 0.2, "is_weekend": 0,
    "is_holiday": 0, "temperature_c": 28.0
  }'
```
