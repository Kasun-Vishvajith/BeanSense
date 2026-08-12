/**
 * API wrapper for the BeanSense backend.
 * All calls go through NEXT_PUBLIC_API_URL (defaults to http://localhost:8000).
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── Types ────────────────────────────────────────────────────────────────

export interface FeatureMetadata {
  min: number;
  max: number;
  mean: number;
  std: number;
}

export type FeatureMetadataMap = Record<string, FeatureMetadata>;

export interface PredictRequest {
  // 6 Basic Raw Measurements
  Area?: number;
  Perimeter?: number;
  MajorAxisLength?: number;
  MinorAxisLength?: number;
  ConvexArea?: number;
  BoundingBoxArea?: number;

  // Optional shape factor inputs
  Eccentricity?: number;
  Extent?: number;
  Solidity?: number;
  roundness?: number;
  ShapeFactor1?: number;
  ShapeFactor4?: number;
}

export interface PredictResponse {
  predicted_class: string;
  cluster: number;
  probabilities: Record<string, number>;
  all_features?: Record<string, number>;
  raw_measurements?: Record<string, number>;
  filename?: string;
  warnings: string[];
}

export interface HealthResponse {
  status: string;
  model: string;
  sklearn_version: string;
  loaded: boolean;
  classes: string[];
  features_required: string[];
}

// ── API functions ────────────────────────────────────────────────────────

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
  return res.json();
}

export async function fetchMetadata(): Promise<FeatureMetadataMap> {
  const res = await fetch(`${API_BASE}/api/metadata`);
  if (!res.ok) throw new Error(`Metadata fetch failed: ${res.status}`);
  return res.json();
}

export async function fetchPrediction(
  features: PredictRequest
): Promise<PredictResponse> {
  const res = await fetch(`${API_BASE}/api/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(features),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(
      body?.detail || body?.error || `Prediction failed: ${res.status}`
    );
  }
  return res.json();
}

export async function extractImage(file: File): Promise<PredictResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/extract-image`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(
      body?.detail || body?.error || `Image processing failed: ${res.status}`
    );
  }

  return res.json();
}

export async function downloadBatchCSV(
  files: File[],
  includeCluster: boolean = true
): Promise<Blob> {
  const formData = new FormData();
  files.forEach((f) => formData.append("files", f));

  const url = `${API_BASE}/api/predict-batch-images?include_cluster=${includeCluster}&as_csv=true`;
  const res = await fetch(url, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(
      body?.detail || body?.error || `Batch image processing failed: ${res.status}`
    );
  }

  return res.blob();
}

export async function downloadBatchCSVFromData(
  csvFile: File,
  columnMapping: Record<string, string>,
  includeCluster: boolean = true
): Promise<Blob> {
  const formData = new FormData();
  formData.append("file", csvFile);
  formData.append("column_mapping", JSON.stringify(columnMapping));
  formData.append("include_cluster", String(includeCluster));

  const url = `${API_BASE}/api/predict-batch-csv`;
  const res = await fetch(url, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(
      body?.detail || body?.error || `Batch CSV processing failed: ${res.status}`
    );
  }

  return res.blob();
}

// ── Feature display helpers ──────────────────────────────────────────────

export interface ValidationWarning {
  type: "negative" | "out_of_range";
  message: string;
}

export function validateFeatureValue(
  featureKey: string,
  rawVal: string | number,
  metadata?: FeatureMetadataMap | null
): ValidationWarning | null {
  const val = typeof rawVal === "number" ? rawVal : parseFloat(rawVal);
  if (isNaN(val)) return null;

  if (val < 0) {
    return {
      type: "negative",
      message: `Negative value (${val}) is outside trained model parameter values. Result may be wrong or misleading.`
    };
  }

  const meta = metadata?.[featureKey];
  if (meta) {
    if (val < meta.min || val > meta.max) {
      return {
        type: "out_of_range",
        message: `Value (${val}) is outside trained range [${meta.min.toFixed(0)} to ${meta.max.toFixed(0)}]. Result may be wrong or misleading.`
      };
    }
  }

  return null;
}

export const RAW_FEATURE_LABELS: Record<string, { label: string; unit: string; desc: string }> = {
  Area: { label: "Area", unit: "px²", desc: "Total pixel count of the bean area" },
  Perimeter: { label: "Perimeter", unit: "px", desc: "Length of the bean boundary contour" },
  MajorAxisLength: { label: "Major Axis Length", unit: "px", desc: "Length of the longest line through the bean" },
  MinorAxisLength: { label: "Minor Axis Length", unit: "px", desc: "Length of the shortest perpendicular line" },
  ConvexArea: { label: "Convex Area", unit: "px²", desc: "Pixel count of enclosing convex polygon" },
  BoundingBoxArea: { label: "Bounding Box Area", unit: "px²", desc: "Pixel count of smallest bounding rectangle" },
};

export const FEATURE_LABELS: Record<string, string> = {
  Area: "Area",
  Perimeter: "Perimeter",
  MajorAxisLength: "Major Axis Length",
  MinorAxisLength: "Minor Axis Length",
  ConvexArea: "Convex Area",
  BoundingBoxArea: "Bounding Box Area",
  Eccentricity: "Eccentricity",
  Extent: "Extent",
  Solidity: "Solidity",
  roundness: "Roundness",
  ShapeFactor1: "Shape Factor 1",
  ShapeFactor2: "Shape Factor 2",
  ShapeFactor3: "Shape Factor 3",
  ShapeFactor4: "Shape Factor 4",
};

/** Short description per bean class (for result display). */
export const BEAN_DESCRIPTIONS: Record<string, string> = {
  BARBUNYA: "A large, kidney-shaped bean with a speckled red-brown appearance.",
  BOMBAY: "The largest variety: round, plump, and cream-colored.",
  CALI: "A large, elongated white bean with a smooth surface.",
  DERMASON: "A small, round white bean commonly used in Turkish cuisine.",
  HOROZ: "A medium-sized, elongated bean with a curved shape.",
  SEKER: "A small, round, light-colored bean with a sweet flavor profile.",
  SIRA: "A medium, slightly elongated bean with moderate roundness.",
};

/**
 * Sample beans: representative 6 basic raw measurements for each variety.
 */
export const SAMPLE_BEANS: Record<string, PredictRequest> = {
  SEKER: {
    Area: 39188,
    Perimeter: 713.67,
    MajorAxisLength: 247.43,
    MinorAxisLength: 201.78,
    ConvexArea: 39536,
    BoundingBoxArea: 51296,
  },
  BARBUNYA: {
    Area: 69509,
    Perimeter: 1061.86,
    MajorAxisLength: 374.35,
    MinorAxisLength: 237.98,
    ConvexArea: 71008,
    BoundingBoxArea: 98040,
  },
  BOMBAY: {
    Area: 171230,
    Perimeter: 1557.61,
    MajorAxisLength: 573.97,
    MinorAxisLength: 381.81,
    ConvexArea: 172843,
    BoundingBoxArea: 218229,
  },
  CALI: {
    Area: 74623,
    Perimeter: 1049.89,
    MajorAxisLength: 404.92,
    MinorAxisLength: 236.88,
    ConvexArea: 75557,
    BoundingBoxArea: 96720,
  },
  DERMASON: {
    Area: 31874,
    Perimeter: 665.46,
    MajorAxisLength: 250.31,
    MinorAxisLength: 162.36,
    ConvexArea: 32199,
    BoundingBoxArea: 45526,
  },
  HOROZ: {
    Area: 53709,
    Perimeter: 915.90,
    MajorAxisLength: 360.89,
    MinorAxisLength: 195.82,
    ConvexArea: 55433,
    BoundingBoxArea: 73745,
  },
  SIRA: {
    Area: 44659,
    Perimeter: 788.80,
    MajorAxisLength: 296.55,
    MinorAxisLength: 192.24,
    ConvexArea: 45142,
    BoundingBoxArea: 55104,
  },
};
