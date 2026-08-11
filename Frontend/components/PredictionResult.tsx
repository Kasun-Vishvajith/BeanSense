import { PredictResponse, BEAN_DESCRIPTIONS } from "@/lib/api";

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
    <div className="result-dashboard">
      {/* Hero Prediction Result */}
      <div className="result-hero">
        <div className="result-tag">Predicted Variety</div>
        <div className="predicted-variety">{result.predicted_class}</div>
        <div className="confidence-badge">
          <span>🎯</span>
          <span>{topPercentage}% Confidence</span>
        </div>
        <p className="bean-desc">
          {BEAN_DESCRIPTIONS[result.predicted_class] || ""}
        </p>
      </div>

      {/* Probability Distribution Cards */}
      <div className="glass-card probabilities-card">
        <h4>Class Confidence Probabilities</h4>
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
        <div className="glass-card table-card" style={{ marginTop: "1.5rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h4 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
              📊 All 17 Computed Variables (16 Features + Cluster ID)
            </h4>
            <span className="field-hint-badge" style={{ background: "rgba(34,197,94,0.15)", color: "#4ade80" }}>
              16 K-Means Cluster: Cluster {result.cluster}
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
                      <td style={{ opacity: 0.6, fontSize: "0.85rem" }}>{idx + 1}</td>
                      <td>
                        <strong>{key === "AspectRation" ? "AspectRatio" : key}</strong>
                      </td>
                      <td>
                        <strong style={{ color: isCluster ? "var(--accent-glow)" : "var(--text-main)" }}>
                          {isCluster ? `Cluster ${val}` : typeof val === "number" ? (val < 1 && val > -1 ? val.toFixed(6) : val.toFixed(2)) : val}
                        </strong>
                      </td>
                      <td>
                        {isCluster ? (
                          <span className="status-badge used" style={{ background: "rgba(168,85,247,0.2)", color: "#c084fc" }}>
                            🔮 K-Means Cluster Label
                          </span>
                        ) : isPrimary ? (
                          <span className="status-badge used" style={{ background: "rgba(59,130,246,0.2)", color: "#60a5fa" }}>
                            📐 Primary Raw Measurement
                          </span>
                        ) : (
                          <span className="status-badge dropped" style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-muted)" }}>
                            🧮 Derived Geometric Feature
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
      <div className="cluster-card" style={{ marginTop: "1.5rem" }}>
        <span className="cluster-icon">💡</span>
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
        <div className="warning-callout" style={{ marginTop: "1.5rem" }}>
          <strong>⚠️ Input Warnings</strong>
          <ul style={{ paddingLeft: "1.25rem", marginTop: "0.4rem" }}>
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
