import {
  Brain,
  Zap,
  TrendingUp,
  Settings,
  Lightbulb,
  CheckCircle2,
  Trophy,
} from "lucide-react";
import StatCard from "@/components/StatCard";

export const metadata = {
  title: "About the Model — BeanSense",
  description:
    "How the MLP classifier was built: algorithm comparison, feature selection, clustering, and hyperparameter tuning.",
};

const PIPELINE_STEPS = [
  {
    step: 1,
    title: "Data Cleaning & Split",
    desc: "Duplicates removed (13,611 → 13,543). IQR outlier checks performed. Stratified 80/20 train/test split (10,834 train / 2,709 test).",
  },
  {
    step: 2,
    title: "Multicollinearity Reduction (VIF)",
    desc: "Variance Inflation Factor (VIF) filtering eliminated 9 redundant features (VIF > 10), retaining 7 uncorrelated morphological inputs.",
  },
  {
    step: 3,
    title: "Unsupervised Clustering",
    desc: "Features were standardized and projected via PCA into K-Means (K=3) to extract a coarse shape-family cluster label (0/1/2).",
  },
  {
    step: 4,
    title: "Algorithm Benchmarking",
    desc: "Evaluated 8 distinct ML algorithms: Logistic Regression, Random Forest, Extra Trees, XGBoost, LightGBM, CatBoost, SVM, and MLP.",
  },
  {
    step: 5,
    title: "Bayesian Optuna Tuning",
    desc: "Hyperparameters for all candidate models were systematically tuned across 30 Optuna trials using 3-fold cross-validation.",
  },
  {
    step: 6,
    title: "Winner Selection: MLP Neural Net",
    desc: "Multi-Layer Perceptron (MLP) achieved the highest F1-Macro & accuracy scores, outperforming tree ensembles and kernel methods.",
  },
  {
    step: 7,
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
    <div className="space-y-12">
      {/* Header */}
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <div className="section-badge">Model Architecture</div>
        <h1 className="font-display text-4xl sm:text-5xl font-normal text-slate-900 tracking-tight">
          Model Architecture &amp; Methodology
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
          Inside the cluster-aware MLP neural network: feature selection, Optuna hyperparameter tuning, and performance evaluation benchmarks.
        </p>
      </div>

      {/* 7-Step ML Pipeline */}
      <div className="space-y-6">
        <div>
          <span className="section-badge mb-1">Development Lifecycle</span>
          <h2 className="font-display text-3xl font-normal text-slate-900 mt-1">
            7-Step Machine Learning Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PIPELINE_STEPS.map((s) => (
            <div
              key={s.step}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm card-hover-lift space-y-3"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0052FF] to-[#4D7CFF] text-white font-mono text-sm font-bold flex items-center justify-center shadow-sm">
                0{s.step}
              </div>
              <h3 className="font-sans text-base font-semibold text-slate-900">
                {s.title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Model Performance Table */}
      <div className="space-y-6">
        <div>
          <span className="section-badge mb-1">Evaluation Metrics</span>
          <h2 className="font-display text-3xl font-normal text-slate-900 mt-1">
            Model Performance Benchmarks
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Evaluating trade-offs between full 16-feature baseline and deployed 7-feature model.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">Model Version</th>
                  <th className="py-3 px-4 font-semibold">Test Accuracy</th>
                  <th className="py-3 px-4 font-semibold">Test F1-Macro</th>
                  <th className="py-3 px-4 font-semibold">Inputs Required</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 text-slate-700">
                    Original (16-feature clustering)
                  </td>
                  <td className="py-3 px-4 text-slate-900">92.58%</td>
                  <td className="py-3 px-4 text-slate-900">0.9368</td>
                  <td className="py-3 px-4 text-slate-600">16 Features</td>
                </tr>
                <tr className="bg-blue-50/40 font-bold hover:bg-blue-50/60 transition-colors">
                  <td className="py-3 px-4 text-[#0052FF] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0052FF]" />
                    <span>Deployed Model (7-feature clustering)</span>
                  </td>
                  <td className="py-3 px-4 text-[#0052FF]">92.32%</td>
                  <td className="py-3 px-4 text-[#0052FF]">0.9334</td>
                  <td className="py-3 px-4 text-[#0052FF]">7 Features</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 font-sans border-t border-slate-100 pt-3">
            * The deployed 7-feature model sacrifices only ~0.26% accuracy compared to the 16-feature baseline while reducing required user input fields by over 56%.
          </p>
        </div>
      </div>

      {/* Optuna Tuned Hyperparameters Grid */}
      <div className="space-y-6">
        <div>
          <span className="section-badge mb-1">Hyperparameter Tuning</span>
          <h2 className="font-display text-3xl font-normal text-slate-900 mt-1">
            Optuna Tuned Hyperparameters
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            icon={<Brain className="w-5 h-5 text-white" />}
            label="Hidden Architecture"
            value="(125,)"
            description="Single hidden layer with 125 neurons"
          />
          <StatCard
            icon={<Zap className="w-5 h-5 text-white" />}
            label="L2 Regularization"
            value="0.00246"
            description="Alpha penalty to prevent overfitting"
          />
          <StatCard
            icon={<TrendingUp className="w-5 h-5 text-white" />}
            label="Learning Rate"
            value="0.00077"
            description="Adam optimizer initial step size"
          />
          <StatCard
            icon={<Settings className="w-5 h-5 text-white" />}
            label="Optimization Solver"
            value="Adam"
            description="Stochastic gradient-based optimizer"
          />
        </div>
      </div>

      {/* Cluster Feature Explanation Box */}
      <div className="bg-[#0F172A] text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden space-y-4">
        <div className="absolute inset-0 bg-dot-pattern opacity-[0.04] pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[#4D7CFF] font-mono text-xs uppercase tracking-widest">
            <Lightbulb className="w-3.5 h-3.5 text-[#4D7CFF]" />
            <span>Feature Augmentation</span>
          </span>
          
          <h3 className="font-display text-2xl font-normal text-white">
            Unsupervised K-Means Cluster Derivation
          </h3>

          <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
            The cluster value (Cluster 0, 1, or 2) is <strong>never manually entered by the user</strong>. On every single prediction request:
          </p>

          <ol className="list-decimal pl-5 text-slate-300 text-xs sm:text-sm space-y-1.5 font-sans">
            <li>The 5 primary raw and 11 derived morphological features are mathematically derived.</li>
            <li>The full feature vector is standardized and projected via PCA into the K-Means (K=3) clustering pipeline.</li>
            <li>The derived cluster ID is one-hot encoded and concatenated to the 7 VIF-selected features before entering the MLP classifier.</li>
          </ol>

          <div className="border-t border-slate-800 pt-4 mt-4 text-xs text-slate-400 space-y-1">
            <strong className="text-slate-200">K-Means Shape Family Clusters:</strong>
            <ul className="list-disc pl-5 space-y-0.5">
              <li><strong>Cluster 2:</strong> Bombay <em>(100% Extra Large &amp; Plump family)</em></li>
              <li><strong>Cluster 0:</strong> Barbunya, Cali, Horoz <em>(Large &amp; Elongated shape family)</em></li>
              <li><strong>Cluster 1:</strong> Dermason, Seker, Sira <em>(Small &amp; Round shape family)</em></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Algorithms Benchmark Table */}
      <div className="space-y-6">
        <div>
          <span className="section-badge mb-1">Algorithm Selection</span>
          <h2 className="font-display text-3xl font-normal text-slate-900 mt-1">
            Evaluated Machine Learning Algorithms
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">#</th>
                  <th className="py-3 px-4 font-semibold">Algorithm</th>
                  <th className="py-3 px-4 font-semibold">Model Class</th>
                  <th className="py-3 px-4 font-semibold">Selection Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ALGORITHMS.map((algo, index) => (
                  <tr
                    key={algo.name}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      algo.winner ? "bg-blue-50/40 font-bold" : ""
                    }`}
                  >
                    <td className="py-3 px-4 text-slate-400">{index + 1}</td>
                    <td className="py-3 px-4 text-slate-900">{algo.name}</td>
                    <td className="py-3 px-4 text-slate-500 font-sans">{algo.type}</td>
                    <td className="py-3 px-4">
                      {algo.winner ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#0052FF] text-white">
                          <Trophy className="w-3 h-3 text-white" />
                          <span>Selected Winner</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                          Evaluated
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
