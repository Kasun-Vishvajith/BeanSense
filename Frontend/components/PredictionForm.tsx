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

const BEAN_EMOJIS: Record<string, string> = {
  BARBUNYA: "🫘",
  BOMBAY: "⚪",
  CALI: "🥬",
  DERMASON: "🧆",
  HOROZ: "🐓",
  SEKER: "🍬",
  SIRA: "🌾",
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

  return (
    <div className="predict-container">
      {/* Photo Upload Box Card */}
      <div className="glass-card" style={{ marginBottom: "1.5rem", padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, color: "var(--text-main)" }}>
              📷 Upload Bean Image (OpenCV Auto Extraction)
            </h3>
            <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.85rem", color: "var(--text-muted)" }}>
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
              borderRadius: "12px",
              border: "2px dashed var(--accent-border)",
              background: "rgba(255,255,255,0.03)",
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
          >
            <span style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🖼️</span>
            <span style={{ fontWeight: 600, fontSize: "0.95rem" }}>Click or Drag Bean Photo Here</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>Supports JPG, PNG, WEBP</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              style={{ display: "none" }}
            />
          </label>

          {uploadedImagePreview && (
            <div style={{ width: "110px", height: "110px", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--accent-border)" }}>
              <img src={uploadedImagePreview} alt="Uploaded Bean Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
        </div>
      </div>

      {/* Sample Bean Selector Chips */}
      <div className="sample-selector-box">
        <div className="sample-selector-title">
          <label>🧪 Quick Test — Select Bean Variety Preset</label>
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
              <span>{BEAN_EMOJIS[cls] || "🫘"}</span>
              <span>{cls}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Metadata error callout */}
      {metaError && (
        <div className="error-callout">
          <span>⚠️</span>
          <div>{metaError}</div>
        </div>
      )}

      {/* Main Form for 6 Basic Raw Measurements */}
      <form onSubmit={handleSubmit} className="glass-card">
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.25rem", color: "var(--text-main)" }}>
          📐 Enter 6 Basic Raw Image Measurements
        </h3>

        <div className="form-grid">
          {RAW_KEYS.map((key) => {
            const info = RAW_FEATURE_LABELS[key];
            const meta = metadata?.[key];
            return (
              <div key={key} className="form-field">
                <div className="field-label-row">
                  <label htmlFor={`field-${key}`}>
                    {info.label} <span style={{ opacity: 0.6, fontSize: "0.82rem" }}>({info.unit})</span>
                  </label>
                  {meta && (
                    <span className="field-hint-badge">
                      Range: {meta.min.toFixed(0)} – {meta.max.toFixed(0)}
                    </span>
                  )}
                </div>
                <div className="input-wrapper">
                  <input
                    id={`field-${key}`}
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder={info.desc}
                    value={formValues[key] || ""}
                    onChange={(e) => handleChange(key, e.target.value)}
                    required
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? (
              <>
                <span className="spinner" />
                <span>Computing 16 Features &amp; MLP Inference...</span>
              </>
            ) : (
              <>
                <span>✨ Classify Bean Variety</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={resetToDefaults}
            className="secondary-btn"
            disabled={loading}
          >
            Reset Inputs
          </button>
        </div>
      </form>

      {/* Error Callout */}
      {error && (
        <div className="error-callout" style={{ marginTop: "1.5rem" }}>
          <span>❌</span>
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
