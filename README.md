# BeanSense — Dry Bean Classification & Analysis Web App

BeanSense is an end-to-end Machine Learning web application for classifying dry bean varieties using a cluster-aware Multi-Layer Perceptron (MLP) neural network.

---

## 🚀 Quick Start (Single Double-Click Run)

To run both the **Backend** and **Frontend** simultaneously:

1. Double-click **`run.bat`** in the root folder of the project.
2. Two command prompt windows will open automatically:
   - **Backend Window**: FastAPI running on `http://localhost:8000`
   - **Frontend Window**: Next.js running on `http://localhost:3000`
3. Your default web browser will automatically open `http://localhost:3000`.

---

## 🛠 Manual Execution

If you prefer running services manually in separate terminals:

### 1. Backend (FastAPI)
```cmd
cd Backend
call venv\Scripts\activate.bat
python -m uvicorn api.index:app --reload --port 8000
```
- API Health Check: `http://localhost:8000/api/health`
- Interactive API Docs (Swagger): `http://localhost:8000/docs`

### 2. Frontend (Next.js)
```cmd
cd Frontend
npm run dev
```
- Frontend UI: `http://localhost:3000`

---

## 📁 Project Structure

```
BeanSense/
├── run.bat                 <-- Single double-click launcher
├── Backend/                <-- FastAPI app + MLP Model bundle
│   ├── api/index.py        <-- REST API routes (/api/predict, /api/health)
│   ├── model/              <-- Trained model bundle & predictor
│   └── venv/               <-- Python Virtual Environment
└── Frontend/               <-- Next.js 16 (React 19 + TailwindCSS) App
    ├── app/                <-- Pages (/predict, /analytics, /about)
    └── components/         <-- UI Components & Interactive Visualizations
```
