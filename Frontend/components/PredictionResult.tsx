import { PredictResponse, BEAN_DESCRIPTIONS } from "@/lib/api";
import {
  Target,
  Trophy,
  BarChart2,
  Layers,
  Ruler,
  Calculator,
  Lightbulb,
  AlertTriangle,
} from "lucide-react";

interface PredictionResultProps {
  result: PredictResponse;
}

export default function PredictionResult({ result }: PredictionResultProps) {
  const sortedProbs = Object.entries(result.probabilities).sort(
    ([, a], [, b]) => b - a
  );

  const topProb = sortedProbs[0]?.[1] ?? 0;
  const topPercentage = (topProb * 100).toFixed(1);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Featured Gradient Border Hero Prediction Card */}
      <div className="gradient-border-card">
        <div className="gradient-border-card-inner p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <span className="section-badge mb-2">Predicted Variety</span>
              <h2 className="font-display text-4xl sm:text-5xl font-normal text-slate-900 tracking-tight mt-1">
                <span className="gradient-text">{result.predicted_class}</span>
              </h2>
            </div>
            
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white font-mono text-sm font-semibold shadow-sm">
              <Target className="w-4 h-4 text-white" />
              <span>{topPercentage}% Confidence</span>
            </div>
          </div>

          <p className="text-slate-600 leading-relaxed text-sm sm:text-base border-t border-slate-100 pt-4">
            {BEAN_DESCRIPTIONS[result.predicted_class] || "High-confidence dry bean classification calculated by the MLP model."}
          </p>
        </div>
      </div>

      {/* Probability Distribution Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <span className="section-badge mb-1">Probability Distribution</span>
          <h4 className="font-sans text-lg font-semibold text-slate-900 mt-1 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-[#0052FF]" />
            <span>Class Confidence Breakdown</span>
          </h4>
        </div>

        <div className="space-y-3.5">
          {sortedProbs.map(([className, prob]) => {
            const isWinner = className === result.predicted_class;
            const pct = (prob * 100).toFixed(1);
            const fillWidth = Math.max(prob * 100, 2);

            return (
              <div key={className} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className={`font-semibold flex items-center gap-1.5 ${isWinner ? "text-[#0052FF]" : "text-slate-700"}`}>
                    {isWinner && <Trophy className="w-3.5 h-3.5 text-[#0052FF]" />}
                    <span>{className}</span>
                  </span>
                  <span className={isWinner ? "text-[#0052FF] font-bold" : "text-slate-500"}>
                    {pct}%
                  </span>
                </div>
                
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isWinner
                        ? "bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] shadow-sm"
                        : "bg-slate-300"
                    }`}
                    style={{ width: `${fillWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature Matrix Table */}
      {result.all_features && Object.keys(result.all_features).length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
            <div>
              <span className="section-badge mb-1">Full Feature Vector</span>
              <h4 className="font-sans text-lg font-semibold text-slate-900 mt-1">
                All 17 Computed Variables (16 Features + Cluster ID)
              </h4>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs font-medium">
              Cluster ID: Cluster {result.cluster}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">#</th>
                  <th className="py-3 px-4 font-semibold">Variable Name</th>
                  <th className="py-3 px-4 font-semibold">Value</th>
                  <th className="py-3 px-4 font-semibold">Variable Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(result.all_features).map(([key, val], idx) => {
                  const isCluster = key === "Cluster";
                  const isPrimary = ["Area", "Perimeter", "MajorAxisLength", "MinorAxisLength", "ConvexArea"].includes(key);

                  return (
                    <tr
                      key={key}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCluster ? "bg-blue-50/40" : ""
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-slate-800">
                        {key === "AspectRation" ? "AspectRatio" : key}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {isCluster
                          ? `Cluster ${val}`
                          : typeof val === "number"
                          ? val < 1 && val > -1
                            ? val.toFixed(6)
                            : val.toFixed(2)
                          : val}
                      </td>
                      <td className="py-3 px-4">
                        {isCluster ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-purple-100 text-purple-700">
                            <Layers className="w-3 h-3 text-purple-600" />
                            <span>K-Means Cluster Signal</span>
                          </span>
                        ) : isPrimary ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-100 text-blue-700">
                            <Ruler className="w-3 h-3 text-blue-600" />
                            <span>Primary Measurement</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                            <Calculator className="w-3 h-3 text-slate-500" />
                            <span>Derived Geometric Feature</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Internal Cluster Note Callout */}
      <div className="p-4 rounded-xl bg-slate-900 text-white flex items-start gap-3 shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-dot-pattern opacity-10 pointer-events-none" />
        <Lightbulb className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5 relative z-10" />
        <div className="text-xs leading-relaxed relative z-10 space-y-1">
          <p className="font-semibold text-slate-200">
            Internal 16-Feature Cluster Signal: Cluster {result.cluster}
          </p>
          <p className="text-slate-400">
            Automatically derived from 16 morphological features via PCA + K-Means (K=3) to provide a shape-family indicator to the neural network classifier.
          </p>
        </div>
      </div>

      {/* Warnings Callout */}
      {result.warnings && result.warnings.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Input Warnings</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-amber-800">
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
