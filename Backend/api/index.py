"""
BeanSense Backend — FastAPI application
Serves the Dry Bean MLP classifier via REST API endpoints.

Endpoints:
  POST /api/predict   — 7 feature values → predicted class + cluster + probabilities
  GET  /api/health    — liveness check (model info, sklearn version)
  GET  /api/metadata  — feature_metadata.json (min/max/mean/std per feature)
"""

import json
import sys
from pathlib import Path

import sklearn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Resolve paths relative to this file so it works both locally (uvicorn) and
# deployed (Vercel serverless).  Layout:
#   Backend/
#     api/index.py        ← this file
#     model/predict.py    ← BeanClassifier
#     model/*.joblib, *.json
# ---------------------------------------------------------------------------
MODEL_DIR = Path(__file__).resolve().parent.parent / "model"
sys.path.insert(0, str(MODEL_DIR))

from predict import BeanClassifier  # noqa: E402

# ---------------------------------------------------------------------------
# Load once at module import time — Vercel reuses this across warm invocations
# ---------------------------------------------------------------------------
BUNDLE_PATH = MODEL_DIR / "dry_bean_deployment_bundle.joblib"
METADATA_PATH = MODEL_DIR / "feature_metadata.json"

classifier = BeanClassifier(str(BUNDLE_PATH))

with open(METADATA_PATH, "r") as f:
    feature_metadata: dict = json.load(f)

# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------
app = FastAPI(
    title="BeanSense API",
    description="Dry Bean Classifier — predict bean variety from 7 morphological measurements",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------

class PredictRequest(BaseModel):
    """Exactly 7 morphological measurements required."""
    Eccentricity: float = Field(..., description="Bean eccentricity")
    ConvexArea: float = Field(..., description="Convex area in pixels")
    Extent: float = Field(..., description="Extent ratio")
    Solidity: float = Field(..., description="Solidity ratio")
    roundness: float = Field(..., description="Roundness measure")
    ShapeFactor1: float = Field(..., description="Shape factor 1")
    ShapeFactor4: float = Field(..., description="Shape factor 4")


class PredictResponse(BaseModel):
    """Prediction result with class, cluster, probabilities, and optional warnings."""
    predicted_class: str
    cluster: int
    probabilities: dict[str, float]
    warnings: list[str] = []


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health():
    """Liveness check — returns model metadata and sklearn version."""
    return {
        "status": "ok",
        "model": "Dry Bean MLP (7-feature, cluster-aware)",
        "sklearn_version": sklearn.__version__,
        "loaded": True,
        "classes": classifier.class_names,
        "features_required": list(classifier.raw_feature_order),
    }


@app.get("/api/metadata")
def metadata():
    """Returns min/max/mean/std per input feature for frontend validation."""
    return feature_metadata


@app.post("/api/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    """
    Accepts 7 feature values, derives the cluster internally,
    and returns the predicted bean class with per-class probabilities.
    """
    raw_features = request.model_dump()

    # Range warnings (soft — we still predict, but warn the user)
    warnings: list[str] = []
    for feature_name, value in raw_features.items():
        if feature_name in feature_metadata:
            meta = feature_metadata[feature_name]
            if value < meta["min"] or value > meta["max"]:
                warnings.append(
                    f"{feature_name}={value} is outside the training data range "
                    f"[{meta['min']:.6f}, {meta['max']:.6f}]. "
                    f"Prediction may be less reliable."
                )

    try:
        result = classifier.predict(raw_features)
        result["warnings"] = warnings
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
