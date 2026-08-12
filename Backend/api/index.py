"""
BeanSense Backend: FastAPI application
Serves the Dry Bean MLP classifier via REST API endpoints.

Endpoints:
  POST /api/predict   : 7 feature values → predicted class + cluster + probabilities
  GET  /api/health    : liveness check (model info, sklearn version)
  GET  /api/metadata  : feature_metadata.json (min/max/mean/std per feature)
"""

import csv
import io
import json
import sys
from pathlib import Path

import sklearn
from fastapi import FastAPI, HTTPException, File, UploadFile, Query, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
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
from image_processor import extract_raw_measurements_from_bytes  # noqa: E402

# ---------------------------------------------------------------------------
# Load once at module import time: Vercel reuses this across warm invocations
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
    description="Dry Bean Classifier: predict bean variety from morphological measurements or images",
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
    """Supports either 6 basic raw measurements or 7 shape factors."""
    # 6 Basic Raw Measurements
    Area: float | None = Field(None, description="Pixel count of bean area")
    Perimeter: float | None = Field(None, description="Perimeter length in pixels")
    MajorAxisLength: float | None = Field(None, description="Longest axis length")
    MinorAxisLength: float | None = Field(None, description="Shortest axis length")
    ConvexArea: float | None = Field(None, description="Convex hull pixel count")
    BoundingBoxArea: float | None = Field(None, description="Area of bounding box surrounding bean")

    # 7 Shape Factor inputs (Optional fallback)
    Eccentricity: float | None = Field(None, description="Bean eccentricity")
    Extent: float | None = Field(None, description="Extent ratio")
    Solidity: float | None = Field(None, description="Solidity ratio")
    roundness: float | None = Field(None, description="Roundness measure")
    ShapeFactor1: float | None = Field(None, description="Shape factor 1")
    ShapeFactor4: float | None = Field(None, description="Shape factor 4")


class PredictResponse(BaseModel):
    """Prediction result with class, cluster, probabilities, all 17 variables, and optional warnings."""
    predicted_class: str
    cluster: int
    probabilities: dict[str, float]
    all_features: dict[str, float] = {}
    raw_measurements: dict[str, float] = {}
    filename: str | None = None
    warnings: list[str] = []


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health():
    """Liveness check: returns model metadata and sklearn version."""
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


def get_parameter_warnings(raw_features: dict, computed_features: dict | None = None) -> list[str]:
    """
    Checks input parameter values and computed features for negative or unrealistic values
    outside trained model parameter bounds.
    """
    warnings: list[str] = []
    
    # Check raw input features directly
    for feature_name, value in raw_features.items():
        if not isinstance(value, (int, float)):
            continue
            
        if value < 0:
            warnings.append(
                f"Warning: Input parameter '{feature_name}' ({value}) is negative/unrealistic and outside trained model parameter values. Result may be wrong or misleading."
            )
        elif feature_name in feature_metadata:
            meta = feature_metadata[feature_name]
            if value < meta["min"] or value > meta["max"]:
                warnings.append(
                    f"Warning: Input parameter '{feature_name}' ({value}) is outside trained model parameter values [{meta['min']:.6f}, {meta['max']:.6f}]. Result may be wrong or misleading."
                )

    # Check computed features if present
    if computed_features:
        for feature_name, meta in feature_metadata.items():
            if feature_name in computed_features and feature_name not in raw_features:
                val = computed_features[feature_name]
                if isinstance(val, (int, float)):
                    if val < 0:
                        warnings.append(
                            f"Warning: Derived feature '{feature_name}' ({val:.4f}) is negative and outside trained model parameter values. Result may be wrong or misleading."
                        )
                    elif val < meta["min"] or val > meta["max"]:
                        warnings.append(
                            f"Warning: Derived feature '{feature_name}' ({val:.6f}) is outside trained model parameter values [{meta['min']:.6f}, {meta['max']:.6f}]. Result may be wrong or misleading."
                        )
                        
    return warnings


@app.post("/api/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    """
    Accepts 6 basic raw measurements or 7 shape factor values, derives the cluster internally,
    and returns the predicted bean class with per-class probabilities along with any range warnings.
    """
    raw_features = {k: v for k, v in request.model_dump().items() if v is not None}

    try:
        result = classifier.predict(raw_features)
        computed_features = result.get("all_features", {})
        warnings = get_parameter_warnings(raw_features, computed_features)
        result["warnings"] = warnings
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")



@app.post("/api/extract-image", response_model=PredictResponse)
async def extract_image(file: UploadFile = File(...)):
    """
    Accepts a single uploaded bean image file, extracts the 6 primary raw measurements
    via OpenCV contour analysis, and returns the classification & feature matrix.
    """
    try:
        image_bytes = await file.read()
        raw_measurements = extract_raw_measurements_from_bytes(image_bytes)
        result = classifier.predict(raw_measurements)
        result["filename"] = file.filename
        result["raw_measurements"] = raw_measurements
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image processing failed: {str(e)}")


@app.post("/api/predict-batch-images")
async def predict_batch_images(
    files: list[UploadFile] = File(...),
    include_cluster: bool = Query(True, description="Include 16-feature K-Means Cluster column"),
    as_csv: bool = Query(True, description="Return downloadable CSV file")
):
    """
    Accepts bulk uploaded bean image files, extracts all 16 morphological features & cluster IDs,
    and returns a downloadable CSV file report or JSON response.
    """
    if not files:
        raise HTTPException(status_code=400, detail="No image files provided.")

    results_list = []
    features_16_order = [
        'Area', 'Perimeter', 'MajorAxisLength', 'MinorAxisLength', 'AspectRation',
        'Eccentricity', 'ConvexArea', 'EquivDiameter', 'Extent', 'Solidity',
        'roundness', 'Compactness', 'ShapeFactor1', 'ShapeFactor2', 'ShapeFactor3', 'ShapeFactor4'
    ]

    for file in files:
        filename = file.filename
        try:
            image_bytes = await file.read()
            raw_measurements = extract_raw_measurements_from_bytes(image_bytes)
            pred = classifier.predict(raw_measurements)
            all_17 = pred.get("all_features", {})
            
            row = {
                "Filename": filename,
                "PredictedClass": pred["predicted_class"]
            }
            if include_cluster:
                row["Cluster"] = pred["cluster"]

            for feat in features_16_order:
                val = all_17.get(feat, 0.0)
                row[feat] = round(float(val), 6)

            results_list.append(row)
        except Exception as err:
            row = {
                "Filename": filename,
                "PredictedClass": f"ERROR: {str(err)}"
            }
            if include_cluster:
                row["Cluster"] = -1
            for feat in features_16_order:
                row[feat] = 0.0
            results_list.append(row)

    if not as_csv:
        return {"total": len(results_list), "results": results_list}

    output = io.StringIO()
    if results_list:
        fieldnames = list(results_list[0].keys())
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        for r in results_list:
            writer.writerow(r)

    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=beansense_batch_results.csv"}
    )


@app.post("/api/predict-batch-csv")
async def predict_batch_csv(
    file: UploadFile = File(...),
    column_mapping: str = Form("{}"),
    include_cluster: bool = Form(True)
):
    """
    Accepts an uploaded CSV file containing bean measurements,
    maps CSV columns to required features according to column_mapping,
    runs prediction for each row, and returns an enriched CSV with PredictedClass and Cluster columns.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="File must be a CSV file (.csv).")

    try:
        content = await file.read()
        csv_str = content.decode("utf-8-sig", errors="replace")

        mapping = json.loads(column_mapping)
        reader = csv.DictReader(io.StringIO(csv_str))
        fieldnames = list(reader.fieldnames) if reader.fieldnames else []

        if not fieldnames:
            raise HTTPException(status_code=400, detail="CSV file appears to be empty or missing header row.")

        out_fieldnames = list(fieldnames)
        if "PredictedClass" not in out_fieldnames:
            out_fieldnames.append("PredictedClass")
        if include_cluster and "Cluster" not in out_fieldnames:
            out_fieldnames.append("Cluster")

        output_rows = []
        possible_features = [
            'Area', 'Perimeter', 'MajorAxisLength', 'MinorAxisLength', 'ConvexArea', 'BoundingBoxArea',
            'Eccentricity', 'Extent', 'Solidity', 'roundness', 'ShapeFactor1', 'ShapeFactor4'
        ]

        for row in reader:
            feature_dict = {}
            for target_feat in possible_features:
                csv_col_name = mapping.get(target_feat, target_feat)
                if csv_col_name in row and row[csv_col_name] is not None and str(row[csv_col_name]).strip() != "":
                    try:
                        feature_dict[target_feat] = float(row[csv_col_name])
                    except ValueError:
                        pass

            out_row = dict(row)
            if feature_dict:
                try:
                    pred = classifier.predict(feature_dict)
                    out_row["PredictedClass"] = pred["predicted_class"]
                    if include_cluster:
                        out_row["Cluster"] = pred["cluster"]
                except Exception as err:
                    out_row["PredictedClass"] = f"ERROR: {str(err)}"
                    if include_cluster:
                        out_row["Cluster"] = -1
            else:
                out_row["PredictedClass"] = "ERROR: Missing required feature columns"
                if include_cluster:
                    out_row["Cluster"] = -1

            output_rows.append(out_row)

        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=out_fieldnames)
        writer.writeheader()
        for r in output_rows:
            writer.writerow(r)

        output.seek(0)
        out_filename = f"predicted_{file.filename}"
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode("utf-8")),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={out_filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"CSV processing failed: {str(e)}")


