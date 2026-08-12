const fs = require("fs");
const path = require("path");

const outputDir = "c:/Users/kasun/Projects/BSc Hons in Data Science/University Projects/ML Final/WebApp/BeanSense/Frontend/public/features";
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const features = [
  {
    id: "Area",
    title: "Area (A)",
    sub: "Total Pixel Count",
    formula: "A = ∑ Pixels",
    color: "#10B981",
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#10B981" fill-opacity="0.4" stroke="#10B981" stroke-width="4"/>
        <path d="M 150 45 L 330 45 M 140 65 L 340 65 M 150 85 L 330 85" stroke="#34D399" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6"/>
        <path d="M 200 35 L 200 95 M 240 32 L 240 98 M 280 35 L 280 95" stroke="#34D399" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6"/>
      </g>
    `
  },
  {
    id: "Perimeter",
    title: "Perimeter (P)",
    sub: "Contour Arc Length",
    formula: "P = ∮ ds",
    color: "#06B6D4",
    bgGradient: ["#164E63", "#083344"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="none" stroke="#22D3EE" stroke-width="6" stroke-dasharray="10 6"/>
        <circle cx="120" cy="65" r="6" fill="#67E8F9"/>
        <circle cx="240" cy="30" r="6" fill="#67E8F9"/>
        <circle cx="360" cy="65" r="6" fill="#67E8F9"/>
      </g>
    `
  },
  {
    id: "MajorAxisLength",
    title: "Major Axis Length",
    sub: "Longitudinal Axis (a)",
    formula: "a = 2√λ₁",
    color: "#F43F5E",
    bgGradient: ["#881337", "#4C0519"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="110" y1="65" x2="370" y2="65" stroke="#FB7185" stroke-width="6"/>
        <polygon points="105,65 118,58 118,72" fill="#FB7185"/>
        <polygon points="375,65 362,58 362,72" fill="#FB7185"/>
        <circle cx="240" cy="65" r="5" fill="#FFFFFF"/>
      </g>
    `
  },
  {
    id: "MinorAxisLength",
    title: "Minor Axis Length",
    sub: "Transverse Width (b)",
    formula: "b = 2√λ₂",
    color: "#3B82F6",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="240" y1="25" x2="240" y2="105" stroke="#60A5FA" stroke-width="6"/>
        <polygon points="240,20 233,33 247,33" fill="#60A5FA"/>
        <polygon points="240,110 233,97 247,97" fill="#60A5FA"/>
        <circle cx="240" cy="65" r="5" fill="#FFFFFF"/>
      </g>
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
        <polygon points="115,65 160,25 320,25 365,65 320,105 160,105" fill="#FBBF24" fill-opacity="0.3" stroke="#FBBF24" stroke-width="4" stroke-dasharray="6 4"/>
        <circle cx="115" cy="65" r="5" fill="#FDE68A"/>
        <circle cx="160" cy="25" r="5" fill="#FDE68A"/>
        <circle cx="320" cy="25" r="5" fill="#FDE68A"/>
        <circle cx="365" cy="65" r="5" fill="#FDE68A"/>
        <circle cx="320" cy="105" r="5" fill="#FDE68A"/>
        <circle cx="160" cy="105" r="5" fill="#FDE68A"/>
      </g>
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
        <circle cx="240" cy="65" r="42" fill="#C084FC" fill-opacity="0.35" stroke="#C084FC" stroke-width="4"/>
        <line x1="198" y1="65" x2="282" y2="65" stroke="#E9D5FF" stroke-width="4" stroke-dasharray="4 3"/>
        <circle cx="198" cy="65" r="5" fill="#FFFFFF"/>
        <circle cx="282" cy="65" r="5" fill="#FFFFFF"/>
      </g>
    `
  },
  {
    id: "AspectRatio",
    title: "Aspect Ratio",
    sub: "Elongation Ratio",
    formula: "R = Major / Minor",
    color: "#EC4899",
    bgGradient: ["#831843", "#500724"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="110" y1="65" x2="370" y2="65" stroke="#F472B6" stroke-width="4"/>
        <line x1="240" y1="25" x2="240" y2="105" stroke="#60A5FA" stroke-width="4"/>
      </g>
    `
  },
  {
    id: "Eccentricity",
    title: "Eccentricity",
    sub: "Ellipse Focal Offset",
    formula: "e = √(1 - b²/a²)",
    color: "#10B981",
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <ellipse cx="240" cy="65" rx="120" ry="40" fill="#34D399" fill-opacity="0.25" stroke="#34D399" stroke-width="4"/>
        <circle cx="150" cy="65" r="7" fill="#F59E0B"/>
        <circle cx="330" cy="65" r="7" fill="#F59E0B"/>
        <line x1="150" y1="65" x2="330" y2="65" stroke="#FDE68A" stroke-width="2" stroke-dasharray="3 3"/>
      </g>
    `
  },
  {
    id: "Extent",
    title: "Extent",
    sub: "Bounding Box Fill Ratio",
    formula: "Extent = Area / BoxArea",
    color: "#3B82F6",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <rect x="115" y="25" width="250" height="80" fill="none" stroke="#60A5FA" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#3B82F6" fill-opacity="0.45" stroke="#93C5FD" stroke-width="3"/>
      </g>
    `
  },
  {
    id: "Solidity",
    title: "Solidity",
    sub: "Convexity Smoothness",
    formula: "Solidity = Area / ConvexArea",
    color: "#F43F5E",
    bgGradient: ["#881337", "#4C0519"],
    drawOverlay: `
      <g filter="url(#glow)">
        <polygon points="115,65 160,25 320,25 365,65 320,105 160,105" fill="#FB7185" fill-opacity="0.2" stroke="#FB7185" stroke-width="3" stroke-dasharray="5 4"/>
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#10B981" fill-opacity="0.5" stroke="#34D399" stroke-width="3"/>
      </g>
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
        <circle cx="240" cy="65" r="42" fill="none" stroke="#FBBF24" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#F59E0B" fill-opacity="0.4" stroke="#FCD34D" stroke-width="3"/>
      </g>
    `
  },
  {
    id: "Compactness",
    title: "Compactness",
    sub: "D_eq over Major Axis",
    formula: "C = D_eq / MajorAxis",
    color: "#06B6D4",
    bgGradient: ["#164E63", "#083344"],
    drawOverlay: `
      <g filter="url(#glow)">
        <circle cx="240" cy="65" r="42" fill="none" stroke="#22D3EE" stroke-width="3.5" stroke-dasharray="5 3"/>
        <line x1="110" y1="65" x2="370" y2="65" stroke="#FB7185" stroke-width="4"/>
      </g>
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
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#10B981" fill-opacity="0.3" stroke="#34D399" stroke-width="2"/>
        <line x1="110" y1="65" x2="370" y2="65" stroke="#F43F5E" stroke-width="5"/>
      </g>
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
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#3B82F6" fill-opacity="0.3" stroke="#60A5FA" stroke-width="2"/>
        <line x1="240" y1="25" x2="240" y2="105" stroke="#60A5FA" stroke-width="5"/>
      </g>
    `
  },
  {
    id: "ShapeFactor3",
    title: "Shape Factor 3",
    sub: "Area / Ellipse Area",
    formula: "SF₃ = Area / Ellipse",
    color: "#A855F7",
    bgGradient: ["#581C87", "#3B0764"],
    drawOverlay: `
      <g filter="url(#glow)">
        <ellipse cx="240" cy="65" rx="120" ry="38" fill="#C084FC" fill-opacity="0.25" stroke="#C084FC" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#10B981" fill-opacity="0.4" stroke="#34D399" stroke-width="2.5"/>
      </g>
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
        <rect x="115" y="25" width="250" height="80" fill="#FBBF24" fill-opacity="0.15" stroke="#FBBF24" stroke-width="3" stroke-dasharray="4 3"/>
        <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="#F59E0B" fill-opacity="0.45" stroke="#FCD34D" stroke-width="3"/>
      </g>
    `
  },
];

console.log("Generating 16 high-resolution scientific image cards...");

features.forEach((f) => {
  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 260" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${f.bgGradient[0]}" />
      <stop offset="100%" stop-color="${f.bgGradient[1]}" />
    </linearGradient>
    <radialGradient id="beanShade" cx="40%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#334155" />
      <stop offset="60%" stop-color="#1E293B" />
      <stop offset="100%" stop-color="#0F172A" />
    </radialGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
    <filter id="dropShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Studio Dark Background -->
  <rect width="480" height="260" rx="16" fill="url(#bgGrad)" />
  
  <!-- Subtle Grid background -->
  <g opacity="0.08">
    <path d="M 0 40 H 480 M 0 80 H 480 M 0 120 H 480 M 0 160 H 480 M 0 200 H 480 M 0 240 H 480" stroke="#FFFFFF" stroke-width="1"/>
    <path d="M 80 0 V 260 M 160 0 V 260 M 240 0 V 260 M 320 0 V 260 M 400 0 V 260" stroke="#FFFFFF" stroke-width="1"/>
  </g>

  <!-- Base Realistic Bean Silhouette with Shadow -->
  <g filter="url(#dropShadow)">
    <path d="M 120 65 Q 160 30 240 30 Q 320 30 360 65 Q 320 100 240 100 Q 160 100 120 65 Z" fill="url(#beanShade)" stroke="#475569" stroke-width="3" />
  </g>

  <!-- Specific Feature Measurement Layer -->
  ${f.drawOverlay}

  <!-- Banner Glass Card Header -->
  <rect x="20" y="195" width="440" height="48" rx="10" fill="rgba(15, 23, 42, 0.75)" stroke="rgba(255, 255, 255, 0.15)" stroke-width="1.5" backdrop-filter="blur(8px)" />

  <text x="35" y="218" fill="#F8FAFC" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="800">
    ${f.title}
  </text>
  
  <text x="35" y="234" fill="#94A3B8" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="600">
    ${f.sub}
  </text>

  <rect x="330" y="204" width="120" height="30" rx="6" fill="${f.color}" />
  <text x="390" y="224" fill="#FFFFFF" font-family="monospace" font-size="12" font-weight="800" text-anchor="middle">
    ${f.formula}
  </text>
</svg>
  `.trim();

  const filePath = path.join(outputDir, `feature_${f.id}.svg`);
  fs.writeFileSync(filePath, svgContent, "utf8");
  console.log(`Saved: ${filePath}`);
});

console.log("All 16 feature image files successfully generated!");
