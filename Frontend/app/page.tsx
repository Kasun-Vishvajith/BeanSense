import Link from "next/link";
import StatCard from "@/components/StatCard";

export default function Home() {
  return (
    <div className="page home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-pill">
          <span>✨</span>
          <span>BSc Hons in Data Science · ML Final Project</span>
        </div>

        <h1>
          Classify Dry Beans with <br />
          <span className="gradient-text">Neural Precision</span>
        </h1>

        <p className="hero-subtitle">
          Predict dry bean varieties from <strong>7 morphological shape measurements</strong>{" "}
          using an Optuna-tuned, cluster-aware Multi-Layer Perceptron (MLP) trained on the UCI Dry Bean Dataset.
        </p>

        <Link href="/predict" className="cta-button">
          <span>🚀 Launch Predictor</span>
        </Link>
      </section>

      {/* Stats Section */}
      <section>
        <div className="section-header">
          <h2>📊 At a Glance</h2>
          <p>Key metrics & dataset details underlying the deployed model</p>
        </div>

        <div className="stats-grid">
          <StatCard
            icon="🫘"
            label="Bean Classes"
            value="7"
            description="BARBUNYA, BOMBAY, CALI, DERMASON, HOROZ, SEKER, SIRA"
            color="blue"
          />
          <StatCard
            icon="🧠"
            label="Neural Architecture"
            value="MLP"
            description="Single hidden layer (125 neurons) tuned via Optuna Bayesian search"
            color="green"
          />
          <StatCard
            icon="🎯"
            label="Test Accuracy"
            value="92.32%"
            description="Deployed 7-feature cluster-aware model (Notebook 10 evaluation)"
            color="amber"
          />
          <StatCard
            icon="📁"
            label="Training Size"
            value="10,834"
            description="Stratified training set from 13,543 clean samples (80/20 split)"
            color="cyan"
          />
        </div>
      </section>

      {/* How It Works Section */}
      <section>
        <div className="section-header">
          <h2>⚙️ How It Works</h2>
          <p>Four-step intelligent inference pipeline</p>
        </div>

        <div className="process-grid">
          <div className="process-card glass-card-interactive">
            <div className="step-badge">1</div>
            <h3>📐 7 Key Measurements</h3>
            <p>
              Provide 7 uncorrelated shape metrics (eccentricity, convex area, extent, solidity, roundness, shape factors).
            </p>
          </div>

          <div className="process-card glass-card-interactive">
            <div className="step-badge">2</div>
            <h3>🔬 Derived Clustering</h3>
            <p>
              The backend standardizes and projects inputs via PCA to auto-derive a coarse K-Means shape family (0/1/2).
            </p>
          </div>

          <div className="process-card glass-card-interactive">
            <div className="step-badge">3</div>
            <h3>🧠 MLP Forward Pass</h3>
            <p>
              The 7 features + cluster code feed directly into the retrained Multi-Layer Perceptron neural network.
            </p>
          </div>

          <div className="process-card glass-card-interactive">
            <div className="step-badge">4</div>
            <h3>📈 Confidence Breakdown</h3>
            <p>
              Receive the predicted variety along with per-class Softmax probability distributions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
