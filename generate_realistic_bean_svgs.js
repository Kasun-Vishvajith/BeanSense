const fs = require("fs");
const path = require("path");

const outputDir = "c:/Users/kasun/Projects/BSc Hons in Data Science/University Projects/ML Final/WebApp/BeanSense/Frontend/public/features";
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
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.45" stroke="#10B981" stroke-width="4"/>
        <path d="M 140 50 H 360 M 135 65 H 375 M 140 80 H 360 M 150 95 H 340" stroke="#34D399" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.65"/>
        <path d="M 180 35 V 95 M 220 30 V 105 M 260 28 V 110 M 300 30 V 105 M 340 35 V 95" stroke="#34D399" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.65"/>
      </g>
    `
  },
  {
    id: "Perimeter",
    bgGradient: ["#164E63", "#083344"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="none" stroke="#22D3EE" stroke-width="6" stroke-dasharray="10 6"/>
        <circle cx="130" cy="65" r="6" fill="#67E8F9"/>
        <circle cx="275" cy="26" r="6" fill="#67E8F9"/>
        <circle cx="380" cy="70" r="6" fill="#67E8F9"/>
        <circle cx="275" cy="112" r="6" fill="#67E8F9"/>
      </g>
    `
  },
  {
    id: "MajorAxisLength",
    bgGradient: ["#881337", "#4C0519"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="125" y1="68" x2="382" y2="70" stroke="#FB7185" stroke-width="6"/>
        <circle cx="125" cy="68" r="7" fill="#FFFFFF"/>
        <circle cx="382" cy="70" r="7" fill="#FFFFFF"/>
        <line x1="125" y1="48" x2="125" y2="88" stroke="#FB7185" stroke-width="2" stroke-dasharray="3 3"/>
        <line x1="382" y1="48" x2="382" y2="88" stroke="#FB7185" stroke-width="2" stroke-dasharray="3 3"/>
      </g>
    `
  },
  {
    id: "MinorAxisLength",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="260" y1="26" x2="250" y2="110" stroke="#60A5FA" stroke-width="6"/>
        <circle cx="260" cy="26" r="7" fill="#FFFFFF"/>
        <circle cx="250" cy="110" r="7" fill="#FFFFFF"/>
        <line x1="240" y1="26" x2="280" y2="26" stroke="#60A5FA" stroke-width="2" stroke-dasharray="3 3"/>
        <line x1="230" y1="110" x2="270" y2="110" stroke="#60A5FA" stroke-width="2" stroke-dasharray="3 3"/>
      </g>
    `
  },
  {
    id: "ConvexArea",
    bgGradient: ["#78350F", "#451A03"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${CONVEX_HULL_PATH}" fill="#FBBF24" fill-opacity="0.35" stroke="#FBBF24" stroke-width="4" stroke-dasharray="6 4"/>
        <circle cx="130" cy="65" r="5" fill="#FDE68A"/>
        <circle cx="275" cy="26" r="5" fill="#FDE68A"/>
        <circle cx="380" cy="70" r="5" fill="#FDE68A"/>
        <circle cx="275" cy="112" r="5" fill="#FDE68A"/>
        <line x1="130" y1="65" x2="275" y2="112" stroke="#EF4444" stroke-width="3.5" stroke-dasharray="4 3"/>
      </g>
    `
  },
  {
    id: "EquivDiameter",
    bgGradient: ["#581C87", "#3B0764"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="M 90 65 C 100 35, 150 28, 195 30 C 235 32, 260 45, 265 70 C 270 95, 235 110, 195 106 C 160 102, 135 84, 115 86 Z" fill="#A855F7" fill-opacity="0.35" stroke="#C084FC" stroke-width="3"/>
        <circle cx="350" cy="68" r="42" fill="#A855F7" fill-opacity="0.35" stroke="#C084FC" stroke-width="4"/>
        <line x1="308" y1="68" x2="392" y2="68" stroke="#E9D5FF" stroke-width="4" stroke-dasharray="4 3"/>
        <circle cx="308" cy="68" r="5" fill="#FFFFFF"/>
        <circle cx="392" cy="68" r="5" fill="#FFFFFF"/>
      </g>
    `
  },
  {
    id: "AspectRatio",
    bgGradient: ["#831843", "#500724"],
    drawOverlay: `
      <g filter="url(#glow)">
        <line x1="125" y1="68" x2="382" y2="70" stroke="#FB7185" stroke-width="5"/>
        <line x1="260" y1="26" x2="250" y2="110" stroke="#60A5FA" stroke-width="5"/>
        <circle cx="255" cy="69" r="6" fill="#FFFFFF"/>
      </g>
    `
  },
  {
    id: "Eccentricity",
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <ellipse cx="250" cy="68" rx="125" ry="42" fill="#34D399" fill-opacity="0.2" stroke="#34D399" stroke-width="4"/>
        <circle cx="160" cy="68" r="8" fill="#F59E0B"/>
        <circle cx="340" cy="68" r="8" fill="#F59E0B"/>
        <line x1="160" y1="68" x2="340" y2="68" stroke="#FDE68A" stroke-width="3" stroke-dasharray="4 3"/>
      </g>
    `
  },
  {
    id: "Extent",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <rect x="120" y="24" width="265" height="90" fill="none" stroke="#60A5FA" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="${BEAN_PATH}" fill="#3B82F6" fill-opacity="0.45" stroke="#93C5FD" stroke-width="3"/>
      </g>
    `
  },
  {
    id: "Solidity",
    bgGradient: ["#881337", "#4C0519"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${CONVEX_HULL_PATH}" fill="#FB7185" fill-opacity="0.25" stroke="#FB7185" stroke-width="3" stroke-dasharray="5 4"/>
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.55" stroke="#34D399" stroke-width="3"/>
      </g>
    `
  },
  {
    id: "roundness",
    bgGradient: ["#78350F", "#451A03"],
    drawOverlay: `
      <g filter="url(#glow)">
        <circle cx="250" cy="68" r="44" fill="none" stroke="#FBBF24" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="${BEAN_PATH}" fill="#F59E0B" fill-opacity="0.45" stroke="#FCD34D" stroke-width="3"/>
      </g>
    `
  },
  {
    id: "Compactness",
    bgGradient: ["#164E63", "#083344"],
    drawOverlay: `
      <g filter="url(#glow)">
        <circle cx="250" cy="68" r="44" fill="none" stroke="#22D3EE" stroke-width="3.5" stroke-dasharray="5 3"/>
        <line x1="125" y1="68" x2="382" y2="70" stroke="#FB7185" stroke-width="4"/>
      </g>
    `
  },
  {
    id: "ShapeFactor1",
    bgGradient: ["#064E3B", "#022C22"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.3" stroke="#34D399" stroke-width="2"/>
        <line x1="125" y1="68" x2="382" y2="70" stroke="#F43F5E" stroke-width="5"/>
      </g>
    `
  },
  {
    id: "ShapeFactor2",
    bgGradient: ["#1E3A8A", "#172554"],
    drawOverlay: `
      <g filter="url(#glow)">
        <path d="${BEAN_PATH}" fill="#3B82F6" fill-opacity="0.3" stroke="#60A5FA" stroke-width="2"/>
        <line x1="260" y1="26" x2="250" y2="110" stroke="#60A5FA" stroke-width="5"/>
      </g>
    `
  },
  {
    id: "ShapeFactor3",
    bgGradient: ["#581C87", "#3B0764"],
    drawOverlay: `
      <g filter="url(#glow)">
        <ellipse cx="250" cy="68" rx="125" ry="42" fill="#C084FC" fill-opacity="0.25" stroke="#C084FC" stroke-width="4" stroke-dasharray="6 4"/>
        <path d="${BEAN_PATH}" fill="#10B981" fill-opacity="0.4" stroke="#34D399" stroke-width="2.5"/>
      </g>
    `
  },
  {
    id: "ShapeFactor4",
    bgGradient: ["#78350F", "#451A03"],
    drawOverlay: `
      <g filter="url(#glow)">
        <rect x="120" y="24" width="265" height="90" fill="#FBBF24" fill-opacity="0.15" stroke="#FBBF24" stroke-width="3" stroke-dasharray="4 3"/>
        <path d="${BEAN_PATH}" fill="#F59E0B" fill-opacity="0.45" stroke="#FCD34D" stroke-width="3"/>
      </g>
    `
  },
];

console.log("Generating 16 pure visual organic bean feature image cards (NO text, NO values)...");

features.forEach((f) => {
  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 140" width="100%" height="100%">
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
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#000000" flood-opacity="0.6"/>
    </filter>
  </defs>

  <!-- Studio Dark Background -->
  <rect width="500" height="140" fill="url(#bgGrad)" />
  
  <!-- Subtle Grid lines background -->
  <g opacity="0.07">
    <path d="M 0 28 H 500 M 0 56 H 500 M 0 84 H 500 M 0 112 H 500" stroke="#FFFFFF" stroke-width="1"/>
    <path d="M 83 0 V 140 M 166 0 V 140 M 250 0 V 140 M 333 0 V 140 M 416 0 V 140" stroke="#FFFFFF" stroke-width="1"/>
  </g>

  <!-- Base Smooth Realistic Organic Kidney Bean Shape with Drop Shadow -->
  <g filter="url(#dropShadow)">
    <path d="${BEAN_PATH}" fill="url(#beanRealistic)" stroke="#64748B" stroke-width="3" />
    <!-- Hilum/Eye mark -->
    <ellipse cx="205" cy="85" rx="9" ry="4" fill="#CBD5E1" stroke="#64748B" stroke-width="1" transform="rotate(-10 205 85)" />
  </g>

  <!-- Feature Measurement Computer Vision Layer (PURE VISUAL - ZERO TEXT) -->
  ${f.drawOverlay}
</svg>
  `.trim();

  const filePath = path.join(outputDir, `feature_${f.id}.svg`);
  fs.writeFileSync(filePath, svgContent, "utf8");
  console.log(`Saved pure visual graphic: ${filePath}`);
});

console.log("All 16 pure visual feature image cards generated successfully!");
