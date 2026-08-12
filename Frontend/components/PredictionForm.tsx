"use client";

import { useState, useEffect } from "react";
import {
  fetchMetadata,
  fetchPrediction,
  extractImage,
  validateFeatureValue,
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

const RAW_KEYS = Object.keys(RAW_FEATURE_LABELS);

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
          `Could not load feature metadata from backend: ${err.message}. ` +
            `Make sure the backend Python server is running.`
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

    // Build request
    const request: Record<string, number> = {};
    for (const key of RAW_KEYS) {
      const val = parseFloat(formValues[key]);
      if (isNaN(val)) {
        setError(`Invalid numeric value for ${RAW_FEATURE_LABELS[key].label}: "${formValues[key]}"`);
        setLoading(false);
        return;
      }
      request[key] = val;
    }

    try {
      const prediction = await fetchPrediction(
        request as unknown as PredictRequest
      );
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

  // Collect any field warnings currently in form
  const fieldWarnings = RAW_KEYS.map((key) => {
    const valStr = formValues[key];
    const warn = valStr ? validateFeatureValue(key, valStr, metadata) : null;
    return { key, label: RAW_FEATURE_LABELS[key]?.label || key, warn };
  }).filter((item) => item.warn !== null);

  return (
    <div className="predict-container">
      {/* Photo Upload Box Card */}
      <div className="glass-card" style={{ marginBottom: "0.5rem", padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, color: "var(--fg)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Camera className="w-5 h-5 text-blue-500" />
              Upload Bean Image (OpenCV Auto Extraction)
            </h3>
            <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.85rem", color: "var(--gray-500)" }}>
              Upload a bean photo to automatically measure pixel contours, calculate 16 shape features, and classify!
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
              transition: "all 0.2s ease"
            }}
          >
            <UploadCloud className="w-8 h-8 text-blue-500" style={{ marginBottom: "0.5rem" }} />
            <span style={{ fontWeight: 600, fontSize: "0.95rem", color: "var(--fg)" }}>Click or Drag Bean Photo Here</span>
            <span style={{ fontSize: "0.8rem", color: "var(--gray-500)", marginTop: "0.25rem" }}>Supports JPG, PNG, WEBP</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              style={{ display: "none" }}
            />
          </label>

          {uploadedImagePreview && (
            <div style={{ width: "110px", height: "110px", borderRadius: "8px", overflow: "hidden", border: "2px solid var(--gray-200)" }}>
              <img src={uploadedImagePreview} alt="Uploaded Bean Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
        </div>
      </div>

      {/* Sample Bean Selector Chips */}
      <div className="sample-selector-box">
        <div className="sample-selector-title">
          <label style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <FlaskConical className="w-4 h-4 text-emerald-500" />
            Quick Test · Select Bean Variety Preset
          </label>
          {selectedSample && (
            <span className="field-hint-badge">
              Loaded: <strong>{selectedSample}</strong>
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

      {/* Metadata error callout */}
      {metaError && (
        <div className="error-callout">
          <AlertTriangle className="w-5 h-5 text-rose-500" />
          <div>{metaError}</div>
        </div>
      )}

      {/* Main Form for 6 Basic Raw Measurements */}
      <form onSubmit={handleSubmit} className="glass-card">
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.25rem", color: "var(--fg)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <Ruler className="w-5 h-5 text-blue-500" />
          Enter 6 Basic Raw Image Measurements
        </h3>

        <div className="form-grid">
          {RAW_KEYS.map((key) => {
            const info = RAW_FEATURE_LABELS[key];
            const meta = metadata?.[key];
            const valStr = formValues[key] || "";
            const warn = valStr ? validateFeatureValue(key, valStr, metadata) : null;
            const isNegative = warn?.type === "negative";
            const isOutOfRange = warn?.type === "out_of_range";

            return (
              <div key={key} className="form-field">
                <div className="field-label-row">
                  <label htmlFor={`field-${key}`}>
                    {info.label} <span style={{ opacity: 0.5, fontSize: "0.82rem" }}>({info.unit})</span>
                  </label>
                  {meta && (
                    <span className="field-hint-badge">
                      Range: {meta.min.toFixed(0)} to {meta.max.toFixed(0)}
                    </span>
                  )}
                </div>
                <div className="input-wrapper">
                  <input
                    id={`field-${key}`}
                    type="number"
                    step="any"
                    className="input-field"
                    style={{
                      borderColor: isNegative
                        ? "var(--danger, #ef4444)"
                        : isOutOfRange
                        ? "#f59e0b"
                        : undefined,
                      backgroundColor: isNegative
                        ? "rgba(239, 68, 68, 0.05)"
                        : isOutOfRange
                        ? "rgba(245, 158, 11, 0.05)"
                        : undefined,
                    }}
                    placeholder={info.desc}
                    value={formValues[key] || ""}
                    onChange={(e) => handleChange(key, e.target.value)}
                    required
                  />
                </div>
                {warn && (
                  <div
                    style={{
                      fontSize: "0.78rem",
                      marginTop: "0.25rem",
                      fontWeight: 500,
                      color: isNegative ? "#dc2626" : "#d97706",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem",
                    }}
                  >
                    {isNegative ? (
                      <AlertOctagon className="w-3.5 h-3.5 text-rose-600 inline" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 inline" />
                    )}
                    <span>{warn.message}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Aggregate Warning Banner before submission */}
        {fieldWarnings.length > 0 && (
          <div
            style={{
              margin: "1.25rem 0 0.5rem 0",
              padding: "0.85rem 1.1rem",
              borderRadius: "8px",
              background: "#fffbeb",
              border: "1px solid #fef3c7",
              borderLeft: "4px solid #f59e0b",
              color: "#92400e",
              fontSize: "0.85rem",
              lineHeight: "1.4",
              display: "flex",
              alignItems: "flex-start",
              gap: "0.5rem"
            }}
          >
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" style={{ marginTop: "2px" }} />
            <div>
              <strong>Out-of-Range Parameter Alert:</strong>
              <p style={{ margin: "0.25rem 0 0 0" }}>
                One or more parameter values are negative or outside the trained model bounds. The model will still compute a prediction, but <strong>results may be wrong or misleading</strong>.
              </p>
            </div>
          </div>
        )}

        <div className="form-actions">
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

      {/* Result Display */}
      {result && <PredictionResult result={result} />}
    </div>
  );
}

