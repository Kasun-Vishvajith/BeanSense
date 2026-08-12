"use client";

import { useState } from "react";

export interface MorphFeature {
  id: string;
  name: string;
  category: "primary" | "derived";
  deployed: boolean;
  vifReason?: string;
  latexFormula: string;
  plainFormula: string;
  description: string;
  cvExplanation: string;
  imagePath: string;
}

export const MORPH_FEATURES: MorphFeature[] = [
  {
    id: "Area",
    name: "Area",
    category: "primary",
    deployed: false,
    vifReason: "VIF > 10 (Multicollinear with ConvexArea and BoundingBox)",
    latexFormula: "A = \\iint_{\\Omega} dA = \\sum_{(x,y) \\in \\text{Bean}} 1",
    plainFormula: "A = Total Pixel Count",
    description: "Total number of pixels contained inside the outer boundary silhouette of the bean.",
    cvExplanation: "Extracted directly via OpenCV cv2.contourArea(). Reflects overall physical size in pixels, but varies with camera distance and magnification.",
    imagePath: "/features/feature_Area.svg",
  },
  {
    id: "Perimeter",
    name: "Perimeter",
    category: "primary",
    deployed: false,
    vifReason: "VIF > 10 (Multicollinear with Area and Axis lengths)",
    latexFormula: "P = \\oint_{\\partial \\Omega} ds",
    plainFormula: "P = Contour Boundary Length",
    description: "The total arc length of the continuous boundary contour outlining the bean.",
    cvExplanation: "Computed via OpenCV cv2.arcLength(contour, True). Measures boundary perimeter length in pixels; sensitive to boundary noise and roughness.",
    imagePath: "/features/feature_Perimeter.svg",
  },
  {
    id: "MajorAxisLength",
    name: "MajorAxisLength",
    category: "primary",
    deployed: false,
    vifReason: "VIF > 10 (Highly collinear with Area, MinorAxis, and EquivDiameter)",
    latexFormula: "L_{\\text{major}} = 2 \\sqrt{\\lambda_1} \\quad (\\lambda_1 = \\text{Max Moment Eigenvalue})",
    plainFormula: "Major Axis Length (a)",
    description: "Length of the main longitudinal axis (longest line segment connecting two boundary points passing through the centroid).",
    cvExplanation: "Fitted using best-fit ellipse (cv2.fitEllipse()). Represents the primary length dimension of the bean kernel.",
    imagePath: "/features/feature_MajorAxisLength.svg",
  },
  {
    id: "MinorAxisLength",
    name: "MinorAxisLength",
    category: "primary",
    deployed: false,
    vifReason: "VIF > 10 (Highly collinear with Area and MajorAxisLength)",
    latexFormula: "L_{\\text{minor}} = 2 \\sqrt{\\lambda_2} \\quad (\\lambda_2 = \\text{Min Moment Eigenvalue})",
    plainFormula: "Minor Axis Length (b)",
    description: "Length of the transverse axis perpendicular to the major axis passing through the centroid.",
    cvExplanation: "Fitted using best-fit ellipse. Measures the maximum cross-sectional width of the bean kernel.",
    imagePath: "/features/feature_MinorAxisLength.svg",
  },
  {
    id: "ConvexArea",
    name: "ConvexArea",
    category: "primary",
    deployed: true,
    latexFormula: "A_{\\text{convex}} = \\text{Area}(\\text{ConvexHull}(\\Omega))",
    plainFormula: "Convex Hull Pixel Area",
    description: "Total pixel count inside the smallest convex polygon enclosing the bean boundary silhouette.",
    cvExplanation: "Computed via cv2.convexHull() and cv2.contourArea(). Retained in deployed set as the primary scale feature describing global bean size.",
    imagePath: "/features/feature_ConvexArea.svg",
  },
  {
    id: "EquivDiameter",
    name: "EquivDiameter",
    category: "primary",
    deployed: false,
    vifReason: "VIF > 10 (Exact mathematical function of Area)",
    latexFormula: "D_{\\text{eq}} = \\sqrt{\\frac{4 A}{\\pi}}",
    plainFormula: "Equivalent Circle Diameter",
    description: "Diameter of a theoretical circle that possesses the exact same pixel area as the bean.",
    cvExplanation: "Direct mathematical transformation of Area. Dropped during feature selection due to 100% redundant information content with Area.",
    imagePath: "/features/feature_EquivDiameter.svg",
  },
  {
    id: "AspectRatio",
    name: "AspectRatio",
    category: "derived",
    deployed: false,
    vifReason: "VIF > 10 (Multicollinear with Eccentricity and Shape Factors)",
    latexFormula: "R_{\\text{aspect}} = \\frac{L_{\\text{major}}}{L_{\\text{minor}}}",
    plainFormula: "Major Axis / Minor Axis",
    description: "Ratio of major axis length to minor axis length. Higher values indicate elongated beans.",
    cvExplanation: "Linear elongation ratio. Dropped in favor of Eccentricity, which maps non-linearly to a bounded [0, 1] range.",
    imagePath: "/features/feature_AspectRatio.svg",
  },
  {
    id: "Eccentricity",
    name: "Eccentricity",
    category: "derived",
    deployed: true,
    latexFormula: "e = \\sqrt{1 - \\left(\\frac{L_{\\text{minor}}}{L_{\\text{major}}}\\right)^2} = \\frac{\\sqrt{a^2 - b^2}}{a}",
    plainFormula: "Ellipse Eccentricity [0, 1]",
    description: "Eccentricity of the equivalent ellipse (0 = perfect circle, 1 = line segment).",
    cvExplanation: "Deployed feature. Normalizes elongation into a scale-invariant [0, 1] index. Key discriminator separating round (Seker) from elongated beans (Cali, Horoz).",
    imagePath: "/features/feature_Eccentricity.svg",
  },
  {
    id: "Extent",
    name: "Extent",
    category: "derived",
    deployed: true,
    latexFormula: "E = \\frac{A}{A_{\\text{bounding\\_box}}} = \\frac{A}{w_{\\text{box}} \\cdot h_{\\text{box}}}",
    plainFormula: "Bean Area / Bounding Box Area",
    description: "Ratio of actual bean pixel area to the area of its minimum bounding rectangle.",
    cvExplanation: "Deployed feature. Scale-invariant fill factor measuring how completely the bean fills its bounding box.",
    imagePath: "/features/feature_Extent.svg",
  },
  {
    id: "Solidity",
    name: "Solidity",
    category: "derived",
    deployed: true,
    latexFormula: "S = \\frac{A}{A_{\\text{convex}}}",
    plainFormula: "Bean Area / Convex Hull Area",
    description: "Ratio of actual bean area to its convex hull area. Measures boundary smoothness and concavity.",
    cvExplanation: "Deployed feature. Values near 1.0 indicate smooth convex beans (Seker, Bombay). Lower values reveal indentations or irregular curves (Horoz).",
    imagePath: "/features/feature_Solidity.svg",
  },
  {
    id: "roundness",
    name: "roundness",
    category: "derived",
    deployed: true,
    latexFormula: "R = \\frac{4 \\pi \\cdot A}{P^2}",
    plainFormula: "(4π × Area) / Perimeter²",
    description: "Circularity index equal to 1.0 for a perfect circle and decreasing with elongation or boundary roughness.",
    cvExplanation: "Deployed feature. Fundamental shape descriptor combining area and perimeter to evaluate overall circular compactness.",
    imagePath: "/features/feature_roundness.svg",
  },
  {
    id: "Compactness",
    name: "Compactness",
    category: "derived",
    deployed: false,
    vifReason: "VIF > 10 (Redundant with Roundness and AspectRatio)",
    latexFormula: "C = \\frac{D_{\\text{eq}}}{L_{\\text{major}}} = \\frac{\\sqrt{4 A / \\pi}}{L_{\\text{major}}}",
    plainFormula: "Equivalent Diameter / Major Axis",
    description: "Alternative circularity measure comparing equivalent circle diameter to major axis length.",
    cvExplanation: "Dropped due to high multicollinearity with roundness, eccentricity, and aspect ratio.",
    imagePath: "/features/feature_Compactness.svg",
  },
  {
    id: "ShapeFactor1",
    name: "ShapeFactor1",
    category: "derived",
    deployed: true,
    latexFormula: "SF_1 = \\frac{L_{\\text{major}}}{A}",
    plainFormula: "Major Axis Length / Area",
    description: "Scale-dependent elongation factor relating major axis length directly to total pixel area.",
    cvExplanation: "Deployed feature. Provides the neural network with fine-grained dimensional scaling proportional to major axis length.",
    imagePath: "/features/feature_ShapeFactor1.svg",
  },
  {
    id: "ShapeFactor2",
    name: "ShapeFactor2",
    category: "derived",
    deployed: false,
    vifReason: "VIF > 10 (High collinearity with ShapeFactor1 and MinorAxis)",
    latexFormula: "SF_2 = \\frac{L_{\\text{minor}}}{A}",
    plainFormula: "Minor Axis Length / Area",
    description: "Scale-dependent width factor relating minor axis length to total pixel area.",
    cvExplanation: "Dropped during VIF feature selection due to severe variance inflation when combined with ShapeFactor1.",
    imagePath: "/features/feature_ShapeFactor2.svg",
  },
  {
    id: "ShapeFactor3",
    name: "ShapeFactor3",
    category: "derived",
    deployed: false,
    vifReason: "VIF > 10 (Highly collinear with ShapeFactor4 and AspectRatio)",
    latexFormula: "SF_3 = \\frac{A}{\\frac{\\pi}{4} \\cdot L_{\\text{major}} \\cdot L_{\\text{minor}}}",
    plainFormula: "Bean Area / Equivalent Ellipse Area",
    description: "Ratio of bean area to the theoretical area of an ellipse formed by its major and minor axes.",
    cvExplanation: "Measures boundary agreement with an ideal ellipse. Redundant with ShapeFactor4.",
    imagePath: "/features/feature_ShapeFactor3.svg",
  },
  {
    id: "ShapeFactor4",
    name: "ShapeFactor4",
    category: "derived",
    deployed: true,
    latexFormula: "SF_4 = \\frac{A}{L_{\\text{major}} \\cdot L_{\\text{minor}}}",
    plainFormula: "Bean Area / (MajorAxis × MinorAxis)",
    description: "Rectangle fill index comparing actual bean area to the rectangle defined by its major and minor axes.",
    cvExplanation: "Deployed feature. Measures rectangular fill ratio independent of bounding box orientation angles.",
    imagePath: "/features/feature_ShapeFactor4.svg",
  },
];

export default function FeatureCardsGrid() {
  const [categoryFilter, setCategoryFilter] = useState<"all" | "primary" | "derived">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "deployed" | "dropped">("all");

  const filtered = MORPH_FEATURES.filter((f) => {
    if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
    if (statusFilter === "deployed" && !f.deployed) return false;
    if (statusFilter === "dropped" && f.deployed) return false;
    return true;
  });

  return (
    <div>
      {/* Interactive Dual Filter Controls */}
      <div className="bean-filter-bar" style={{ marginBottom: "1rem" }}>
        <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--gray-500)", marginRight: "0.25rem" }}>
          Feature Category:
        </span>
        <button
          className={`filter-btn ${categoryFilter === "all" ? "active" : ""}`}
          onClick={() => setCategoryFilter("all")}
        >
          All 16 Features
        </button>
        <button
          className={`filter-btn ${categoryFilter === "primary" ? "active" : ""}`}
          onClick={() => setCategoryFilter("primary")}
        >
          Primary Raw Measurements (6)
        </button>
        <button
          className={`filter-btn ${categoryFilter === "derived" ? "active" : ""}`}
          onClick={() => setCategoryFilter("derived")}
        >
          Derived Geometric Features (10)
        </button>
      </div>

      <div className="bean-filter-bar" style={{ marginBottom: "1.75rem" }}>
        <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--gray-500)", marginRight: "0.25rem" }}>
          Deployment Status:
        </span>
        <button
          className={`filter-btn ${statusFilter === "all" ? "active" : ""}`}
          onClick={() => setStatusFilter("all")}
        >
          Show All
        </button>
        <button
          className={`filter-btn ${statusFilter === "deployed" ? "active" : ""}`}
          onClick={() => setStatusFilter("deployed")}
        >
          ✅ Deployed Features (7)
        </button>
        <button
          className={`filter-btn ${statusFilter === "dropped" ? "active" : ""}`}
          onClick={() => setStatusFilter("dropped")}
        >
          ❌ Dropped (VIF &gt; 10) (9)
        </button>
      </div>

      {/* Grid of Feature Cards */}
      <div className="beans-grid">
        {filtered.map((f) => (
          <div
            key={f.id}
            className="bean-card"
            style={{
              borderColor: f.deployed ? "var(--secondary)" : "var(--gray-200)",
            }}
          >
            {/* Real Generated Feature Image Card Header (identical layout to bean variety cards) */}
            <div className="bean-card-img-wrapper" style={{ height: "180px" }}>
              <img src={f.imagePath} alt={f.name} className="bean-card-img" />
              <span className="bean-img-overlay-tag">{f.plainFormula}</span>
            </div>

            {/* Content Body */}
            <div className="bean-card-body">
              <div className="bean-card-header">
                <span className="bean-name" style={{ fontSize: "1.2rem" }}>
                  {f.name}
                </span>
                {f.deployed ? (
                  <span className="status-badge used">✅ Deployed</span>
                ) : (
                  <span className="status-badge dropped">❌ Dropped</span>
                )}
              </div>

              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: f.category === "primary" ? "var(--primary)" : "var(--cyan)",
                }}
              >
                {f.category === "primary" ? "📐 Primary Raw Measurement" : "🧮 Derived Geometric Feature"}
              </span>

              {/* LaTeX Mathematical Formula Box */}
              <div
                style={{
                  padding: "0.65rem 0.85rem",
                  background: "var(--bg-muted)",
                  borderRadius: "6px",
                  borderLeft: f.deployed ? "4px solid var(--secondary)" : "4px solid var(--gray-400)",
                  fontFamily: "monospace",
                  fontSize: "0.85rem",
                  color: "var(--fg)",
                  fontWeight: 700,
                }}
              >
                <div style={{ fontSize: "0.7rem", color: "var(--gray-500)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.2rem" }}>
                  LaTeX Formula
                </div>
                <code>{f.latexFormula}</code>
              </div>

              <p className="bean-desc-text" style={{ fontSize: "0.88rem" }}>
                {f.description}
              </p>

              <div className="bean-culinary-box" style={{ fontSize: "0.82rem" }}>
                <strong>🔬 Computer Vision Context:</strong> {f.cvExplanation}
              </div>

              {!f.deployed && f.vifReason && (
                <div
                  style={{
                    fontSize: "0.78rem",
                    padding: "0.4rem 0.65rem",
                    background: "var(--rose-light)",
                    color: "var(--rose)",
                    borderRadius: "6px",
                    fontWeight: 600,
                  }}
                >
                  ⚠️ <strong>Collinearity Reason:</strong> {f.vifReason}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
