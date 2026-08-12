# 💻 BeanSense Frontend - Next.js 16 UI Application

Modern Next.js 16 frontend application for the BeanSense Dry Bean Variety Classifier & Analytics Platform.

---

## 🚀 Getting Started

First, install dependencies (if not already installed):

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to view the application.

---

## 📁 Page Structure

- **`/` (`app/page.tsx`)**: Home landing page with dataset metrics, stat cards, and 4-step inference pipeline overview.
- **`/predict` (`app/predict/page.tsx`)**: Main prediction tool supporting single bean image upload extraction, variety presets, 6 basic raw feature inputs, and confidence breakdown dashboard.
- **`/batch` (`app/batch/page.tsx`)**: Bulk processing dashboard supporting bulk image upload feature extraction & bulk CSV dataset classification with column mapping.
- **`/about-beans` (`app/about-beans/page.tsx`)**: Dataset overview, 7 bean variety profiles, and 16-feature matrix table.
- **`/about-model` (`app/about-model/page.tsx`)**: Model methodology, 7-step ML pipeline timeline, 8-algorithm evaluation benchmark table, Optuna hyperparameters, and K-Means cluster breakdown.

---

## 🛠 Available Scripts

- `npm run dev`: Starts Next.js development server on port 3000 with Turbopack.
- `npm run build`: Compiles production build and static page generation.
- `npm start`: Runs the built production server locally.
- `npm run lint`: Runs Next.js linter checks.
