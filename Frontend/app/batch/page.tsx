"use client";

import { useState } from "react";
import { downloadBatchCSV, downloadBatchCSVFromData, RAW_FEATURE_LABELS } from "@/lib/api";
import {
  Package,
  Image as ImageIcon,
  BarChart3,
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  Edit3,
  Link2,
} from "lucide-react";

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

  // ---------------------------------------------------------------------------
  // Image Batch Handlers
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // CSV Batch Handlers
  // ---------------------------------------------------------------------------
  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedCsvFile(file);
    setError("");
    setSuccessMsg("");

    // Read CSV Header line
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r\n|\n/);
      if (lines.length > 0) {
        // Parse CSV headers (handling quotes cleanly)
        const firstLine = lines[0];
        const headers = firstLine.split(",").map((h) => h.trim().replace(/^["']|["']$/g, ""));
        setCsvHeaders(headers);

        // Auto-match headers to required raw features (case-insensitive fuzzy match)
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

        // If any required feature could not be auto-mapped, automatically open the Mapping Modal!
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
    <div className="page batch-page">
      <div className="page-header">
        <h1 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
          <Package className="w-8 h-8 text-blue-500" />
          Bulk Batch Processing & CSV Export
        </h1>
        <p>
          Process bulk bean photos or existing CSV dataset files to auto-calculate features, 
          16-KMeans cluster IDs, and predicted variety labels.
        </p>
      </div>

      {/* Mode Tabs */}
      <div style={{ maxWidth: "800px", margin: "0 auto 1.5rem auto", display: "flex", gap: "0.75rem" }}>
        <button
          type="button"
          onClick={() => { setActiveTab("image"); setError(""); setSuccessMsg(""); }}
          style={{
            flex: 1,
            padding: "0.85rem",
            fontWeight: 700,
            borderRadius: "8px",
            background: activeTab === "image" ? "var(--primary)" : "var(--bg-muted)",
            color: activeTab === "image" ? "#fff" : "var(--gray-500)",
            border: activeTab === "image" ? "2px solid var(--primary)" : "2px solid var(--gray-200)",
            cursor: "pointer",
            transition: "all 0.2s ease",
            fontFamily: "var(--font-family)",
            fontSize: "0.95rem",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.4rem"
          }}
        >
          <ImageIcon className="w-5 h-5" />
          <span>Bulk Image Processing</span>
        </button>

        <button
          type="button"
          onClick={() => { setActiveTab("csv"); setError(""); setSuccessMsg(""); }}
          style={{
            flex: 1,
            padding: "0.85rem",
            fontWeight: 700,
            borderRadius: "8px",
            background: activeTab === "csv" ? "var(--primary)" : "var(--bg-muted)",
            color: activeTab === "csv" ? "#fff" : "var(--gray-500)",
            border: activeTab === "csv" ? "2px solid var(--primary)" : "2px solid var(--gray-200)",
            cursor: "pointer",
            transition: "all 0.2s ease",
            fontFamily: "var(--font-family)",
            fontSize: "0.95rem",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.4rem"
          }}
        >
          <BarChart3 className="w-5 h-5" />
          <span>Upload Existing CSV Dataset</span>
        </button>
      </div>

      <div className="glass-card" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        {/* Shared Toggle Option */}
        <div 
          style={{ 
            background: "var(--bg-muted)", 
            padding: "1rem 1.25rem", 
            borderRadius: "8px", 
            marginBottom: "1.5rem"
          }}
        >
          <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={includeCluster}
              onChange={(e) => setIncludeCluster(e.target.checked)}
              style={{ width: "18px", height: "18px", accentColor: "var(--primary)", cursor: "pointer" }}
            />
            <span>Include 16-Feature K-Means Cluster Column (`Cluster`) in CSV Output</span>
          </label>
          <p style={{ margin: "0.4rem 0 0 2.2rem", fontSize: "0.83rem", color: "var(--gray-500)" }}>
            Appends the 16-feature K-Means cluster ID (Cluster 0, 1, or 2) alongside the `PredictedClass` column.
          </p>
        </div>

        {/* ── TAB 1: BULK IMAGE UPLOAD ────────────────────────────────────── */}
        {activeTab === "image" && (
          <div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Package className="w-5 h-5 text-blue-500" />
              Upload Multiple Bean Images
            </h3>
            <p style={{ color: "var(--gray-500)", fontSize: "0.88rem", marginBottom: "1.25rem" }}>
              Upload dry bean photos (JPG, PNG, WEBP). OpenCV will extract pixel contours, calculate all 16 morphological features, assign 16-KMeans cluster IDs, and export a CSV.
            </p>

            <div style={{ marginBottom: "1.5rem" }}>
              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "2.5rem 1.5rem",
                  borderRadius: "8px",
                  border: "2px dashed var(--gray-300)",
                  background: "var(--bg-muted)",
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                <Package className="w-10 h-10 text-blue-500" style={{ marginBottom: "0.5rem" }} />
                <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "var(--fg)" }}>
                  {selectedImageFiles.length > 0 ? `${selectedImageFiles.length} Image Files Selected` : "Click or Drag Bulk Bean Photos"}
                </span>
                <span style={{ fontSize: "0.82rem", color: "var(--gray-500)", marginTop: "0.25rem" }}>
                  Supports multiple image selection
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageFileChange}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            {selectedImageFiles.length > 0 && (
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>Selected Files ({selectedImageFiles.length}):</span>
                  <button type="button" onClick={() => setSelectedImageFiles([])} style={{ background: "none", border: "none", color: "var(--rose)", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600 }}>Clear</button>
                </div>
                <div style={{ maxHeight: "120px", overflowY: "auto", background: "var(--bg-muted)", borderRadius: "8px", padding: "0.6rem 1rem", fontSize: "0.82rem", color: "var(--gray-500)" }}>
                  <ul style={{ paddingLeft: "1.25rem", margin: 0 }}>
                    {selectedImageFiles.map((f, i) => (
                      <li key={i}>{f.name} ({(f.size / 1024).toFixed(1)} KB)</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadImageBatchCSV}
              disabled={loading || selectedImageFiles.length === 0}
              className="submit-btn"
              style={{ width: "100%", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  <span>Processing Images & Generating CSV...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5 text-white" />
                  <span>Extract Features & Download CSV Report</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* ── TAB 2: BULK CSV DATA UPLOAD ─────────────────────────────────── */}
        {activeTab === "csv" && (
          <div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <FileText className="w-5 h-5 text-blue-500" />
              Upload Dataset CSV File
            </h3>
            <p style={{ color: "var(--gray-500)", fontSize: "0.88rem", marginBottom: "1.25rem" }}>
              Upload an existing CSV file of bean measurements. The model will add a `PredictedClass` column (and `Cluster` column if enabled) for every row!
            </p>

            <div style={{ marginBottom: "1.5rem" }}>
              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "2.5rem 1.5rem",
                  borderRadius: "8px",
                  border: "2px dashed var(--gray-300)",
                  background: "var(--bg-muted)",
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                <FileText className="w-10 h-10 text-blue-500" style={{ marginBottom: "0.5rem" }} />
                <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "var(--fg)" }}>
                  {selectedCsvFile ? selectedCsvFile.name : "Click or Drag CSV File Here"}
                </span>
                <span style={{ fontSize: "0.82rem", color: "var(--gray-500)", marginTop: "0.25rem" }}>
                  Supports .csv files
                </span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleCsvFileChange}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            {/* CSV Mapping Summary Callout */}
            {selectedCsvFile && (
              <div 
                style={{ 
                  background: "var(--bg-muted)", 
                  borderRadius: "8px", 
                  padding: "1rem 1.25rem", 
                  marginBottom: "1.5rem"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <strong style={{ fontSize: "0.92rem" }}>CSV Column Mapping Status:</strong>
                  <button
                    type="button"
                    onClick={() => setShowMappingModal(true)}
                    style={{
                      background: "var(--primary-light)",
                      color: "var(--primary)",
                      border: "none",
                      padding: "0.35rem 0.75rem",
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem"
                    }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Column Mapping</span>
                  </button>
                </div>

                <div style={{ fontSize: "0.82rem", color: "var(--gray-500)", display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.5rem" }}>
                  {REQUIRED_RAW_KEYS.map((k) => {
                    const mappedCol = columnMapping[k];
                    return (
                      <span
                        key={k}
                        style={{
                          background: mappedCol ? "var(--secondary-light)" : "var(--rose-light)",
                          color: mappedCol ? "var(--secondary)" : "var(--rose)",
                          padding: "0.25rem 0.5rem",
                          borderRadius: "4px",
                          fontWeight: 600
                        }}
                      >
                        {k} → <strong>{mappedCol || "Unmapped"}</strong>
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
              className="submit-btn"
              style={{ width: "100%", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  <span>Classifying Dataset & Generating CSV...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5 text-white" />
                  <span>Classify CSV & Download Output</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Error / Success Callouts */}
        {error && (
          <div className="error-callout" style={{ marginTop: "1.5rem" }}>
            <XCircle className="w-5 h-5 text-rose-500" />
            <div>{error}</div>
          </div>
        )}

        {successMsg && (
          <div 
            style={{ 
              background: "var(--secondary-light)", 
              color: "var(--secondary)", 
              padding: "0.9rem 1.25rem", 
              borderRadius: "8px", 
              marginTop: "1.5rem",
              fontSize: "0.9rem",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "0.4rem"
            }}
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* ── INTERACTIVE COLUMN MAPPING MODAL DIALOG ────────────────────────── */}
      {showMappingModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "1rem"
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "560px",
              padding: "2rem",
              background: "var(--bg-white)",
              border: "2px solid var(--gray-200)",
              borderRadius: "8px"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <Link2 className="w-5 h-5 text-blue-500" />
                Map CSV Columns to Model Inputs
              </h3>
              <button
                type="button"
                onClick={() => setShowMappingModal(false)}
                style={{ background: "none", border: "none", color: "var(--gray-400)", fontSize: "1.2rem", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: "0.85rem", color: "var(--gray-500)", marginBottom: "1.25rem" }}>
              Your CSV headers did not automatically match all required input feature names. 
              Please select which column in your CSV corresponds to each required feature:
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem", marginBottom: "1.5rem" }}>
              {REQUIRED_RAW_KEYS.map((key) => {
                const info = RAW_FEATURE_LABELS[key];
                return (
                  <div key={key} style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                      {info.label} ({info.unit}):
                    </label>
                    <select
                      value={columnMapping[key] || ""}
                      onChange={(e) => setColumnMapping((prev) => ({ ...prev, [key]: e.target.value }))}
                      style={{
                        padding: "0.6rem 0.8rem",
                        borderRadius: "8px",
                        background: "var(--bg-muted)",
                        color: "var(--fg)",
                        border: "2px solid var(--gray-200)",
                        outline: "none",
                        fontFamily: "var(--font-family)",
                        fontSize: "0.9rem"
                      }}
                    >
                      <option value="">
                        -- Select Column from CSV --
                      </option>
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

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
              <button
                type="button"
                className="submit-btn"
                onClick={() => setShowMappingModal(false)}
                style={{ padding: "0.65rem 1.5rem", fontSize: "0.9rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Confirm Mapping & Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

