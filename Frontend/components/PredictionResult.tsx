import { PredictResponse, BEAN_DESCRIPTIONS } from "@/lib/api";
import {
  Target,
  BarChart3,
  FileSpreadsheet,
  Sparkles,
  Ruler,
  Calculator,
  Lightbulb,
  AlertTriangle,
} from "lucide-react";

const BEAN_IMAGES: Record<string, string> = {
  BARBUNYA: "/beans/barbunya.png",
  BOMBAY: "/beans/bombay.png",
  CALI: "/beans/cali.png",
  DERMASON: "/beans/dermason.png",
  HOROZ: "/beans/horoz.png",
  SEKER: "/beans/seker.png",
  SIRA: "/beans/sira.png",
};

interface PredictionResultProps {
  result: PredictResponse;
}

export default function PredictionResult({ result }: PredictionResultProps) {
  const sortedProbs = Object.entries(result.probabilities).sort(
    ([, a], [, b]) => b - a
  );

  const topProb = sortedProbs[0]?.[1] ?? 0;
  const topPercentage = (topProb * 100).toFixed(1);
  const beanImagePath = BEAN_IMAGES[result.predicted_class];

  return (
    <div className="result-dashboard">
      {/* Hero Prediction Result */}
      <div className="result-hero">
        <div className="result-tag">Predicted Variety</div>
        
        {beanImagePath && (
          <div style={{ margin: "0.5rem 0 1rem 0", display: "flex", justifyContent: "center" }}>
            <img
              src={beanImagePath}
              alt={result.predicted_class}
              style={{
                width: "130px",
                height: "130px",
                borderRadius: "16px",
                objectFit: "cover",
                border: "4px solid var(--bg-white)",
                boxShadow: "0 6px 16px rgba(0,0,0,0.12)"
              }}
            />
          </div>
        )}

        <div className="predicted-variety">{result.predicted_class}</div>
        <div className="confidence-badge" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
          <Target className="w-4 h-4 text-emerald-500" />
          <span>{topPercentage}% Confidence</span>
        </div>
        <p className="bean-desc">
          {BEAN_DESCRIPTIONS[result.predicted_class] || ""}
        </p>
      </div>

      {/* Probability Distribution Cards */}
      <div className="glass-card probabilities-card">
        <h4 style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <BarChart3 className="w-5 h-5 text-blue-500" />
          Class Confidence Probabilities
        </h4>
        <div className="confidence-bars">
          {sortedProbs.map(([className, prob]) => {
            const isWinner = className === result.predicted_class;
            const pct = (prob * 100).toFixed(1);
            const fillWidth = Math.max(prob * 100, 2); // min 2% for visibility

            return (
              <div key={className} className="confidence-row">
                <span
                  className={`confidence-label ${isWinner ? "winner" : ""}`}
                >
                  {className}
                </span>
                <div className="confidence-track">
                  <div
                    className={`confidence-fill ${isWinner ? "winner" : ""}`}
                    style={{ width: `${fillWidth}%` }}
                  />
                </div>
                <span className={`confidence-val ${isWinner ? "winner" : ""}`}>
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* All 17 Variables Feature Matrix Table */}
      {result.all_features && Object.keys(result.all_features).length > 0 && (
        <div className="glass-card table-card" style={{ marginTop: "0.5rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h4 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <FileSpreadsheet className="w-5 h-5 text-blue-500" />
              All 17 Computed Variables (16 Features + Cluster ID)
            </h4>
            <span className="field-hint-badge" style={{ background: "var(--secondary-light)", color: "var(--secondary)" }}>
              K-Means Cluster: Cluster {result.cluster}
            </span>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Variable Name</th>
                  <th>Calculated Value</th>
                  <th>Variable Type</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(result.all_features).map(([key, val], idx) => {
                  const isCluster = key === "Cluster";
                  const isPrimary = ["Area", "Perimeter", "MajorAxisLength", "MinorAxisLength", "ConvexArea"].includes(key);
                  
                  return (
                    <tr key={key} className={isCluster ? "highlighted" : ""}>
                      <td style={{ opacity: 0.5, fontSize: "0.85rem" }}>{idx + 1}</td>
                      <td>
                        <strong>{key === "AspectRation" ? "AspectRatio" : key}</strong>
                      </td>
                      <td>
                        <strong style={{ color: isCluster ? "var(--secondary)" : "var(--fg)" }}>
                          {isCluster ? `Cluster ${val}` : typeof val === "number" ? (val < 1 && val > -1 ? val.toFixed(6) : val.toFixed(2)) : val}
                        </strong>
                      </td>
                      <td>
                        {isCluster ? (
                          <span className="status-badge" style={{ background: "var(--primary-light)", color: "var(--primary)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                            K-Means Cluster Label
                          </span>
                        ) : isPrimary ? (
                          <span className="status-badge used" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                            <Ruler className="w-3.5 h-3.5 text-emerald-600" />
                            Primary Raw Measurement
                          </span>
                        ) : (
                          <span className="status-badge" style={{ background: "var(--bg-muted)", color: "var(--gray-500)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                            <Calculator className="w-3.5 h-3.5 text-cyan-600" />
                            Derived Geometric Feature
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

      {/* Internal Cluster Feature Note */}
      <div className="cluster-card" style={{ marginTop: "0.5rem" }}>
        <Lightbulb className="w-6 h-6 text-amber-500 flex-shrink-0" />
        <div className="cluster-text">
          <p>
            <strong>Internal 16-Feature Cluster ID:</strong> Cluster {result.cluster}
          </p>
          <span>
            Calculated from all 16 morphological features via PCA + K-Means (K=3) to provide a clear, accurate shape-family cluster signal to the MLP classifier.
          </span>
        </div>
      </div>

      {/* Warnings Callout */}
      {result.warnings && result.warnings.length > 0 && (
        <div
          className="warning-callout"
          style={{
            marginTop: "1rem",
            padding: "1.25rem 1.5rem",
            borderRadius: "12px",
            background: "#fff1f2",
            border: "1px solid #ffe4e6",
            borderLeft: "6px solid #e11d48",
            boxShadow: "0 4px 12px rgba(225, 29, 72, 0.08)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#9f1239", fontSize: "1.05rem", fontWeight: 700 }}>
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <span>Out-of-Range Parameter Warning</span>
          </div>
          <p style={{ margin: "0.4rem 0 0.6rem 0", color: "#be123c", fontSize: "0.9rem", fontWeight: 600 }}>
            The following input parameter value(s) fall outside the trained model parameter values. Prediction result may be wrong or misleading:
          </p>
          <ul style={{ paddingLeft: "1.25rem", margin: 0, color: "#881337", fontSize: "0.88rem", lineHeight: "1.5" }}>
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

