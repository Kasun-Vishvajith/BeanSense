"use client";

import { useState } from "react";
import {
  Image as ImageIcon,
  FileSpreadsheet,
  Folder,
  Box,
  FileText,
  Edit3,
  Link2,
  Download,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import { downloadBatchCSV, downloadBatchCSVFromData, RAW_FEATURE_LABELS } from "@/lib/api";

const REQUIRED_RAW_KEYS = Object.keys(RAW_FEATURE_LABELS);

export default function BatchProcessingPage() {
  const [activeTab, setActiveTab] = useState<"image" | "csv">("image");
  
  // Image batch state
  const [selectedImageFiles, setSelectedImageFiles] = useState<File[]>([]);

  // CSV batch state
  const [selectedCsvFile, setSelectedCsvFile] = useState<File | null>(null);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [showMappingModal, setShowMappingModal] = useState<boolean>(false);

  // Common options
  const [includeCluster, setIncludeCluster] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedImageFiles(Array.from(e.target.files));
      setError("");
      setSuccessMsg("");
    }
  };

  const handleDownloadImageBatchCSV = async () => {
    if (selectedImageFiles.length === 0) {
      setError("Please select or drop at least one bean image file.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const blob = await downloadBatchCSV(selectedImageFiles, includeCluster);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `beansense_batch_${selectedImageFiles.length}_beans.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccessMsg(`Successfully processed ${selectedImageFiles.length} images and downloaded CSV!`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Batch image processing failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedCsvFile(file);
    setError("");
    setSuccessMsg("");

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r\n|\n/);
      if (lines.length > 0) {
        const firstLine = lines[0];
        const headers = firstLine.split(",").map((h) => h.trim().replace(/^["']|["']$/g, ""));
        setCsvHeaders(headers);

        const initialMapping: Record<string, string> = {};
        let unmappedCount = 0;

        for (const reqKey of REQUIRED_RAW_KEYS) {
          const reqLower = reqKey.toLowerCase().replace(/[^a-z0-9]/g, "");
          const match = headers.find((h) => {
            const hLower = h.toLowerCase().replace(/[^a-z0-9]/g, "");
            return hLower === reqLower || hLower.includes(reqLower) || reqLower.includes(hLower);
          });

          if (match) {
            initialMapping[reqKey] = match;
          } else {
            initialMapping[reqKey] = "";
            unmappedCount++;
          }
        }

        setColumnMapping(initialMapping);

        if (unmappedCount > 0) {
          setShowMappingModal(true);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadCsvBatch = async () => {
    if (!selectedCsvFile) {
      setError("Please select a CSV file to process.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const blob = await downloadBatchCSVFromData(selectedCsvFile, columnMapping, includeCluster);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `classified_${selectedCsvFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccessMsg(`Successfully classified CSV and downloaded enriched file!`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Batch CSV processing failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <div className="section-badge">Bulk Dataset Processing</div>
        <h1 className="font-display text-4xl sm:text-5xl font-normal text-slate-900 tracking-tight">
          Bulk Batch &amp; CSV Export
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
          Process bulk bean photos or existing CSV dataset files to auto-calculate features, assign 16-KMeans cluster signals, and export enriched classification reports.
        </p>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex gap-3 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={() => { setActiveTab("image"); setError(""); setSuccessMsg(""); }}
          className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === "image"
              ? "bg-[#0052FF] text-white shadow-sm shadow-blue-500/30"
              : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Bulk Image Processing</span>
        </button>

        <button
          type="button"
          onClick={() => { setActiveTab("csv"); setError(""); setSuccessMsg(""); }}
          className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === "csv"
              ? "bg-[#0052FF] text-white shadow-sm shadow-blue-500/30"
              : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Upload CSV Dataset</span>
        </button>
      </div>

      {/* Main Processing Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-3xl mx-auto space-y-6">
        {/* Shared Toggle Option */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <label className="flex items-center gap-3 cursor-pointer font-medium text-sm text-slate-800">
            <input
              type="checkbox"
              checked={includeCluster}
              onChange={(e) => setIncludeCluster(e.target.checked)}
              className="w-4 h-4 accent-[#0052FF] cursor-pointer"
            />
            <span>Include 16-Feature K-Means Cluster Column (`Cluster`) in CSV Output</span>
          </label>
          <p className="text-xs text-slate-500 mt-1 pl-7">
            Appends the 16-feature K-Means cluster ID (Cluster 0, 1, or 2) alongside the `PredictedClass` column.
          </p>
        </div>

        {/* TAB 1: BULK IMAGE UPLOAD */}
        {activeTab === "image" && (
          <div className="space-y-6">
            <div>
              <span className="section-badge mb-2">OpenCV Batch Extraction</span>
              <h3 className="font-display text-xl font-normal text-slate-900 mt-1 flex items-center gap-2">
                <Folder className="w-5 h-5 text-[#0052FF]" />
                <span>Upload Multiple Bean Images</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload dry bean photos (JPG, PNG, WEBP). OpenCV will extract pixel contours, calculate 16 shape features, assign cluster IDs, and export a CSV report.
              </p>
            </div>

            <label className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-[#0052FF]/50 cursor-pointer transition-all">
              <Box className="w-8 h-8 text-[#0052FF] mb-2" />
              <span className="font-semibold text-sm text-slate-800">
                {selectedImageFiles.length > 0
                  ? `${selectedImageFiles.length} Image Files Selected`
                  : "Click or Drag Bulk Bean Photos"}
              </span>
              <span className="text-xs text-slate-400 mt-1 font-mono">
                Supports multiple image selection
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
              />
            </label>

            {selectedImageFiles.length > 0 && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>Selected Files ({selectedImageFiles.length}):</span>
                  <button
                    type="button"
                    onClick={() => setSelectedImageFiles([])}
                    className="text-rose-600 hover:underline"
                  >
                    Clear All
                  </button>
                </div>
                <div className="max-h-28 overflow-y-auto font-mono text-xs text-slate-600 space-y-1">
                  {selectedImageFiles.map((f, i) => (
                    <div key={i} className="truncate">
                      • {f.name} ({(f.size / 1024).toFixed(1)} KB)
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadImageBatchCSV}
              disabled={loading || selectedImageFiles.length === 0}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white font-medium text-sm shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Processing Images &amp; Generating CSV...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Extract Features &amp; Download CSV Report</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* TAB 2: BULK CSV DATA UPLOAD */}
        {activeTab === "csv" && (
          <div className="space-y-6">
            <div>
              <span className="section-badge mb-2">Dataset Enrichment</span>
              <h3 className="font-display text-xl font-normal text-slate-900 mt-1 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#0052FF]" />
                <span>Upload Dataset CSV File</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload an existing CSV file of bean measurements. The model will add a `PredictedClass` column (and `Cluster` column if enabled) for every row.
              </p>
            </div>

            <label className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-[#0052FF]/50 cursor-pointer transition-all">
              <FileText className="w-8 h-8 text-[#0052FF] mb-2" />
              <span className="font-semibold text-sm text-slate-800">
                {selectedCsvFile ? selectedCsvFile.name : "Click or Drag CSV File Here"}
              </span>
              <span className="text-xs text-slate-400 mt-1 font-mono">
                Supports .csv files
              </span>
              <input
                type="file"
                accept=".csv"
                onChange={handleCsvFileChange}
                className="hidden"
              />
            </label>

            {selectedCsvFile && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    CSV Column Mapping Status:
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowMappingModal(true)}
                    className="text-xs font-mono font-medium text-[#0052FF] bg-blue-50 px-2.5 py-1 rounded-md hover:bg-blue-100 transition-colors flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3 text-[#0052FF]" />
                    <span>Edit Mapping</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {REQUIRED_RAW_KEYS.map((k) => {
                    const mappedCol = columnMapping[k];
                    return (
                      <span
                        key={k}
                        className={`px-2 py-0.5 rounded border ${
                          mappedCol
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {k} &rarr; <strong>{mappedCol || "Unmapped"}</strong>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadCsvBatch}
              disabled={loading || !selectedCsvFile}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white font-medium text-sm shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Classifying Dataset &amp; Generating CSV...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Classify CSV &amp; Download Output</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Error Callout */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>{error}</div>
          </div>
        )}

        {/* Success Callout */}
        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>{successMsg}</div>
          </div>
        )}
      </div>

      {/* Interactive Column Mapping Modal */}
      {showMappingModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display text-xl font-normal text-slate-900 flex items-center gap-2">
                <Link2 className="w-5 h-5 text-[#0052FF]" />
                <span>Map CSV Columns to Model Inputs</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowMappingModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Select which column in your CSV corresponds to each required morphological feature input:
            </p>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {REQUIRED_RAW_KEYS.map((key) => {
                const info = RAW_FEATURE_LABELS[key];
                return (
                  <div key={key} className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">
                      {info.label} ({info.unit}):
                    </label>
                    <select
                      value={columnMapping[key] || ""}
                      onChange={(e) =>
                        setColumnMapping((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#0052FF] outline-none"
                    >
                      <option value="">-- Select CSV Column --</option>
                      {csvHeaders.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowMappingModal(false)}
                className="h-10 px-6 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white font-medium text-xs shadow-sm hover:shadow-accent transition-all"
              >
                Confirm Mapping &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
