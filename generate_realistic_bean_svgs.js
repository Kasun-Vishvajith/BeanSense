const fs = require("fs");
const path = require("path");

const outputDir = "c:/Users/kasun/Projects/BSc Hons in Data Science/University Projects\ML Final/WebApp/BeanSense/Frontend/public/features";
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Smooth organic kidney bean path
const BEAN_PATH = "M 130 65 C 140 32, 210 24, 275 26 C 335 28, 375 42, 380 70 C 385 100, 335 116, 275 112 C 230 108, 195 86, 165 88 C 140 90, 120 95, 130 65 Z";
// Convex hull path wrapping around the bean and bridging the hilum indentation
const CONVEX_HULL_PATH = "M 130 65 C 140 32, 210 24, 275 26 C 335 28, 375 42, 380 70 C 385 100, 335 116, 275 112 L 130 65 Z";

const features = [
  {
    id: "Area",
    title: "Area (A)",
    sub: "Total Enclosed Pixel Count",
    formula: "A = ∑ Pixels",
    color: "#10B981",
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.45" stroke="#10B981" stroke-width="4"/>
        <path d="M 140 50 H 360 M 135 65 H 375 M 140 80 H 360 M 150 95 H 340" stroke="#34D399" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6"/>
        <path d="M 180 35 V 95 M 220 30 V 105 M 260 28 V 110 M 300 30 V 105 M 340 35 V 95" stroke="#34D399" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6"/>
      </g>
      <text x="250" y="70" fill="#ECFDF5" font-family="sans-serif" font-size="14" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Pixel Area = ∑ Pixels
      </text>
    `
  },
  {
    id: "Perimeter",
    title: "Perimeter (P)",
    sub: "Boundary Contour Arc Length",
    formula: "P = ∮ ds",
    color: "#06B6D4",
    bgGradient: ["#164E63", "#083344"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="none" stroke="#22D3EE" stroke-width="6" stroke-dasharray="10 6"/>
        <circle cx="130" cy="65" r="6" fill="#67E8F9"/>
        <circle cx="275" cy="26" r="6" fill="#67E8F9"/>
        <circle cx="380" cy="70" r="6" fill="#67E8F9"/>
        <circle cx="275" cy="112" r="6" fill="#67E8F9"/>
      </g>
      <text x="255" y="70" fill="#CFFAFE" font-family="sans-serif" font-size="13" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Contour Length (P)
      </text>
    `
  },
  {
    id: "MajorAxisLength",
    title: "Major Axis Length (a)",
    sub: "Longitudinal Axis Metric",
    formula: "a = 2√λ₁",
    color: "#F43F5E",
    bgGradient: ["#881337", "#4C0519"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="125" y1="68" x2="382" y2="70" stroke="#FB7185" stroke-width="6"/>
        <circle cx="125" cy="68" r="7" fill="#FFFFFF"/>
        <circle cx="382" cy="70" r="7" fill="#FFFFFF"/>
        <line x1="125" y1="50" x2="125" y2="86" stroke="#FB7185" stroke-width="2" stroke-dasharray="3 3"/>
        <line x1="382" y1="50" x2="382" y2="86" stroke="#FB7185" stroke-width="2" stroke-dasharray="3 3"/>
      </g>
      <text x="250" y="55" fill="#FFE4E6" font-family="sans-serif" font-size="13" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Major Axis Length (a)
      </text>
    `
  },
  {
    id: "MinorAxisLength",
    title: "Minor Axis Length (b)",
    sub: "Transverse Width Metric",
    formula: "b = 2√λ₂",
    color: "#3B82F6",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="260" y1="26" x2="250" y2="110" stroke="#60A5FA" stroke-width="6"/>
        <circle cx="260" cy="26" r="7" fill="#FFFFFF"/>
        <circle cx="250" cy="110" r="7" fill="#FFFFFF"/>
      </g>
      <text x="275" y="70" fill="#DBEAFE" font-family="sans-serif" font-size="13" font-weight="800" text-anchor="start" filter="url(#dropShadow)">
        Minor Axis (b)
      </text>
    `
  },
  {
    id: "ConvexArea",
    title: "Convex Area",
    sub: "Convex Hull Enclosure",
    formula: "A_convex = Area(Hull)",
    color: "#F59E0B",
    bgGradient: ["#78350F", "#451A03"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${CONVEX_HULL_PATH}" fill="#FBBF24" fill-opacity="0.35" stroke="#FBBF24" stroke-width="4" stroke-dasharray="6 4"/>
        <line x1="130" y1="65" x2="275" y2="112" stroke="#EF4444" stroke-width="3" stroke-dasharray="4 3"/>
      </g>
      <text x="220" y="98" fill="#FCA5A5" font-family="sans-serif" font-size="11" font-weight="700" text-anchor="middle">
        Convex Bridge Across Hilum
      </text>
      <text x="250" y="55" fill="#FDE68A" font-family="sans-serif" font-size="13" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Convex Hull Area (A_convex)
      </text>
    `
  },
  {
    id: "EquivDiameter",
    title: "Equivalent Diameter",
    sub: "Equal-Area Circle",
    formula: "D_eq = √(4A/π)",
    color: "#A855F7",
    bgGradient: ["#581C87", "#3B0764"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="M 90 65 C 100 35, 150 28, 195 30 C 235 32, 260 45, 265 70 C 270 95, 235 110, 195 106 C 160 102, 135 84, 115 86 Z" fill="#A855F7" fill-opacity="0.35" stroke="#C084FC" stroke-width="3"/>
        <circle cx="350" cy="68" r="40" fill="#A855F7" fill-opacity="0.35" stroke="#C084FC" stroke-width="3.5"/>
        <line x1="310" y1="68" x2="390" y2="68" stroke="#E9D5FF" stroke-width="4" stroke-dasharray="4 3"/>
        <circle cx="310" cy="68" r="5" fill="#FFFFFF"/>
        <circle cx="390" cy="68" r="5" fill="#FFFFFF"/>
      </g>
      <text x="350" y="62" fill="#E9D5FF" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle">
        D_eq
      </text>
    `
  },
  {
    id: "AspectRatio",
    title: "Aspect Ratio",
    sub: "Major / Minor Axis Ratio",
    formula: "R = Major / Minor",
    color: "#EC4899",
    bgGradient: ["#831843", "#500724"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="125" y1="68" x2="382" y2="70" stroke="#FB7185" stroke-width="5"/>
        <line x1="260" y1="26" x2="250" y2="110" stroke="#60A5FA" stroke-width="5"/>
      </g>
      <text x="250" y="125" fill="#F8FAFC" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Aspect Ratio = Major (a) / Minor (b)
      </text>
    `
  },
  {
    id: "Eccentricity",
    title: "Eccentricity",
    sub: "Ellipse Focal Distance Index",
    formula: "e = √(1 - b²/a²)",
    color: "#10B981",
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <ellipse cx="250" cy="68" rx="125" ry="42" fill="#34D399" fill-opacity="0.2" stroke="#34D399" stroke-width="4"/>
        <circle cx="160" cy="68" r="7" fill="#F59E0B"/>
        <circle cx="340" cy="68" r="7" fill="#F59E0B"/>
        <line x1="160" y1="68" x2="340" y2="68" stroke="#FDE68A" stroke-width="2.5" stroke-dasharray="4 3"/>
      </g>
      <text x="160" y="55" fill="#FDE68A" font-family="sans-serif" font-size="10" font-weight="700" text-anchor="middle">Focus F1</text>
      <text x="340" y="55" fill="#FDE68A" font-family="sans-serif" font-size="10" font-weight="700" text-anchor="middle">Focus F2</text>
      <text x="250" y="124" fill="#A7F3D0" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        e = 0 (Circle) → e = 1 (Line)
      </text>
    `
  },
  {
    id: "Extent",
    title: "Extent",
    sub: "Bounding Box Fill Factor",
    formula: "Extent = Area / BoxArea",
    color: "#3B82F6",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <rect x="120" y="24" width="265" height="90" fill="none" stroke="#60A5FA" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="${BEAN_PATH}" fill="#3B82F6" fill-opacity="0.45" stroke="#93C5FD" stroke-width="3"/>
      </g>
      <text x="250" y="70" fill="#EFF6FF" font-family="sans-serif" font-size="13" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Extent = Bean Area / Bounding Box Area
      </text>
    `
  },
  {
    id: "Solidity",
    title: "Solidity",
    sub: "Convexity & Concavity Index",
    formula: "Solidity = Area / ConvexArea",
    color: "#F43F5E",
    bgGradient: ["#881337", "#4C0519"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${CONVEX_HULL_PATH}" fill="#FB7185" fill-opacity="0.25" stroke="#FB7185" stroke-width="3" stroke-dasharray="5 4"/>
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.55" stroke="#34D399" stroke-width="3"/>
      </g>
      <text x="210" y="98" fill="#FCA5A5" font-family="sans-serif" font-size="11" font-weight="700" text-anchor="middle">
        Concave Hilum Gap
      </text>
      <text x="250" y="52" fill="#FFFFFF" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Solidity = Bean Area / Convex Area
      </text>
    `
  },
  {
    id: "roundness",
    title: "Roundness",
    sub: "Circularity Index",
    formula: "R = 4πA / P²",
    color: "#F59E0B",
    bgGradient: ["#78350F", "#451A03"],
    drawOverlay: `
      <g filter="url(#glow)">
        <circle cx="250" cy="68" r="44" fill="none" stroke="#FBBF24" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="${BEAN_PATH}" fill="#F59E0B" fill-opacity="0.45" stroke="#FCD34D" stroke-width="3"/>
      </g>
      <text x="250" y="70" fill="#FEF3C7" font-family="sans-serif" font-size="13" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        R = (4π × Area) / P²
      </text>
    `
  },
  {
    id: "Compactness",
    title: "Compactness",
    sub: "Equivalent Diameter over Major Axis",
    formula: "C = D_eq / MajorAxis",
    color: "#06B6D4",
    bgGradient: ["#164E63", "#083344"],
    drawOverlay: `
      <g filter="url(#glow)">
        <circle cx="250" cy="68" r="44" fill="none" stroke="#22D3EE" stroke-width="3.5" stroke-dasharray="5 3"/>
        <line x1="125" y1="68" x2="382" y2="70" stroke="#FB7185" stroke-width="4"/>
      </g>
      <text x="250" y="125" fill="#CFFAFE" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        Compactness = D_eq / Major Axis
      </text>
    `
  },
  {
    id: "ShapeFactor1",
    title: "Shape Factor 1",
    sub: "Major Axis / Area",
    formula: "SF₁ = Major / Area",
    color: "#10B981",
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.3" stroke="#34D399" stroke-width="2"/>
        <line x1="125" y1="68" x2="382" y2="70" stroke="#F43F5E" stroke-width="5"/>
      </g>
      <text x="250" y="55" fill="#ECFDF5" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        SF₁ = Major Axis / Area
      </text>
    `
  },
  {
    id: "ShapeFactor2",
    title: "Shape Factor 2",
    sub: "Minor Axis / Area",
    formula: "SF₂ = Minor / Area",
    color: "#3B82F6",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="#3B82F6" fill-opacity="0.3" stroke="#60A5FA" stroke-width="2"/>
        <line x1="260" y1="26" x2="250" y2="110" stroke="#60A5FA" stroke-width="5"/>
      </g>
      <text x="275" y="70" fill="#DBEAFE" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="start" filter="url(#dropShadow)">
        SF₂ = Minor Axis / Area
      </text>
    `
  },
  {
    id: "ShapeFactor3",
    title: "Shape Factor 3",
    sub: "Bean Area / Equivalent Ellipse Area",
    formula: "SF₃ = Area / Ellipse",
    color: "#A855F7",
    bgGradient: ["#581C87", "#3B0764"],
    drawOverlay: `
      <g filter="url(#glow)">
        <ellipse cx="250" cy="68" rx="125" ry="42" fill="#C084FC" fill-opacity="0.25" stroke="#C084FC" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.4" stroke="#34D399" stroke-width="2.5"/>
      </g>
      <text x="250" y="70" fill="#F3E8FF" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        SF₃ = Bean Area / Ellipse Area
      </text>
    `
  },
  {
    id: "ShapeFactor4",
    title: "Shape Factor 4",
    sub: "Rectangle Fill Index",
    formula: "SF₄ = Area / (a × b)",
    color: "#F59E0B",
    bgGradient: ["#78350F", "#451A03"],
    drawOverlay: `
      <g filter="url(#glow)">
        <rect x="120" y="24" width="265" height="90" fill="#FBBF24" fill-opacity="0.15" stroke="#FBBF24" stroke-width="3" stroke-dasharray="4 3"/>
        <path d="${BEAN_PATH}" fill="#F59E0B" fill-opacity="0.45" stroke="#FCD34D" stroke-width="3"/>
      </g>
      <text x="250" y="70" fill="#FEF3C7" font-family="sans-serif" font-size="12" font-weight="800" text-anchor="middle" filter="url(#dropShadow)">
        SF₄ = Area / (Major × Minor)
      </text>
    `
  },
];

console.log("Generating 16 ultra-smooth realistic bean feature image cards...");

features.forEach((f) => {
  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 270" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${f.bgGradient[0]}" />
      <stop offset="100%" stop-color="${f.bgGradient[1]}" />
    </linearGradient>

    <radialGradient id="beanRealistic" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#F8FAFC" />
      <stop offset="35%" stop-color="#E2E8F0" />
      <stop offset="70%" stop-color="#94A3B8" />
      <stop offset="100%" stop-color="#475569" />
    </radialGradient>

    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3.5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>

    <filter id="dropShadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#000000" flood-opacity="0.6"/>
    </filter>
  </defs>

  <!-- Studio Dark Background -->
  <rect width="500" height="270" rx="16" fill="url(#bgGrad)" />
  
  <!-- Subtle Grid lines background -->
  <g opacity="0.07">
    <path d="M 0 45 H 500 M 0 90 H 500 M 0 135 H 500 M 0 180 H 500 M 0 225 H 500" stroke="#FFFFFF" stroke-width="1"/>
    <path d="M 83 0 V 270 M 166 0 V 270 M 250 0 V 270 M 333 0 V 270 M 416 0 V 270" stroke="#FFFFFF" stroke-width="1"/>
  </g>

  <!-- Base Smooth Realistic Organic Kidney Bean Shape with Drop Shadow -->
  <g filter="url(#dropShadow)">
    <path d="${BEAN_PATH}" fill="url(#beanRealistic)" stroke="#64748B" stroke-width="3" />
    <!-- Hilum/Eye of the bean mark -->
    <ellipse cx="205" cy="85" rx="9" ry="4" fill="#CBD5E1" stroke="#64748B" stroke-width="1" transform="rotate(-10 205 85)" />
  </g>

  <!-- Feature Measurement Computer Vision Layer -->
  ${f.drawOverlay}

  <!-- Glass Banner Card Footer -->
  <rect x="20" y="202" width="460" height="50" rx="10" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(255, 255, 255, 0.18)" stroke-width="1.5" backdrop-filter="blur(8px)" />

  <text x="35" y="226" fill="#F8FAFC" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="800">
    ${f.title}
  </text>
  
  <text x="35" y="243" fill="#94A3B8" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="600">
    ${f.sub}
  </text>

  <rect x="345" y="212" width="125" height="30" rx="6" fill="${f.color}" />
  <text x="407" y="232" fill="#FFFFFF" font-family="monospace" font-size="12" font-weight="800" text-anchor="middle">
    ${f.formula}
  </text>
</svg>
  `.trim();

  const filePath = path.join(outputDir, `feature_${f.id}.svg`);
  fs.writeFileSync(filePath, svgContent, "utf8");
  console.log(`Saved: ${filePath}`);
});

console.log("All 16 realistic bean feature image cards generated!");
