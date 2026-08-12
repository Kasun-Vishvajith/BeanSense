import Link from "next/link";
import StatCard from "@/components/StatCard";
import {
  Sparkles,
  Rocket,
  BarChart3,
  Layers,
  Brain,
  Target,
  Database,
  Settings,
  Ruler,
  Microscope,
  TrendingUp,
  Sprout,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  return (
    <div className="page home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-pill">
          <Sparkles className="w-4 h-4 text-amber-500 inline mr-1" />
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
          <Rocket className="w-5 h-5 text-white inline mr-2" />
          <span>Launch Predictor</span>
        </Link>
      </section>

      {/* Stats Section */}
      <section>
        <div className="section-header">
          <h2>
            <BarChart3 className="w-6 h-6 text-blue-500 inline mr-2" />
            At a Glance
          </h2>
          <p>Key metrics & dataset details underlying the deployed model</p>
        </div>

        <div className="stats-grid">
          <StatCard
            icon={<Layers className="w-6 h-6 text-blue-500" />}
            label="Bean Classes"
            value="7"
            description="BARBUNYA, BOMBAY, CALI, DERMASON, HOROZ, SEKER, SIRA"
            color="blue"
          />
          <StatCard
            icon={<Brain className="w-6 h-6 text-emerald-500" />}
            label="Neural Architecture"
            value="MLP"
            description="Single hidden layer (125 neurons) tuned via Optuna Bayesian search"
            color="green"
          />
          <StatCard
            icon={<Target className="w-6 h-6 text-amber-500" />}
            label="Test Accuracy"
            value="92.32%"
            description="Deployed 7-feature cluster-aware model evaluation"
            color="amber"
          />
          <StatCard
            icon={<Database className="w-6 h-6 text-cyan-500" />}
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
          <h2>
            <Settings className="w-6 h-6 text-indigo-500 inline mr-2" />
            How It Works
          </h2>
          <p>Four-step intelligent inference pipeline</p>
        </div>

        <div className="process-grid">
          <div className="process-card glass-card-interactive">
            <div className="step-badge">1</div>
            <h3>
              <Ruler className="w-5 h-5 text-blue-500 inline mr-1.5" />
              7 Key Measurements
            </h3>
            <p>
              Provide 7 uncorrelated shape metrics (eccentricity, convex area, extent, solidity, roundness, shape factors).
            </p>
          </div>

          <div className="process-card glass-card-interactive">
            <div className="step-badge">2</div>
            <h3>
              <Microscope className="w-5 h-5 text-emerald-500 inline mr-1.5" />
              Derived Clustering
            </h3>
            <p>
              The backend standardizes and projects inputs via PCA to auto-derive a coarse K-Means shape family (0/1/2).
            </p>
          </div>

          <div className="process-card glass-card-interactive">
            <div className="step-badge">3</div>
            <h3>
              <Brain className="w-5 h-5 text-purple-500 inline mr-1.5" />
              MLP Forward Pass
            </h3>
            <p>
              The 7 features + cluster code feed directly into the retrained Multi-Layer Perceptron neural network.
            </p>
          </div>

          <div className="process-card glass-card-interactive">
            <div className="step-badge">4</div>
            <h3>
              <TrendingUp className="w-5 h-5 text-amber-500 inline mr-1.5" />
              Confidence Breakdown
            </h3>
            <p>
              Receive the predicted variety along with per-class Softmax probability distributions.
            </p>
          </div>
        </div>
      </section>

      {/* 7 Bean Varieties Showcase */}
      <section style={{ marginTop: "3.5rem" }}>
        <div className="section-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <h2>
              <Sprout className="w-6 h-6 text-emerald-500 inline mr-2" />
              Registered Bean Varieties
            </h2>
            <p>Real high-resolution photographs & morphological profiles</p>
          </div>
          <Link href="/about-beans" style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--primary)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <span>Explore Full Variety Specs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "1rem" }}>
          {[
            { name: "BARBUNYA", img: "/beans/barbunya.png", tag: "Large Speckled" },
            { name: "BOMBAY", img: "/beans/bombay.png", tag: "Extra Large" },
            { name: "CALI", img: "/beans/cali.png", tag: "Large White" },
            { name: "DERMASON", img: "/beans/dermason.png", tag: "Small Round" },
            { name: "HOROZ", img: "/beans/horoz.png", tag: "Medium Curved" },
            { name: "SEKER", img: "/beans/seker.png", tag: "Small Spherical" },
            { name: "SIRA", img: "/beans/sira.png", tag: "Medium Versatile" },
          ].map((b) => (
            <Link
              key={b.name}
              href="/about-beans"
              className="glass-card-interactive"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "1rem 0.75rem",
                textAlign: "center",
                textDecoration: "none",
                borderRadius: "12px",
                border: "2px solid var(--gray-200)",
                background: "var(--bg-white)"
              }}
            >
              <img
                src={b.img}
                alt={b.name}
                style={{ width: "80px", height: "80px", borderRadius: "50%", objectFit: "cover", marginBottom: "0.75rem", border: "2px solid var(--gray-200)" }}
              />
              <span style={{ fontWeight: 800, fontSize: "0.85rem", color: "var(--fg)" }}>{b.name}</span>
              <span style={{ fontSize: "0.72rem", color: "var(--gray-500)", marginTop: "0.2rem" }}>{b.tag}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
