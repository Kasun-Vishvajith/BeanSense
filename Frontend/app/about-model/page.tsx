import {
  Brain,
  ClipboardList,
  BarChart3,
  Settings,
  Lightbulb,
  Award,
  CheckCircle2,
  Trophy,
  Filter,
  TrendingDown,
  Microscope,
  Scale,
  Target,
  Rocket,
} from "lucide-react";

export const metadata = {
  title: "About the Model | BeanSense",
  description:
    "How the MLP classifier was built: algorithm comparison, feature selection, clustering, and hyperparameter tuning.",
};

const PIPELINE_STEPS = [
  {
    step: 1,
    icon: <Filter className="w-5 h-5 text-blue-500" />,
    title: "Data Cleaning & Split",
    desc: "Duplicates removed (13,611 → 13,543). IQR outlier checks performed. Stratified 80/20 train/test split (10,834 train / 2,709 test).",
  },
  {
    step: 2,
    icon: <TrendingDown className="w-5 h-5 text-rose-500" />,
    title: "Multicollinearity Reduction (VIF)",
    desc: "Variance Inflation Factor (VIF) filtering eliminated 9 redundant features (VIF > 10), retaining 7 uncorrelated morphological inputs.",
  },
  {
    step: 3,
    icon: <Microscope className="w-5 h-5 text-emerald-500" />,
    title: "Unsupervised Clustering",
    desc: "Features were standardized and projected via PCA into K-Means (K=3) to extract a coarse shape-family cluster label (0/1/2).",
  },
  {
    step: 4,
    icon: <Scale className="w-5 h-5 text-indigo-500" />,
    title: "Algorithm Benchmarking",
    desc: "Evaluated 8 distinct ML algorithms: Logistic Regression, Random Forest, Extra Trees, XGBoost, LightGBM, CatBoost, SVM, and MLP.",
  },
  {
    step: 5,
    icon: <Target className="w-5 h-5 text-amber-500" />,
    title: "Bayesian Optuna Tuning",
    desc: "Hyperparameters for all candidate models were systematically tuned across 30 Optuna trials using 3-fold cross-validation.",
  },
  {
    step: 6,
    icon: <Trophy className="w-5 h-5 text-amber-500" />,
    title: "Winner Selection: MLP Neural Net",
    desc: "Multi-Layer Perceptron (MLP) achieved the highest F1-Macro & accuracy scores, outperforming tree ensembles and kernel methods.",
  },
  {
    step: 7,
    icon: <Rocket className="w-5 h-5 text-purple-500" />,
    title: "Deployment Retraining",
    desc: "Retrained clustering and MLP on the 7 selected features only, reducing user input requirements from 16 to 7.",
  },
];

const ALGORITHMS = [
  { name: "Logistic Regression", type: "Linear Model", winner: false },
  { name: "Random Forest", type: "Ensemble (Bagging)", winner: false },
  { name: "Extra Trees", type: "Ensemble (Bagging)", winner: false },
  { name: "XGBoost", type: "Ensemble (Boosting)", winner: false },
  { name: "LightGBM", type: "Ensemble (Boosting)", winner: false },
  { name: "CatBoost", type: "Ensemble (Boosting)", winner: false },
  { name: "Support Vector Machine (SVM)", type: "Kernel-Based", winner: false },
  { name: "Multi-Layer Perceptron (MLP)", type: "Neural Network", winner: true },
];

export default function AboutModelPage() {
  return (
    <div className="page about-model-page">
      <div className="page-header">
        <h1 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
          <Brain className="w-8 h-8 text-emerald-500" />
          Model Architecture & Methodology
        </h1>
        <p>
          Inside the cluster-aware MLP neural network: feature selection, Optuna tuning, and performance metrics
        </p>
      </div>

      {/* Pipeline Steps Timeline */}
      <section style={{ marginBottom: "3rem" }}>
        <div className="section-header" style={{ marginTop: 0 }}>
          <h2>
            <ClipboardList className="w-6 h-6 text-blue-500 inline mr-2" />
            7-Step ML Pipeline
          </h2>
          <p>From raw data extractions to production deployment</p>
        </div>

        <div className="pipeline-timeline">
          {PIPELINE_STEPS.map((s) => (
            <div key={s.step} className="pipeline-step">
              <div className="step-num-node">{s.step}</div>
              <div className="step-content">
                <h3 style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  {s.icon}
                  {s.title}
                </h3>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Model Performance Table */}
      <section style={{ marginBottom: "3rem" }}>
        <div className="section-header">
          <h2>
            <BarChart3 className="w-6 h-6 text-indigo-500 inline mr-2" />
            Model Performance Comparison
          </h2>
          <p>Evaluating trade-offs between 16-feature and deployed 7-feature models</p>
        </div>

        <div className="glass-card table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Model Version</th>
                  <th>Test Accuracy</th>
                  <th>Test F1-Macro</th>
                  <th>Inputs Required</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Original (16-feature clustering)</td>
                  <td>92.58%</td>
                  <td>0.9368</td>
                  <td>16 Features</td>
                </tr>
                <tr className="highlighted">
                  <td>
                    <strong style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                      Deployed Model (7-feature clustering)
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </strong>
                  </td>
                  <td>
                    <strong>92.32%</strong>
                  </td>
                  <td>
                    <strong>0.9334</strong>
                  </td>
                  <td>
                    <strong>7 Features</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <p style={{ color: "var(--gray-500)", fontSize: "0.88rem", marginTop: "0.75rem" }}>
          * The deployed 7-feature model sacrifices only ~0.26% accuracy compared to the 16-feature baseline while cutting required user input fields by over 56%.
        </p>
      </section>

      {/* Hyperparameters Grid */}
      <section style={{ marginBottom: "3rem" }}>
        <div className="section-header">
          <h2>
            <Settings className="w-6 h-6 text-indigo-500 inline mr-2" />
            Optuna Tuned Hyperparameters
          </h2>
          <p>Optimal configuration derived via Bayesian search</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card stat-blue">
            <div className="stat-label">Hidden Layer Architecture</div>
            <div className="stat-value" style={{ fontSize: "1.6rem" }}>
              (125,)
            </div>
            <div className="stat-description">Single hidden layer with 125 neurons</div>
          </div>

          <div className="stat-card stat-green">
            <div className="stat-label">Alpha (L2 Regularization)</div>
            <div className="stat-value" style={{ fontSize: "1.6rem" }}>
              0.00246
            </div>
            <div className="stat-description">Prevents overfitting on shape features</div>
          </div>

          <div className="stat-card stat-amber">
            <div className="stat-label">Initial Learning Rate</div>
            <div className="stat-value" style={{ fontSize: "1.6rem" }}>
              0.00077
            </div>
            <div className="stat-description">Adam optimizer initial step size</div>
          </div>

          <div className="stat-card stat-cyan">
            <div className="stat-label">Optimization Solver</div>
            <div className="stat-value" style={{ fontSize: "1.6rem" }}>
              Adam
            </div>
            <div className="stat-description">Stochastic gradient-based optimizer</div>
          </div>
        </div>
      </section>

      {/* Cluster Feature Explanation Callout */}
      <section style={{ marginBottom: "3rem" }}>
        <div className="section-header">
          <h2>
            <Lightbulb className="w-6 h-6 text-amber-500 inline mr-2" />
            Understanding the Cluster Feature
          </h2>
          <p>Internal unsupervised grouping mechanism</p>
        </div>

        <div className="cluster-card" style={{ padding: "1.75rem", alignItems: "flex-start" }}>
          <Lightbulb className="w-8 h-8 text-amber-500 flex-shrink-0" />
          <div className="cluster-text">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.5rem", color: "var(--fg)" }}>
              Transparent Feature Augmentation
            </h3>
            <p style={{ color: "var(--gray-500)", fontSize: "0.92rem", marginBottom: "0.5rem" }}>
              The cluster value (0, 1, or 2) is <strong>never requested from the user</strong>. On every prediction request:
            </p>
            <ol style={{ paddingLeft: "1.25rem", color: "var(--gray-500)", fontSize: "0.9rem", marginBottom: "0.75rem" }}>
              <li>The 5 primary raw and 11 derived morphological features (all 16 features) are reconstructed mathematically from the input features.</li>
              <li>The full 16-feature vector is standardized and projected via PCA into the 16-feature K-Means (K=3) clustering pipeline to obtain clean, distinct cluster labels.</li>
              <li>The derived cluster ID is one-hot encoded and concatenated to the 7 VIF-selected features before passing to the MLP classifier.</li>
            </ol>
            <div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "2px solid var(--gray-200)", fontSize: "0.88rem", color: "var(--gray-500)" }}>
              <strong>Full 16-Feature K-Means Clusters:</strong>
              <ul style={{ paddingLeft: "1.25rem", marginTop: "0.25rem" }}>
                <li><strong>Cluster 2:</strong> Bombay <em>(100% Extra Large & Plump family)</em></li>
                <li><strong>Cluster 0:</strong> Barbunya, Cali, Horoz <em>(Large & Elongated shape family)</em></li>
                <li><strong>Cluster 1:</strong> Dermason, Seker, Sira <em>(Small & Round shape family)</em></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Algorithms Benchmark Table */}
      <section>
        <div className="section-header">
          <h2>
            <Award className="w-6 h-6 text-amber-500 inline mr-2" />
            Evaluated ML Algorithms
          </h2>
          <p>Model benchmarks performed during initial model exploration</p>
        </div>

        <div className="glass-card table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Algorithm</th>
                  <th>Model Class</th>
                  <th>Selection Result</th>
                </tr>
              </thead>
              <tbody>
                {ALGORITHMS.map((algo, index) => (
                  <tr key={algo.name} className={algo.winner ? "highlighted" : ""}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{algo.name}</strong>
                    </td>
                    <td style={{ color: "var(--gray-500)" }}>{algo.type}</td>
                    <td>
                      {algo.winner ? (
                        <span className="status-badge used" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                          <Trophy className="w-3.5 h-3.5 text-amber-500" />
                          Selected Winner
                        </span>
                      ) : (
                        <span className="tech-badge">Evaluated</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

