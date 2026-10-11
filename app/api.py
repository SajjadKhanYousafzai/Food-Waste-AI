"""
Restaurant Food Waste Prediction – FastAPI Backend
===================================================
Run with: uvicorn app.api:app --reload --port 8000
"""
from __future__ import annotations

import sys
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ── Paths ─────────────────────────────────────────────────────────────────────
MODELS_DIR  = PROJECT_ROOT / "models"
REPORTS_DIR = PROJECT_ROOT / "reports"

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="🍽️ Restaurant Food Waste Prediction API",
    description=(
        "Predicts food waste (kg) for restaurant operations using 4 ML models "
        "trained on chronological data with Gaussian proxy targets."
    ),
    version="1.0.0",
    contact={"name": "Restaurant ML Team"},
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Model registry ─────────────────────────────────────────────────────────────
_MODEL_FILES = {
    "random_forest":    "random_forest.pkl",
    "gradient_boosting":"gradient_boosting.pkl",
    "decision_tree":    "decision_tree.pkl",
    "linear_regression":"linear_regression.pkl",
}
_DISPLAY_NAMES = {
    "random_forest":    "Random Forest",
    "gradient_boosting":"Gradient Boosting",
    "decision_tree":    "Decision Tree",
    "linear_regression":"Linear Regression",
}


def _load_artifacts() -> dict[str, Any]:
    """Load all model artifacts at startup."""
    artifacts: dict[str, Any] = {"models": {}, "scaler": None, "features": []}
    for key, fname in _MODEL_FILES.items():
        p = MODELS_DIR / fname
        if p.exists():
            artifacts["models"][key] = joblib.load(p)
    scaler_p = MODELS_DIR / "scaler.pkl"
    if scaler_p.exists():
        artifacts["scaler"] = joblib.load(scaler_p)
    feat_p = MODELS_DIR / "selected_features.pkl"
    if feat_p.exists():
        artifacts["features"] = joblib.load(feat_p)
    return artifacts


_artifacts = _load_artifacts()


# ── Schemas ───────────────────────────────────────────────────────────────────
class PredictRequest(BaseModel):
    model_name: str = Field(
        "random_forest",
        description="One of: random_forest, gradient_boosting, decision_tree, linear_regression",
    )
    year:                 int   = Field(2024,  ge=2000, le=2100)
    month:                int   = Field(6,     ge=1,    le=12)
    week:                 int   = Field(24,    ge=1,    le=53)
    day_of_week:          int   = Field(2,     ge=0,    le=6)
    restaurant_id:        int   = Field(55,    ge=1)
    city_code:            int   = Field(4,     ge=0)
    region_code:          int   = Field(56,    ge=0)
    center_type:          int   = Field(1,     ge=0)
    op_area:              float = Field(4.0,   gt=0)
    unique_meals:         int   = Field(5,     ge=1)
    dominant_category:    int   = Field(1,     ge=0)
    dominant_cuisine:     int   = Field(1,     ge=0)
    avg_checkout_price:   float = Field(150.0, gt=0)
    avg_base_price:       float = Field(130.0, gt=0)
    emailer_promo_rate:   float = Field(0.3,   ge=0, le=1)
    homepage_feature_rate:float = Field(0.2,   ge=0, le=1)
    is_weekend:           int   = Field(0,     ge=0, le=1)
    is_holiday:           int   = Field(0,     ge=0, le=1)
    temperature_c:        float = Field(28.0)


class PredictResponse(BaseModel):
    model_name:          str
    predicted_waste_kg:  float
    all_model_predictions: dict[str, float]
    assessment:          str
    features_used:       list[str]


class ModelInfoResponse(BaseModel):
    available_models: list[str]
    features:         list[str]
    model_files:      dict[str, bool]


class MetricsResponse(BaseModel):
    results: list[dict]


# ── Helper ────────────────────────────────────────────────────────────────────
def _predict_single(model_key: str, row: pd.DataFrame) -> float:
    """Run inference for one model, applying scaler for linear regression."""
    model = _artifacts["models"].get(model_key)
    if model is None:
        raise HTTPException(404, f"Model '{model_key}' not found. Train it first.")
    if model_key == "linear_regression" and _artifacts["scaler"] is not None:
        row = pd.DataFrame(
            _artifacts["scaler"].transform(row),
            columns=row.columns,
        )
    return float(model.predict(row)[0])


def _assessment(waste_kg: float) -> str:
    if waste_kg < 10:
        return "Low waste – great operational efficiency!"
    if waste_kg < 20:
        return "Moderate waste – monitor portion control."
    return "High waste – immediate intervention recommended!"


# ── Endpoints ─────────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
def root():
    return {
        "service": "Restaurant Food Waste Prediction API",
        "version": "1.0.0",
        "status": "running",
        "models_loaded": list(_artifacts["models"].keys()),
        "features_count": len(_artifacts["features"]),
    }


@app.get("/health", tags=["health"])
def health():
    return {
        "status": "healthy",
        "models": {k: True for k in _artifacts["models"]},
        "scaler": _artifacts["scaler"] is not None,
        "features": len(_artifacts["features"]),
    }


@app.get("/models", response_model=ModelInfoResponse, tags=["info"])
def list_models():
    return ModelInfoResponse(
        available_models=list(_artifacts["models"].keys()),
        features=_artifacts["features"],
        model_files={k: (MODELS_DIR / v).exists() for k, v in _MODEL_FILES.items()},
    )


@app.get("/metrics", response_model=MetricsResponse, tags=["info"])
def get_metrics():
    p = REPORTS_DIR / "model_results.csv"
    if not p.exists():
        raise HTTPException(404, "model_results.csv not found. Train models first.")
    df = pd.read_csv(p)
    return MetricsResponse(results=df.to_dict(orient="records"))


@app.get("/metrics/cv", tags=["info"])
def get_cv_metrics():
    p = REPORTS_DIR / "time_series_cv_summary.csv"
    if not p.exists():
        raise HTTPException(404, "CV summary not found.")
    return pd.read_csv(p).to_dict(orient="records")


@app.get("/metrics/ablation", tags=["info"])
def get_ablation():
    p = REPORTS_DIR / "ablation_results.csv"
    if not p.exists():
        raise HTTPException(404, "Ablation results not found.")
    return pd.read_csv(p).to_dict(orient="records")


@app.post("/predict", response_model=PredictResponse, tags=["prediction"])
def predict(req: PredictRequest):
    features = _artifacts["features"]
    if not features:
        raise HTTPException(500, "selected_features.pkl missing. Train models first.")

    data = req.model_dump()
    model_name = data.pop("model_name")
    if model_name not in _MODEL_FILES:
        raise HTTPException(
            400,
            f"Unknown model '{model_name}'. Choose from: {list(_MODEL_FILES.keys())}",
        )

    row = pd.DataFrame([{f: data[f] for f in features}])

    # Primary prediction
    prediction = _predict_single(model_name, row.copy())

    # All-model predictions
    all_preds: dict[str, float] = {}
    for mkey in _artifacts["models"]:
        try:
            all_preds[_DISPLAY_NAMES[mkey]] = _predict_single(mkey, row.copy())
        except Exception:
            pass

    return PredictResponse(
        model_name=_DISPLAY_NAMES[model_name],
        predicted_waste_kg=round(prediction, 4),
        all_model_predictions={k: round(v, 4) for k, v in all_preds.items()},
        assessment=_assessment(prediction),
        features_used=features,
    )


@app.post("/predict/batch", tags=["prediction"])
def predict_batch(requests: list[PredictRequest]):
    """Predict for a list of records at once."""
    results = []
    for req in requests:
        try:
            results.append(predict(req))
        except HTTPException as e:
            results.append({"error": e.detail})
    return results
