# ⚙️ BeanSense Backend - FastAPI REST API & Model Service

FastAPI REST API serving the cluster-aware Multi-Layer Perceptron (MLP) Dry Bean classifier and OpenCV image processing pipeline.

---

## 📁 Package Structure

- `api/index.py` - FastAPI entrypoint containing REST API handlers (`/api/predict`, `/api/extract-image`, `/api/predict-batch-images`, `/api/predict-batch-csv`, `/api/health`, `/api/metadata`).
- `model/dry_bean_deployment_bundle.joblib` - Serialized model bundle containing fitted scalers, PCA transformer, K-Means clusterer, and MLP classifier.
- `model/predict.py` - `BeanClassifier` wrapper class that calculates 16 morphological features, derives K-Means clusters, and performs MLP inference.
- `model/image_processor.py` - OpenCV contour analysis module extracting raw pixel measurements (Area, Perimeter, MajorAxisLength, MinorAxisLength, ConvexArea, BoundingBoxArea) from bean photos.
- `model/feature_metadata.json` - Feature range statistics (min, max, mean, std) used for soft range validation.
- `requirements.txt` - Python dependencies (`fastapi`, `uvicorn`, `scikit-learn`, `opencv-python-headless`, `numpy`, `pandas`, `joblib`).

---

## 🔌 API Endpoints

### 1. `POST /api/predict`
Accepts 6 basic raw measurements or 7 shape factors as JSON. Derives cluster ID internally and returns predicted class and probabilities.

### 2. `POST /api/extract-image`
Accepts single uploaded image file (`multipart/form-data`). Extracts 6 raw measurements via OpenCV contour analysis and predicts variety.

### 3. `POST /api/predict-batch-images`
Accepts multiple image files. Extracts all 16 morphological features & cluster IDs for each image, returning a downloadable CSV report.

### 4. `POST /api/predict-batch-csv`
Accepts a CSV dataset file and column mapping JSON. Performs predictions for each row and returns an enriched downloadable CSV file.

### 5. `GET /api/health`
Liveness check returning model status, sklearn version, required feature list, and class names.

### 6. `GET /api/metadata`
Returns `feature_metadata.json` for frontend input validation and range hints.

---

## 🏃 Running the Backend Locally

```cmd
cd Backend
call venv\Scripts\activate.bat
python -m uvicorn api.index:app --reload --host 127.0.0.1 --port 8000
```
- **API Docs (Swagger UI)**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
