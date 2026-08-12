"use client";

import { useState, useEffect } from "react";
import {
  fetchMetadata,
  fetchPrediction,
  extractImage,
  PredictRequest,
  PredictResponse,
  FeatureMetadataMap,
  RAW_FEATURE_LABELS,
  SAMPLE_BEANS,
} from "@/lib/api";
import PredictionResult from "./PredictionResult";
import {
  Camera,
  UploadCloud,
  FlaskConical,
  Ruler,
  Sparkles,
  RotateCcw,
  AlertTriangle,
  AlertOctagon,
  XCircle,
  CheckCircle2,
  HelpCircle,
  Info,
} from "lucide-react";

const BEAN_THUMBNAILS: Record<string, string> = {
  BARBUNYA: "/beans/barbunya.png",
  BOMBAY: "/beans/bombay.png",
  CALI: "/beans/cali.png",
  DERMASON: "/beans/dermason.png",
  HOROZ: "/beans/horoz.png",
  SEKER: "/beans/seker.png",
  SIRA: "/beans/sira.png",
};

/**
 * Machine-Trained Feature Space Distribution (UCI Dry Bean Dataset).
 * Defines valid dataset range bounds, dataset mean, std, and descriptions for all 6 primary raw measurements.
 */
export interface RawTrainedRegion {
  min: number;
  max: number;
  mean: number;
  std: number;
  unit: string;
  desc: string;
}

export const TRAINED_REGIONS: Record<string, RawTrainedRegion> = {
  Area: {
    min: 20420,
    max: 254616,
    mean: 53048,
    std: 29324,
    unit: "px²",
    desc: "Total count of interior foreground pixels inside the bean contour",
  },
  Perimeter: {
    min: 524.7,
    max: 1985.4,
    mean: 855.3,
    std: 214.3,
    unit: "px",
    desc: "Continuous boundary arc length outlining the outer bean silhouette",
  },
  MajorAxisLength: {
    min: 183.6,
    max: 738.8,
    mean: 320.1,
    std: 85.7,
    unit: "px",
    desc: "Length of the longest longitudinal central axis passing through centroid",
  },
  MinorAxisLength: {
    min: 122.5,
    max: 460.2,
    mean: 202.3,
    std: 45.0,
    unit: "px",
    desc: "Length of the shortest transverse width axis perpendicular to major axis",
  },
  ConvexArea: {
    min: 20684,
    max: 251082,
    mean: 53736,
    std: 29803,
    unit: "px²",
    desc: "Pixel area enclosed by the minimum convex polygon hull",
  },
  BoundingBoxArea: {
    min: 28145,
    max: 332608,
    mean: 70892,
    std: 38815,
    unit: "px²",
    desc: "Pixel area of the minimum bounding rectangle enclosing the bean mask",
  },
};

const RAW_KEYS = Object.keys(TRAINED_REGIONS);

export default function PredictionForm() {
  const [metadata, setMetadata] = useState<FeatureMetadataMap | null>(null);
  const [metaError, setMetaError] = useState<string>("");
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [selectedSample, setSelectedSample] = useState<string | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  // Pre-fill default sample (SEKER) on mount
  useEffect(() => {
    loadSample("SEKER");
    fetchMetadata()
      .then((meta) => setMetadata(meta))
      .catch((err) => {
        setMetaError(
          `Could not fetch backend metadata: ${err.message}. Ensure Python server is running.`
        );
      });
  }, []);

  const handleChange = (key: string, value: string) => {
    setSelectedSample(null);
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  const loadSample = (beanClass: string) => {
    const sample = SAMPLE_BEANS[beanClass];
    if (!sample) return;
    const newValues: Record<string, string> = {};
    for (const key of RAW_KEYS) {
      newValues[key] = String((sample as Record<string, number>)[key] || "");
    }
    setFormValues(newValues);
    setSelectedSample(beanClass);
    setResult(null);
    setError("");
  };

  const resetToDefaults = () => {
    loadSample("SEKER");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    const request: Record<string, number> = {};
    for (const key of RAW_KEYS) {
      const val = parseFloat(formValues[key]);
      if (isNaN(val)) {
        setError(`Invalid numeric value for ${RAW_FEATURE_LABELS[key] || key}: "${formValues[key]}"`);
        setLoading(false);
        return;
      }
      request[key] = val;
    }

    // ── Hard Block: Negative Values ──────────────────────────────────
    const negKeys = RAW_KEYS.filter((k) => {
      const v = parseFloat(formValues[k]);
      return !isNaN(v) && v < 0;
    });
    if (negKeys.length > 0) {
      const names = negKeys
        .map((k) => typeof RAW_FEATURE_LABELS[k] === "object"
          ? (RAW_FEATURE_LABELS[k] as unknown as { label: string }).label
          : (RAW_FEATURE_LABELS[k] || k))
        .join(", ");
      setError(`Negative values are not physically valid and prediction is blocked. Fix: ${names}.`);
      setLoading(false);
      return;
    }

    try {
      const prediction = await fetchPrediction(request as unknown as PredictRequest);
      setResult(prediction);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred while predicting.");
      }
    } finally {
      setLoading(false);
    }
  };

  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setResult(null);
    setSelectedSample(null);
    setLoading(true);

    const previewUrl = URL.createObjectURL(file);
    setUploadedImagePreview(previewUrl);

    try {
      const res = await extractImage(file);
      if (res.raw_measurements) {
        const newVals: Record<string, string> = {};
        for (const [k, v] of Object.entries(res.raw_measurements)) {
          newVals[k] = String(v);
        }
        setFormValues((prev) => ({ ...prev, ...newVals }));
      }
      setResult(res);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Image extraction failed: ${err.message}`);
      } else {
        setError("Failed to extract measurements from image.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Inter-Feature Geometric Relational Consistency Checks ───────────
  const getGeometricRelations = () => {
    const area = parseFloat(formValues["Area"] || "0");
    const perimeter = parseFloat(formValues["Perimeter"] || "0");
    const major = parseFloat(formValues["MajorAxisLength"] || "0");
    const minor = parseFloat(formValues["MinorAxisLength"] || "0");
    const convex = parseFloat(formValues["ConvexArea"] || "0");
    const bbox = parseFloat(formValues["BoundingBoxArea"] || "0");

    const issues: { type: "error" | "warning"; message: string }[] = [];

    // Relational Check 1: ConvexArea >= Area
    if (area > 0 && convex > 0 && convex < area) {
      issues.push({
        type: "error",
        message: `Convex Area (${convex.toLocaleString()} px²) cannot be smaller than Area (${area.toLocaleString()} px²). The outer convex polygon hull must enclose the bean mask.`,
      });
    }

    // Relational Check 2: BoundingBoxArea >= ConvexArea
    if (convex > 0 && bbox > 0 && bbox < convex) {
      issues.push({
        type: "error",
        message: `Bounding Box Area (${bbox.toLocaleString()} px²) cannot be smaller than Convex Area (${convex.toLocaleString()} px²). Bounding rectangle must enclose the convex hull.`,
      });
    }

    // Relational Check 3: MajorAxisLength >= MinorAxisLength
    if (major > 0 && minor > 0 && minor > major) {
      issues.push({
        type: "error",
        message: `Minor Axis Length (${minor.toFixed(1)} px) cannot be greater than Major Axis Length (${major.toFixed(1)} px).`,
      });
    }

    // Relational Check 4: Perimeter > 2 * MajorAxisLength
    if (major > 0 && perimeter > 0 && perimeter <= 2 * major) {
      issues.push({
        type: "warning",
        message: `Perimeter (${perimeter.toFixed(1)} px) is physically too short relative to Major Axis Length (${major.toFixed(1)} px).`,
      });
    }

    return issues;
  };

  const relationalIssues = getGeometricRelations();

  // ── Out-of-Bound & Negative Value Checks (frontend-only) ────────────
  const negativeFields: { key: string; label: string; value: number }[] = [];
  const outOfBoundsFields: { key: string; label: string; value: number; min: number; max: number; unit: string }[] = [];

  for (const key of RAW_KEYS) {
    const valStr = formValues[key] || "";
    const val = parseFloat(valStr);
    if (!isNaN(val)) {
      const region = TRAINED_REGIONS[key];
      const label = typeof RAW_FEATURE_LABELS[key] === "object"
        ? (RAW_FEATURE_LABELS[key] as unknown as { label: string }).label
        : (RAW_FEATURE_LABELS[key] || key);
      if (val < 0) {
        negativeFields.push({ key, label, value: val });
      } else if (val > 0 && (val < region.min || val > region.max)) {
        outOfBoundsFields.push({ key, label, value: val, min: region.min, max: region.max, unit: region.unit });
      }
    }
  }

  return (
    <div className="predict-container">
      {/* OpenCV Photo Upload Box Card */}
      <div className="glass-card" style={{ marginBottom: "0.75rem", padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, color: "var(--fg)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Camera className="w-5 h-5 text-blue-500" />
              Auto-Extract Measurements from Bean Photo (OpenCV)
            </h3>
            <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.85rem", color: "var(--gray-500)" }}>
              Upload a dry bean photo to extract contour pixels and calculate the 6 raw measurements automatically.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", flexWrap: "wrap" }}>
          <label
            style={{
              flex: 1,
              minWidth: "240px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "1.5rem",
              borderRadius: "8px",
              border: "2px dashed var(--gray-300)",
              background: "var(--bg-muted)",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >
            <UploadCloud className="w-8 h-8 text-blue-500" style={{ marginBottom: "0.5rem" }} />
            <span style={{ fontWeight: 600, fontSize: "0.95rem", color: "var(--fg)" }}>Click or Drag Bean Photo Here</span>
            <span style={{ fontSize: "0.8rem", color: "var(--gray-500)", marginTop: "0.25rem" }}>Supports JPG, PNG, WEBP</span>
            <input type="file" accept="image/*" onChange={handleImageFileChange} style={{ display: "none" }} />
          </label>

          {uploadedImagePreview && (
            <div style={{ width: "110px", height: "110px", borderRadius: "8px", overflow: "hidden", border: "2px solid var(--gray-200)" }}>
              <img src={uploadedImagePreview} alt="Uploaded Bean Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
        </div>
      </div>

      {/* Preset Variety Selection Chips */}
      <div className="sample-selector-box" style={{ marginBottom: "1rem" }}>
        <div className="sample-selector-title">
          <label style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <FlaskConical className="w-4 h-4 text-emerald-500" />
            Quick Test Presets
          </label>
          {selectedSample && (
            <span className="field-hint-badge">
              Active Preset: <strong>{selectedSample}</strong>
            </span>
          )}
        </div>
        <div className="sample-chips">
          {Object.keys(SAMPLE_BEANS).map((cls) => (
            <button
              key={cls}
              type="button"
              className={`sample-chip ${selectedSample === cls ? "active" : ""}`}
              onClick={() => loadSample(cls)}
            >
              {BEAN_THUMBNAILS[cls] ? (
                <img
                  src={BEAN_THUMBNAILS[cls]}
                  alt={cls}
                  style={{ width: "20px", height: "20px", borderRadius: "50%", objectFit: "cover" }}
                />
              ) : (
                <Sparkles className="w-4 h-4 text-emerald-500" />
              )}
              <span>{cls}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Metadata fetch error notification */}
      {metaError && (
        <div className="error-callout" style={{ marginBottom: "1rem" }}>
          <AlertTriangle className="w-5 h-5 text-rose-500" />
          <div>{metaError}</div>
        </div>
      )}

      {/* Main Input Form for 6 Basic Raw Image Measurements */}
      <form onSubmit={handleSubmit} className="glass-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
          <div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, color: "var(--fg)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Ruler className="w-5 h-5 text-blue-500" />
              Enter 6 Basic Raw Image Measurements
            </h3>
            <p style={{ fontSize: "0.85rem", color: "var(--gray-500)", marginTop: "0.25rem" }}>
              Values are automatically evaluated against the machine-trained distribution bounds (13,543 UCI samples).
            </p>
          </div>

          <span
            style={{
              padding: "0.35rem 0.75rem",
              background: "var(--secondary-light)",
              color: "var(--secondary-hover)",
              borderRadius: "20px",
              fontSize: "0.78rem",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
            }}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Machine-Trained Region Bounds
          </span>
        </div>

        {/* 6 Input Fields Grid */}
        <div className="form-grid">
          {RAW_KEYS.map((key) => {
            const region = TRAINED_REGIONS[key];
            const meta = metadata?.[key] || region;
            const valStr = formValues[key] || "";
            const valNum = parseFloat(valStr);
            const isValid = !isNaN(valNum) && valNum > 0;
            const isInside = isValid && valNum >= region.min && valNum <= region.max;
            const isNegative = !isNaN(valNum) && valNum <= 0;
            const isOutOfRange = isValid && (valNum < region.min || valNum > region.max);

            // Progress percent relative to trained region min-max
            const pct = isValid
              ? Math.min(100, Math.max(0, ((valNum - region.min) / (region.max - region.min)) * 100))
              : 0;

            return (
              <div key={key} className="form-field">
                {/* Header label & Status Badge */}
                <div className="field-label-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                  <label htmlFor={`field-${key}`} style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--fg)" }}>
                    {typeof RAW_FEATURE_LABELS[key] === "object" ? (RAW_FEATURE_LABELS[key] as unknown as { label: string }).label : (RAW_FEATURE_LABELS[key] || key)}{" "}
                    <span style={{ opacity: 0.6, fontSize: "0.78rem" }}>({region.unit})</span>
                  </label>

                  {/* Machine Trained Status Pill Badge */}
                  {isValid && (
                    <span
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "0.15rem 0.55rem",
                        borderRadius: "12px",
                        background: isInside
                          ? "var(--secondary-light)"
                          : isOutOfRange
                            ? "var(--accent-light)"
                            : "var(--rose-light)",
                        color: isInside
                          ? "var(--secondary-hover)"
                          : isOutOfRange
                            ? "var(--accent-hover)"
                            : "var(--rose)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      {isInside ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          In Trained Region
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Out of Bounds
                        </>
                      )}
                    </span>
                  )}
                </div>

                {/* Input Text Box */}
                <div className="input-wrapper" style={{ position: "relative" }}>
                  <input
                    id={`field-${key}`}
                    type="number"
                    step="any"
                    className="input-field"
                    style={{
                      borderColor: isNegative
                        ? "var(--rose)"
                        : isOutOfRange
                          ? "var(--accent)"
                          : isInside
                            ? "var(--secondary)"
                            : undefined,
                      backgroundColor: isNegative
                        ? "rgba(244, 63, 94, 0.05)"
                        : isOutOfRange
                          ? "rgba(245, 158, 11, 0.05)"
                          : undefined,
                      fontWeight: 600,
                    }}
                    placeholder={`e.g. ${region.mean.toFixed(0)}`}
                    value={formValues[key] || ""}
                    onChange={(e) => handleChange(key, e.target.value)}
                    required
                  />
                </div>

                {/* Machine Trained Region Range Bar */}
                <div style={{ marginTop: "0.35rem" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.72rem",
                      color: "var(--gray-500)",
                      marginBottom: "0.2rem",
                    }}
                  >
                    <span>Min: {region.min.toLocaleString()}</span>
                    <span style={{ fontWeight: 600 }}>Trained Valid Region</span>
                    <span>Max: {region.max.toLocaleString()}</span>
                  </div>

                  {/* Progress Gauge track */}
                  <div style={{ width: "100%", height: "4px", background: "var(--gray-200)", borderRadius: "2px", overflow: "hidden", position: "relative" }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: isInside ? "var(--secondary)" : isOutOfRange ? "var(--accent)" : "var(--rose)",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Real-time Relational & Range Alert Box */}
        {relationalIssues.length > 0 && (
          <div
            style={{
              marginTop: "1.25rem",
              padding: "0.85rem 1.1rem",
              borderRadius: "8px",
              background: "#fffbeb",
              border: "1px solid #fef3c7",
              borderLeft: "4px solid #f59e0b",
              color: "#92400e",
              fontSize: "0.85rem",
            }}
          >
            <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.35rem" }}>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Inter-Feature Geometric Relational Warnings
            </div>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.83rem" }}>
              {relationalIssues.map((item, idx) => (
                <li key={idx} style={{ marginBottom: "0.2rem" }}>
                  {item.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Negative Value Hard Block Banner ─────────────────────── */}
        {negativeFields.length > 0 && (
          <div
            style={{
              marginTop: "1.25rem",
              padding: "1rem 1.15rem",
              borderRadius: "8px",
              background: "#fff1f2",
              border: "1px solid #fecdd3",
              borderLeft: "4px solid #f43f5e",
              color: "#9f1239",
              fontSize: "0.85rem",
            }}
          >
            <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.4rem" }}>
              <XCircle className="w-4 h-4 text-rose-600" />
              Prediction Blocked — Negative Values Detected
            </div>
            <p style={{ margin: "0 0 0.4rem 0", fontSize: "0.83rem" }}>
              Physical bean measurements cannot be negative. Prediction will not run until these are corrected.
            </p>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.83rem" }}>
              {negativeFields.map((f) => (
                <li key={f.key}>
                  <strong>{f.label}</strong>: {f.value} — must be a positive number
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Out-of-Bounds Advisory Warning Banner ─────────────────── */}
        {outOfBoundsFields.length > 0 && negativeFields.length === 0 && (
          <div
            style={{
              marginTop: "1.25rem",
              padding: "1rem 1.15rem",
              borderRadius: "8px",
              background: "#fffbeb",
              border: "1px solid #fde68a",
              borderLeft: "4px solid #f59e0b",
              color: "#78350f",
              fontSize: "0.85rem",
            }}
          >
            <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.4rem" }}>
              <AlertOctagon className="w-4 h-4 text-amber-600" />
              ⚠️ Out-of-Training-Bounds Warning — Result May Be Unreliable
            </div>
            <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.83rem" }}>
              The following {outOfBoundsFields.length === 1 ? "field" : "fields"} fall outside the value range seen during model training
              (UCI Dry Bean Dataset, 13,543 samples). The MLP will still predict, but accuracy is{" "}
              <strong>not guaranteed</strong> for out-of-distribution inputs.
            </p>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.83rem" }}>
              {outOfBoundsFields.map((f) => (
                <li key={f.key} style={{ marginBottom: "0.2rem" }}>
                  <strong>{f.label}</strong>: {f.value.toLocaleString()} {f.unit}{" "}
                  — trained range is [{f.min.toLocaleString()} – {f.max.toLocaleString()}] {f.unit}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Buttons */}
        <div className="form-actions" style={{ marginTop: "1.5rem" }}>
          <button type="submit" disabled={loading} className="submit-btn" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
            {loading ? (
              <>
                <span className="spinner" />
                <span>Computing 16 Features &amp; MLP Inference...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-white" />
                <span>Classify Bean Variety</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={resetToDefaults}
            className="secondary-btn"
            disabled={loading}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
          >
            <RotateCcw className="w-4 h-4 text-gray-500" />
            <span>Reset Inputs</span>
          </button>
        </div>
      </form>

      {/* Error Callout */}
      {error && (
        <div className="error-callout" style={{ marginTop: "1.5rem" }}>
          <XCircle className="w-5 h-5 text-rose-500" />
          <div>
            <strong>Prediction Failed:</strong> {error}
          </div>
        </div>
      )}

      {/* Out-of-Bounds reminder alongside result */}
      {result && outOfBoundsFields.length > 0 && (
        <div
          style={{
            marginTop: "1.25rem",
            padding: "0.85rem 1.1rem",
            borderRadius: "8px",
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderLeft: "4px solid #f59e0b",
            color: "#78350f",
            fontSize: "0.83rem",
            display: "flex",
            gap: "0.6rem",
            alignItems: "flex-start",
          }}
        >
          <AlertOctagon className="w-5 h-5 text-amber-500 flex-shrink-0" style={{ marginTop: "2px" }} />
          <div>
            <strong>⚠️ Result Advisory:</strong> {outOfBoundsFields.length === 1 ? "1 input value is" : `${outOfBoundsFields.length} input values are`} outside the
            training data bounds. This prediction may be inaccurate for out-of-distribution inputs.{" "}
            <span style={{ opacity: 0.8 }}>
              ({outOfBoundsFields.map((f) => f.label).join(", ")})
            </span>
          </div>
        </div>
      )}

      {/* Prediction Result Display */}
      {result && <PredictionResult result={result} />}
    </div>
  );
}
