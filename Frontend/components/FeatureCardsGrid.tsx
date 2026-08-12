"use client";

import { useState } from "react";
import katex from "katex";
import {
  Ruler,
  Calculator,
  CheckCircle2,
  XCircle,
  Microscope,
  AlertTriangle,
  BookOpen,
} from "lucide-react";

function LatexMath({ formula }: { formula: string }) {
  try {
    const html = katex.renderToString(formula, {
      throwOnError: false,
      displayMode: true,
    });
    return <div dangerouslySetInnerHTML={{ __html: html }} className="katex-rendered-math" />;
  } catch {
    return <code>{formula}</code>;
  }
}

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
    latexFormula: "L_{\\text{minor}} = 2\\sqrt{\\lambda_2} \\\\ \\small(\\lambda_2 = \\text{Min Moment Eigenvalue})",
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
    vifReason: "VIF > 10 (Direct square of Compactness: Area / (pi * (MajorAxis/2)^2))",
    latexFormula: "SF_3 = \\frac{A}{\\pi (L/2)^2} = \\frac{4A}{\\pi L^2}",
    plainFormula: "SF3 = Area / (pi * (Major/2)^2)",
    description: "Ratio of bean area to the area of a circle with diameter equal to MajorAxisLength.",
    cvExplanation: "Measures area fraction occupied within the major axis bounding circle.",
    imagePath: "/features/feature_ShapeFactor3.svg",
  },
  {
    id: "ShapeFactor4",
    name: "ShapeFactor4",
    category: "derived",
    deployed: true,
    latexFormula: "SF_4 = \\frac{A}{\\pi \\cdot \\frac{L}{2} \\cdot \\frac{l}{2}} = \\frac{4A}{\\pi L l}",
    plainFormula: "SF4 = Area / (pi * (Major/2) * (Minor/2))",
    description: "Ratio of bean area to the area of an ellipse formed by MajorAxisLength and MinorAxisLength.",
    cvExplanation: "Quantifies how accurately the bean silhouette matches an ideal ellipse shape.",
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
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline mr-1" />
          Deployed Features (7)
        </button>
        <button
          className={`filter-btn ${statusFilter === "dropped" ? "active" : ""}`}
          onClick={() => setStatusFilter("dropped")}
        >
          <XCircle className="w-3.5 h-3.5 text-rose-600 inline mr-1" />
          Dropped (VIF &gt; 10) (9)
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
            {/* Pure Visual Feature Graphic Card Header */}
            <div className="bean-card-img-wrapper" style={{ height: "180px" }}>
              <img src={f.imagePath} alt={f.name} className="bean-card-img" />
              <span className="bean-img-overlay-tag" style={{ textTransform: "capitalize", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                {f.category === "primary" ? (
                  <>
                    <Ruler className="w-3 h-3 text-blue-400" />
                    Primary
                  </>
                ) : (
                  <>
                    <Calculator className="w-3 h-3 text-cyan-400" />
                    Derived
                  </>
                )}
              </span>
            </div>

            {/* Content Body */}
            <div className="bean-card-body">
              <div className="bean-card-header">
                <span className="bean-name" style={{ fontSize: "1.2rem" }}>
                  {f.name}
                </span>
                {f.deployed ? (
                  <span className="status-badge used" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Deployed
                  </span>
                ) : (
                  <span className="status-badge dropped" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    Dropped
                  </span>
                )}
              </div>

              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: f.category === "primary" ? "var(--primary)" : "var(--cyan)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem"
                }}
              >
                {f.category === "primary" ? (
                  <>
                    <Ruler className="w-3.5 h-3.5 text-blue-500" />
                    Primary Raw Measurement
                  </>
                ) : (
                  <>
                    <Calculator className="w-3.5 h-3.5 text-cyan-500" />
                    Derived Geometric Feature
                  </>
                )}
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
                  overflowX: "auto",
                  maxWidth: "100%",
                }}
              >
                <div style={{ fontSize: "0.7rem", color: "var(--gray-500)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.2rem" }}>
                  Mathematical Definition
                </div>
                <LatexMath formula={f.latexFormula} />
              </div>

              <p className="bean-desc-text" style={{ fontSize: "0.88rem" }}>
                {f.description}
              </p>

              <div className="bean-culinary-box" style={{ fontSize: "0.82rem", display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
                <Microscope className="w-4 h-4 text-indigo-500 flex-shrink-0" style={{ marginTop: "2px" }} />
                <div>
                  <strong>Computer Vision Context:</strong> {f.cvExplanation}
                </div>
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
                    display: "flex",
                    alignItems: "center",
                    gap: "0.35rem"
                  }}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                  <span>{f.vifReason}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 📖 Simple Variable Glossary Legend */}
      <div
        className="glass-card"
        style={{
          marginTop: "2.5rem",
          padding: "1.25rem 1.5rem",
          borderLeft: "4px solid var(--primary)",
          background: "var(--card-bg)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <BookOpen className="w-5 h-5 text-emerald-500" />
          <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0 }}>
            📖 Quick Formula Variable Legend
          </h3>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "0.65rem",
            fontSize: "0.85rem",
            color: "var(--gray-500)",
          }}
        >
          <div><strong>A</strong>: Bean Pixel Area (total surface area)</div>
          <div><strong>P</strong>: Perimeter (outer boundary contour length)</div>
          <div><strong>L_major (a)</strong>: Major Axis Length (longest length)</div>
          <div><strong>L_minor (b)</strong>: Minor Axis Length (shortest width)</div>
          <div><strong>a², b²</strong>: Major and Minor Semi-Axis Radii squared</div>
          <div><strong>A_convex</strong>: Convex Hull Area (outer polygon area)</div>
          <div><strong>D_eq</strong>: Equivalent Diameter (circle diameter)</div>
        </div>
      </div>
    </div>
  );
}
