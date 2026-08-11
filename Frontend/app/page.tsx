import Link from "next/link";
import {
  Sparkles,
  Cpu,
  Brain,
  Target,
  Folder,
  BarChart2,
  ArrowRight,
  CircleDot,
  Box,
} from "lucide-react";
import StatCard from "@/components/StatCard";

const BEAN_TYPES = [
  { name: "BARBUNYA", desc: "Speckled pinto-style oval bean", category: "Pinto Shape" },
  { name: "BOMBAY", desc: "Very large, high area white kidney bean", category: "Extra Large" },
  { name: "CALI", desc: "Elongated dark red kidney bean", category: "Red Kidney" },
  { name: "DERMASON", desc: "Small round white bean, highly uniform", category: "Small Round" },
  { name: "HOROZ", desc: "Long cylindrical white bean", category: "Cylindrical" },
  { name: "SEKER", desc: "Spherical smooth sugar bean", category: "Spherical" },
  { name: "SIRA", desc: "Medium oval white bean", category: "Medium Oval" },
];

export default function Home() {
  return (
    <div className="space-y-20 py-4">
      {/* Asymmetric Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center min-h-[500px]">
        {/* Left Text Column */}
        <div className="space-y-6">
          <div className="section-badge flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#0052FF]" />
            <span>BSc Hons in Data Science • ML Final Project</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-[5rem] font-normal leading-[1.08] tracking-tight text-slate-900">
            Classify Dry Beans with{" "}
            <span className="gradient-text gradient-underline">
              Neural Precision
            </span>
          </h1>

          <p className="text-slate-600 text-lg sm:text-xl leading-relaxed max-w-xl font-normal">
            Predict dry bean varieties from <strong>7 morphological shape measurements</strong>{" "}
            using an Optuna-tuned, cluster-aware Multi-Layer Perceptron trained on 13,611 UCI samples.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/predict"
              className="group h-13 px-8 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white font-medium text-base shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-98 transition-all flex items-center gap-2"
            >
              <span>Launch Predictor</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/about-model"
              className="h-13 px-6 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-base hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center justify-center"
            >
              Model Architecture
            </Link>
          </div>
        </div>

        {/* Right Generative Animated Hero Visual */}
        <div className="relative flex items-center justify-center min-h-[380px] lg:min-h-[440px]">
          {/* Ambient Corner Radial Glow */}
          <div className="absolute w-72 h-72 rounded-full bg-[#0052FF]/10 blur-3xl -z-10" />

          {/* Rotating Outer Ring */}
          <div className="absolute w-[320px] h-[320px] sm:w-[380px] sm:h-[380px] rounded-full border border-dashed border-[#0052FF]/30 animate-rotate-ring pointer-events-none" />

          {/* Center Graphic Container */}
          <div className="relative z-10 w-[280px] sm:w-[320px] h-[280px] sm:h-[320px] rounded-3xl bg-white/90 backdrop-blur-md border border-slate-200/80 p-6 shadow-xl flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#0052FF] animate-pulse-dot" />
                <span className="font-mono text-xs uppercase tracking-wider text-slate-500">
                  MLP Model Active
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#0052FF] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                92.32% Acc
              </span>
            </div>

            {/* Floating Graphic Card 1 */}
            <div className="bg-slate-900 text-white p-4 rounded-xl shadow-lg border border-slate-800 animate-float-slow">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-slate-400">Cluster Signal</span>
                <span className="text-xs text-emerald-400 font-mono font-bold">K-Means K=3</span>
              </div>
              <div className="text-sm font-semibold">Shape Family Derived</div>
            </div>

            {/* Floating Graphic Card 2 */}
            <div className="bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white p-4 rounded-xl shadow-md animate-float-fast">
              <div className="flex items-center justify-between text-xs">
                <span>Input Shape Metrics</span>
                <span className="font-mono font-bold">7 Raw Features</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inverted Contrast Stats Section */}
      <section className="bg-[#0F172A] text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-2xl">
        {/* Dot Pattern Texture */}
        <div className="absolute inset-0 bg-dot-pattern opacity-[0.04] pointer-events-none" />

        <div className="relative z-10 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[#4D7CFF] font-mono text-xs uppercase tracking-widest">
                <BarChart2 className="w-3.5 h-3.5 text-[#4D7CFF]" />
                <span>Benchmark Metrics</span>
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-white mt-2">
                At a Glance
              </h2>
            </div>
            <p className="text-slate-400 text-sm max-w-md">
              Key metrics and dataset extractions underlying our retrained cluster-aware MLP neural network.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              icon={<Box className="w-5 h-5 text-white" />}
              label="Bean Varieties"
              value="7"
              description="BARBUNYA, BOMBAY, CALI, DERMASON, HOROZ, SEKER, SIRA"
              inverted
            />
            <StatCard
              icon={<Brain className="w-5 h-5 text-white" />}
              label="Neural Model"
              value="MLP"
              description="125 hidden neurons tuned via Optuna Bayesian optimization"
              inverted
            />
            <StatCard
              icon={<Target className="w-5 h-5 text-white" />}
              label="Test Accuracy"
              value="92.32%"
              description="Evaluated on independent 2,723 test samples"
              inverted
            />
            <StatCard
              icon={<Folder className="w-5 h-5 text-white" />}
              label="Total Samples"
              value="13,611"
              description="High-resolution computer vision extracted shape dataset"
              inverted
            />
          </div>
        </div>
      </section>

      {/* How It Works Process Section */}
      <section className="space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="section-badge">Inference Pipeline</div>
          <h2 className="font-display text-3xl sm:text-4xl font-normal text-slate-900">
            How BeanSense Predicts Variety
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Four-stage intelligent classification pipeline with cluster auto-derivation
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm card-hover-lift space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#0052FF]/10 text-[#0052FF] font-mono text-base font-bold flex items-center justify-center">
              01
            </div>
            <h3 className="font-sans text-base font-semibold text-slate-900">
              7 Raw Measurements
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Input 7 shape metrics (area, perimeter, axis lengths, extent, solidity, roundness, shape factors).
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm card-hover-lift space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#0052FF]/10 text-[#0052FF] font-mono text-base font-bold flex items-center justify-center">
              02
            </div>
            <h3 className="font-sans text-base font-semibold text-slate-900">
              PCA + K-Means Cluster
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              The backend standardizes features and projects via PCA to derive a coarse shape cluster (0, 1, or 2).
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm card-hover-lift space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#0052FF]/10 text-[#0052FF] font-mono text-base font-bold flex items-center justify-center">
              03
            </div>
            <h3 className="font-sans text-base font-semibold text-slate-900">
              MLP Forward Pass
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              The 7 shape features + cluster ID feed into the retrained Multi-Layer Perceptron neural network.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm card-hover-lift space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#0052FF]/10 text-[#0052FF] font-mono text-base font-bold flex items-center justify-center">
              04
            </div>
            <h3 className="font-sans text-base font-semibold text-slate-900">
              Softmax Probabilities
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Receive predicted bean variety along with per-class Softmax probability distribution percentages.
            </p>
          </div>
        </div>
      </section>

      {/* Target Bean Variety Grid */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="section-badge mb-1">Target Classes</div>
            <h2 className="font-display text-3xl font-normal text-slate-900 mt-1">
              Supported Dry Bean Varieties
            </h2>
          </div>
          <Link
            href="/about-beans"
            className="text-xs font-mono uppercase tracking-wider text-[#0052FF] hover:underline font-semibold flex items-center gap-1"
          >
            <span>Explore Full Traits &amp; Comparison</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {BEAN_TYPES.map((b) => (
            <div
              key={b.name}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100/80 hover:border-[#0052FF]/30 transition-all flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-[#0052FF]/10 text-[#0052FF] flex items-center justify-center flex-shrink-0 mt-0.5">
                <CircleDot className="w-4 h-4 text-[#0052FF]" />
              </div>
              <div>
                <div className="font-mono text-xs font-bold text-slate-900">
                  {b.name}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 leading-tight">
                  {b.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
