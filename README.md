# 🫘 BeanSense - Dry Bean Variety Classification & Analytics Web App

BeanSense is an end-to-end Machine Learning web application for classifying dry bean varieties using an Optuna-tuned, cluster-aware Multi-Layer Perceptron (MLP) neural network trained on the UCI Dry Bean Dataset.

---

## 🌟 Key Features

- 🧠 **Neural Classification**: Optuna-tuned MLP classifier with derived K-Means shape family clustering achieving 92.32% test accuracy.
- 📷 **Computer Vision Extraction**: Upload single bean photos for instant OpenCV contour measurement and automated classification.
- 📦 **Bulk Batch Processing**: 
  - **Batch Images**: Upload multiple bean photos at once to generate and download a comprehensive CSV dataset.
  - **Batch CSV**: Upload existing CSV datasets with an interactive column mapping modal to classify rows in bulk.
- 🧪 **Presets & Validation**: Real-time form validation with feature range hints dynamically loaded from backend metadata, plus quick test presets for all 7 bean varieties.
- 📊 **Domain & Model Intelligence**: Dedicated `/about-beans` and `/about-model` pages explaining morphological features, VIF multicollinearity reduction, algorithm benchmarking, and hyperparameters.

---

## 🚀 Interactive Launcher & Controller (`run.bat`)

To launch, manage, and control both the **Backend** and **Frontend** simultaneously:

1. Double-click **`run.bat`** in the root directory.
2. The controller script automatically:
   - **Checks & Installs Dependencies**: Automatically creates the Python virtual environment (`venv`), installs `requirements.txt` dependencies, and verifies Node.js `node_modules` (`npm install`).
   - **Clears Zombie Ports**: Terminates any leftover background processes running on ports `8000` and `3000`.
   - **Launches Services**: Starts the **FastAPI Backend** (`http://127.0.0.1:8000`) and **Next.js Frontend** (`http://localhost:3000`) in separate dedicated windows.
   - **Polls Service Health**: Actively monitors both services until HTTP `200 OK` status is returned from both servers.
   - **Opens Browser**: Automatically opens `http://localhost:3000` in your default web browser only once services are fully online.
3. **Interactive Control Panel**: Keeps a live CLI control menu open with options to:
   - `[1]` **Refresh / Re-open Web Browser**
   - `[2]` **Restart Services** (Stops, re-boots Backend & Frontend, polls health, and opens browser)
   - `[3]` **Stop All Services** (Kills background servers on ports 8000 & 3000)
   - `[4]` **Re-check & Install Required Dependencies**
   - `[5]` **Exit Control Panel**

---

## 🛠 Manual Execution

If you prefer running the backend and frontend in separate terminals:

### 1. Backend (FastAPI)
```cmd
cd Backend
call venv\Scripts\activate.bat
python -m uvicorn api.index:app --reload --port 8000
```
- **Backend API**: `http://localhost:8000`
- **Health Check**: `http://localhost:8000/api/health`
- **Interactive API Docs (Swagger UI)**: `http://localhost:8000/docs`

### 2. Frontend (Next.js)
```cmd
cd Frontend
npm run dev
```
- **Frontend App**: `http://localhost:3000`

---

## 🌐 Web App Page Overview

| Route | Page | Key Functionality |
|---|---|---|
| `/` | **Home** | Overview metrics, stat cards, and 4-step inference pipeline |
| `/predict` | **Single Prediction** | Image upload extraction, sample presets, 6 raw feature inputs, and confidence breakdown dashboard |
| `/batch` | **Bulk Processing** | Bulk image feature extraction & batch CSV dataset classification with column mapping |
| `/about-beans` | **Bean Dataset** | Profiles for 7 dry bean varieties and feature matrix (7 deployed vs 9 dropped VIF features) |
| `/about-model` | **Model Methodology** | 7-step ML pipeline timeline, algorithm benchmarking comparison table, Optuna hyperparameters, and K-Means cluster breakdown |

---

## 🔌 REST API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `POST /api/predict` | `POST` | Accepts 6 basic raw measurements or 7 shape factor values; returns predicted class, cluster ID, and per-class probabilities |
| `POST /api/extract-image` | `POST` | Accepts single bean photo; extracts 6 raw measurements via OpenCV and predicts variety |
| `POST /api/predict-batch-images` | `POST` | Accepts multiple bean photos; extracts 16 features + cluster ID and returns downloadable CSV report |
| `POST /api/predict-batch-csv` | `POST` | Accepts CSV dataset file + column mapping JSON; returns enriched CSV with predictions |
| `GET /api/health` | `GET` | Health check returning model status, sklearn version, and required feature order |
| `GET /api/metadata` | `GET` | Returns min/max/mean/std per feature for input range validation |

---

## 📁 Repository Structure

```
BeanSense/
├── run.bat                          <-- Double-click script to launch full stack
├── WEB_APP_PLAN.md                  <-- Web application architecture & implementation guide
├── Backend/                         <-- FastAPI REST API Backend
│   ├── api/index.py                 <-- API endpoints & routes
│   ├── model/
│   │   ├── dry_bean_deployment_bundle.joblib <-- Scikit-Learn MLP + K-Means model bundle
│   │   ├── predict.py               <-- BeanClassifier model wrapper
│   │   ├── image_processor.py       <-- OpenCV contour measurement engine
│   │   └── feature_metadata.json    <-- Dataset feature range statistics
│   └── requirements.txt             <-- Python package dependencies
└── Frontend/                        <-- Next.js 16 (React 19 + TypeScript) App
    ├── app/                         <-- App Router pages (/, /predict, /batch, /about-beans, /about-model)
    ├── components/                  <-- Modular UI components (Navbar, PredictionForm, PredictionResult, etc.)
    ├── lib/api.ts                   <-- Backend API client & TypeScript interfaces
    └── package.json                 <-- Node.js dependencies & scripts
```
