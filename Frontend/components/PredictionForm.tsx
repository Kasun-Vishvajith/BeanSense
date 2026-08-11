"use client";

import { useState, useEffect } from "react";
import {
  Camera,
  Upload,
  Sparkles,
  Sliders,
  AlertTriangle,
  AlertCircle,
  RotateCcw,
  FlaskConical,
  CheckCircle2,
} from "lucide-react";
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

const RAW_KEYS = Object.keys(RAW_FEATURE_LABELS);

export default function PredictionForm() {
  const [metadata, setMetadata] = useState<FeatureMetadataMap | null>(null);
  const [metaError, setMetaError] = useState<string>("");
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [selectedSample, setSelectedSample] = useState<string | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);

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
    <div className="space-y-8">
      {/* OpenCV Image Extraction Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <span className="section-badge mb-2">Auto Feature Extraction</span>
            <h3 className="font-display text-xl font-normal text-slate-900 mt-1 flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#0052FF]" />
              <span>Upload Bean Photo (OpenCV Contour Analysis)</span>
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Upload a bean image to measure pixel contours, extract shape features, and classify variety.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <label className="flex-1 w-full flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-[#0052FF]/50 cursor-pointer transition-all">
            <Upload className="w-8 h-8 text-[#0052FF] mb-2" />
            <span className="font-semibold text-sm text-slate-800">
              Click or Drag Bean Photo Here
            </span>
            <span className="text-xs text-slate-400 mt-1 font-mono">
              JPG, PNG, WEBP supported
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              className="hidden"
            />
          </label>

          {uploadedImagePreview && (
            <div className="w-28 h-28 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0 relative">
              <img
                src={uploadedImagePreview}
                alt="Uploaded Bean Preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      {/* Preset Bean Variety Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <span className="section-badge mb-1">Quick Testing</span>
            <h4 className="font-sans text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#0052FF]" />
              <span>Select Preset Variety Sample</span>
            </h4>
          </div>
          {selectedSample && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0052FF]/10 text-[#0052FF] font-mono text-xs font-medium">
              Loaded: <strong>{selectedSample}</strong>
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          {Object.keys(SAMPLE_BEANS).map((cls) => {
            const isSelected = selectedSample === cls;
            return (
              <button
                key={cls}
                type="button"
                onClick={() => loadSample(cls)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isSelected
                    ? "bg-[#0052FF] text-white shadow-sm shadow-blue-500/30 scale-105"
                    : "bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 ${isSelected ? "text-white" : "text-slate-400"}`} />
                <span>{cls}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metadata Warning Callout */}
      {metaError && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>{metaError}</div>
        </div>
      )}

      {/* Main Measurements Input Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <span className="section-badge mb-2">Morphological Inputs</span>
          <h3 className="font-display text-2xl font-normal text-slate-900 mt-1 flex items-center gap-2.5">
            <Sliders className="w-6 h-6 text-[#0052FF]" />
            <span>Enter 6 Basic Raw Image Measurements</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {RAW_KEYS.map((key) => {
            const info = RAW_FEATURE_LABELS[key];
            const meta = metadata?.[key];
            return (
              <div key={key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`field-${key}`} className="font-medium text-slate-700">
                    {info.label} <span className="text-slate-400">({info.unit})</span>
                  </label>
                  {meta && (
                    <span className="font-mono text-[11px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      Range: {meta.min.toFixed(0)} – {meta.max.toFixed(0)}
                    </span>
                  )}
                </div>
                <input
                  id={`field-${key}`}
                  type="number"
                  step="any"
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-mono text-sm focus:bg-white focus:ring-2 focus:ring-[#0052FF] focus:border-transparent outline-none transition-all"
                  placeholder={info.desc}
                  value={formValues[key] || ""}
                  onChange={(e) => handleChange(key, e.target.value)}
                  required
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 border-t border-slate-100 pt-6">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto h-12 px-8 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white font-medium text-sm shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                <span>Computing 16 Features &amp; MLP Pass...</span>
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
            disabled={loading}
            className="w-full sm:w-auto h-12 px-6 rounded-xl border border-slate-200 bg-white text-slate-600 font-medium text-sm hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Reset Inputs</span>
          </button>
        </div>
      </form>

      {/* Error Callout */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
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
