# Dry Bean Classifier — Web App Plan

High-level plan for a two-part app (separate **backend** + **frontend**, both deployable to
Vercel's free/Hobby tier) that lets a user enter 7 bean measurements and get back a predicted
variety, using the cluster-aware MLP model exported by `Dry_Bean_10_deployment_export.ipynb`.

---

## 1. What this app is actually doing (for your own reference / for an "About" page)

### The dataset
- **Dry Bean Dataset** — 13,611 images of 7 dry bean varieties, reduced to 16 morphological
  features per bean via computer vision (area, perimeter, axis lengths, shape factors, etc.).
- **7 classes:** BARBUNYA, BOMBAY, CALI, DERMASON, HOROZ, SEKER, SIRA
- After cleaning (duplicates removed): **13,543 rows** → 80/20 stratified train/test split
  (10,834 train / 2,709 test).

### The modeling pipeline
1. **Data cleaning** — duplicate removal, outlier reporting (IQR-based), stratified train/test split.
2. **Clustering** — the 7 VIF-selected features are standardized, PCA-reduced, and passed through
   K-Means (K=3) to derive an unsupervised `cluster` label (0/1/2). This isn't a real-world
   input — it's a *derived* signal that captures a coarse "shape family" among the beans, and it
   turned out to boost the classifier's accuracy when added as a feature.
3. **Feature engineering** — of the 16 raw features, 9 were dropped for multicollinearity
   (VIF > 10), leaving **7 uncorrelated features**: `Eccentricity`, `ConvexArea`, `Extent`,
   `Solidity`, `roundness`, `ShapeFactor1`, `ShapeFactor4`.
4. **Model comparison** — 8 algorithms (Logistic Regression, Random Forest, Extra Trees, XGBoost,
   LightGBM, CatBoost, SVM, MLP) were baseline-tested, then Bayesian-tuned with Optuna (30 trials
   each, 3-fold CV).
5. **Winner: MLP Neural Network** — a single hidden layer, tuned via Optuna
   (`hidden_layer_sizes=(125,)`, tuned `alpha` and `learning_rate_init`).
6. **Deployment retrain (Notebook 10)** — the MLP was retrained so clustering and classification
   both run on just the 7 features, so the app only asks the user for 7 numbers instead of 16.

### Accuracy (fill in with your actual numbers after running Notebook 10)
| Version | Test Accuracy | Test F1-macro | User inputs required |
|---|---|---|---|
| Original (16-feature clustering, Notebook 6) | 0.9258 | 0.9368 | 16 |
| Deployed (7-feature clustering, Notebook 10) | *(see Step 8 output)* | *(see Step 8 output)* | 7 |

> Use the **Notebook 10 "Step 8"** printed numbers as the source of truth for the accuracy you
> display in the app — don't hardcode the 16-feature numbers, since the deployed model is the
> retrained 7-feature one.

### What "cluster" means to a user
Don't expose it as an input. It's fine to explain it in an "About the model" section as: *"An
internal shape-similarity group the model figures out automatically from your measurements — you
don't need to know or provide it."*

---

## 2. Overall app shape

Two independently deployable Vercel projects, connected by one HTTP call:

```
┌──────────────────────┐        POST /api/predict        ┌──────────────────────┐
│      Frontend         │ ───────────────────────────────▶│       Backend         │
│  (Next.js / static)   │ ◀─────────────────────────────── │  (Python serverless)  │
│  Vercel project #1    │        JSON prediction           │  Vercel project #2    │
└──────────────────────┘                                  └──────────────────────┘
```

Why separate projects instead of one Next.js app with API routes: your model is Python
(scikit-learn), and Next.js API routes run on Node by default. Vercel *does* support Python
serverless functions, but keeping them as two projects keeps deploys, cold starts, and dependency
sizes independent and easier to debug. (If you'd rather have one repo/one deploy, see the
"Alternative: single-project" note at the end.)

---

## 3. Backend (Vercel Python Serverless Functions)

### Purpose
Load the exported model bundle once per cold start, expose a `/api/predict` endpoint, run
`predict.py`'s `BeanClassifier`, return JSON.

### Pages / routes (this is an API-only project — no UI)
| Route | Method | Purpose |
|---|---|---|
| `/api/predict` | POST | Takes 7 feature values, returns predicted class + cluster + probabilities |
| `/api/health` | GET | Simple liveness check (returns model name, sklearn version, loaded=true) |
| `/api/metadata` | GET | Returns `feature_metadata.json` contents (min/max/mean/std per feature) so the frontend can build form validation without hardcoding ranges |

That's it — 3 endpoints, no pages, no database, no auth for v1.

### Project structure
```
backend/
├── api/
│   ├── predict.py         # POST handler — loads bundle, calls BeanClassifier
│   ├── health.py          # GET handler
│   └── metadata.py        # GET handler — serves feature_metadata.json
├── model/
│   ├── dry_bean_deployment_bundle.joblib   # from Notebook 10 output
│   ├── predict.py                          # BeanClassifier class from Notebook 10 output
│   └── feature_metadata.json
├── requirements.txt        # from Notebook 10 output (pin exact sklearn/pandas/numpy/joblib versions)
└── vercel.json              # runtime config
```

### Vercel Free (Hobby) tier constraints — and how this fits
| Constraint | Hobby limit | How this app stays under it |
|---|---|---|
| Serverless Function execution timeout | 10 seconds | A single MLP forward pass + PCA/KMeans transform is milliseconds — trivially fine |
| Deployed function size (unzipped) | 250 MB | `scikit-learn` + `numpy` + `pandas` + `joblib` + the model bundle is typically well under this (the bundle itself should be a few hundred KB to a few MB for an MLP this small — verify after running Notebook 10). **Do not bundle `pandas` if you can avoid it** — see optimization note below |
| Request/response body size | 4.5 MB | A single prediction request/response is a few KB — no issue |
| Invocations / bandwidth | Generous free monthly quota | A demo/portfolio app won't come close |
| No persistent disk / background jobs | — | Not needed — model loads fresh (or from a module-level cache) on each cold start, no writes required |
| Concurrent builds / project count | Free tier caps at a small number of concurrent builds | Fine for a 2-project hobby app |

**Cold start optimization (recommended, not required for it to work):**
- `scikit-learn` + `numpy` is the bulk of the package size. Keep the `requirements.txt` minimal —
  you don't need `pandas` at inference time if you rewrite `predict.py`'s internals to use plain
  `numpy` arrays instead of DataFrames (optional refactor; the notebook-exported version uses
  pandas for clarity, which is fine to keep if size isn't an issue).
- Load the joblib bundle **once at module import time** (outside the handler function), so Vercel
  reuses it across warm invocations instead of re-loading on every request.
- Vercel's Python runtime cold start with sklearn is typically 1–3 seconds — acceptable for a
  demo app; mention a loading spinner on the frontend for the first request.

### `/api/predict` contract
**Request:**
```json
{
  "Eccentricity": 0.549812,
  "ConvexArea": 28715,
  "Extent": 0.763923,
  "Solidity": 0.988856,
  "roundness": 0.958027,
  "ShapeFactor1": 0.007332,
  "ShapeFactor4": 0.998724
}
```
**Response:**
```json
{
  "predicted_class": "SEKER",
  "cluster": 0,
  "probabilities": {
    "BARBUNYA": 0.01, "BOMBAY": 0.00, "CALI": 0.02, "DERMASON": 0.03,
    "HOROZ": 0.01, "SEKER": 0.90, "SIRA": 0.03
  }
}
```
**Error response (missing/invalid fields):**
```json
{ "error": "Missing required raw features: [(0, ['Solidity'])]" }
```
→ backend should validate input against `feature_metadata.json` ranges and return `400` with a
clear message rather than letting sklearn throw.

### CORS
Since frontend and backend are separate Vercel projects (different domains), the backend needs
CORS headers allowing the frontend's domain (or `*` for a public demo) on `/api/*` responses.

---

## 4. Frontend (Next.js on Vercel, static/SSR — free tier friendly)

### Purpose
A small, clean multi-page app: explain the project, let the user input the 7 measurements (or
try a sample bean), show the prediction with confidence, and explain the model.

### Pages (4 total — deliberately small)

**1. `/` — Home / Overview**
- One-paragraph pitch: "Predict dry bean variety from 7 shape measurements using a neural network."
- Big CTA button → `/predict`
- 3–4 stat cards: number of classes (7), model type (MLP), test accuracy (from your Notebook 10
  run), dataset size (13,611 samples)

**2. `/predict` — The actual tool**
- A form with 7 numeric inputs, one per required feature (`Eccentricity`, `ConvexArea`, `Extent`,
  `Solidity`, `roundness`, `ShapeFactor1`, `ShapeFactor4`)
- Pull `min`/`max`/`mean` per field from `/api/metadata` on page load to:
  - pre-fill sensible defaults (use `mean`)
  - add inline hints ("typical range: 0.05–0.99")
  - do basic client-side validation before hitting `/api/predict`
- "Load a sample bean" button — a few hardcoded example rows (one per class) so users can try it
  without knowing real measurements
- Submit → calls backend `/api/predict` → shows result:
  - Predicted class name + a short one-line description of that variety
  - Confidence bar chart across all 7 classes (from `probabilities`)
  - (Optional, low priority) which "cluster" it landed in, explained as an internal detail
- Loading state while backend cold-starts; error state if the API call fails

**3. `/about-beans` — Dataset & domain info**
- Short description of the Dry Bean Dataset and the 7 varieties, ideally with 1 photo or
  illustration per bean type (optional, keep it lightweight — SVGs/small compressed images only,
  to stay friendly with Vercel's free bandwidth)
- Table of the 16 original features and what they measure (geometric properties from bean images)

**4. `/about-model` — Model & methodology info**
- Explains, in plain language:
  - 8 algorithms were compared; MLP won
  - Feature selection via VIF (16 → 7 features) to remove redundancy
  - The "cluster" feature — explain it's derived automatically, not user input
  - Optuna hyperparameter tuning
  - Final accuracy/F1 numbers (again, pull from Notebook 10's actual run, not the 16-feature numbers)
- A simple confusion matrix image or table (you already generated this in Notebook 6 — export it
  as a static PNG/SVG and drop it in `/public`)

That's the whole app: **4 pages, 1 API integration, no auth, no database.**

### Project structure
```
frontend/
├── app/                      # Next.js App Router
│   ├── page.tsx               # "/"
│   ├── predict/page.tsx        # "/predict"
│   ├── about-beans/page.tsx    # "/about-beans"
│   ├── about-model/page.tsx    # "/about-model"
│   └── layout.tsx
├── components/
│   ├── PredictionForm.tsx
│   ├── ProbabilityChart.tsx    # small bar chart, e.g. Recharts
│   └── StatCard.tsx
├── lib/
│   └── api.ts                  # fetch wrapper pointing at NEXT_PUBLIC_API_URL
├── public/
│   └── confusion_matrix.png    # exported from Notebook 6, optional
├── .env.local                  # NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
└── package.json
```

### Vercel Free (Hobby) tier constraints — and how this fits
| Constraint | Hobby limit | How this app stays under it |
|---|---|---|
| Bandwidth | Generous free monthly quota | 4 lightweight pages, no video/large media — negligible |
| Build minutes | Capped but generous for small projects | A 4-page Next.js app builds in well under a minute |
| Serverless Function usage (if using SSR/API routes) | Same 10s/4.5MB limits as above | Frontend doesn't need its own API routes if it just calls the backend directly — keep it a static/client-rendered app where possible |
| Custom domains | 1 free `.vercel.app` domain per project, more with your own domain | Default `.vercel.app` subdomain is fine for a demo |

### Environment variables
- `NEXT_PUBLIC_API_URL` — the backend's deployed URL (`https://dry-bean-backend.vercel.app`),
  set in Vercel project settings, different value for preview vs. production deploys if desired.

---

## 5. Deployment checklist

**Backend:**
1. Copy `dry_bean_deployment_bundle.joblib`, `predict.py`, `feature_metadata.json`,
   `requirements.txt` from Notebook 10's output into `backend/model/`
2. Write the 3 thin API handlers (`predict.py`, `health.py`, `metadata.py`) that import
   `BeanClassifier` and wire up JSON in/out + CORS headers
3. `vercel deploy` → note the resulting URL

**Frontend:**
1. Set `NEXT_PUBLIC_API_URL` to the backend URL from above
2. Build the 4 pages
3. `vercel deploy`

**Sanity checks before calling it done:**
- [ ] `/api/health` returns 200 with model info
- [ ] `/api/metadata` returns the 7 features' ranges
- [ ] A prediction round-trips correctly for at least one known sample per class (compare against
      Notebook 10's Step 11 validation output)
- [ ] CORS works when frontend calls backend cross-origin
- [ ] Cold-start latency is acceptable (test the *first* request after a few idle minutes)

---

## 6. Alternative: single-project setup (optional, simpler ops)

If you'd rather not manage two Vercel projects/domains, Next.js API routes can also run as Python
functions if you structure them under `/api` at the repo root with a `vercel.json` specifying the
Python runtime, while the rest of the app (`/app`) stays Next.js/Node. This collapses everything
into one repo and one deploy, at the cost of mixing runtimes in one project (slightly more fiddly
config, and Node + Python cold starts can behave a bit differently within the same project). For
a small demo app, either approach comfortably fits the free tier — pick whichever is easier for
you to reason about.
