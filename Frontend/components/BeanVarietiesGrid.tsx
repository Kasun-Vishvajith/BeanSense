"use client";

import { useState } from "react";
import { CookingPot, Sparkles } from "lucide-react";

export interface BeanVariety {
  name: string;
  tag: string;
  clusterId: 0 | 1 | 2;
  groupBeans: string;
  image: string;
  desc: string;
  specs: {
    areaRange: string;
    shape: string;
    roundness: string;
    colorPattern: string;
  };
  culinary: string;
}

export const VARIETIES: BeanVariety[] = [
  {
    name: "BARBUNYA",
    tag: "Large & Speckled",
    clusterId: 0,
    groupBeans: "Barbunya, Cali, Horoz",
    image: "/beans/barbunya.png",
    desc: "A large, kidney-shaped bean characterized by its eye-catching speckled red-brown mottling over a pale cream background.",
    specs: {
      areaRange: "~60,000 – 85,000 px²",
      shape: "Elongated Kidney",
      roundness: "0.72 – 0.78 (Moderate)",
      colorPattern: "Red-Brown Speckled on Cream",
    },
    culinary: "Classic ingredient for Turkish Barbunya Pilaki (stewed in olive oil, tomato, garlic, and carrots). Holds shape beautifully in warm or cold salads.",
  },
  {
    name: "BOMBAY",
    tag: "Extra Large & Plump",
    clusterId: 2,
    groupBeans: "Bombay",
    image: "/beans/bombay.png",
    desc: "The largest of all 7 varieties with an exceptionally broad, plump contour. Features a thick skin, rich buttery texture, and meaty mouthfeel.",
    specs: {
      areaRange: "~140,000 – 200,000 px²",
      shape: "Plump & Broad Oval",
      roundness: "0.80 – 0.86 (High)",
      colorPattern: "Solid Porcelain White",
    },
    culinary: "Known globally as Giant White Butter Bean or Gigantes. Ideal for rich oven-baked casserole dishes, Mediterranean stews, and gourmet salads.",
  },
  {
    name: "CALI",
    tag: "Large & Elongated",
    clusterId: 0,
    groupBeans: "Barbunya, Cali, Horoz",
    image: "/beans/cali.png",
    desc: "A large white kidney bean with a distinctly smooth, elongated major axis. Known for maintaining firm structural integrity under prolonged simmer times.",
    specs: {
      areaRange: "~65,000 – 90,000 px²",
      shape: "Long & Straight Kidney",
      roundness: "0.68 – 0.74 (Low/Elongated)",
      colorPattern: "Smooth Bright White",
    },
    culinary: "Cannellini-style bean perfect for hearty vegetable soups (Minestrone), Tuscan bean purées, pasta e fagioli, and cold marinated salads.",
  },
  {
    name: "DERMASON",
    tag: "Small & Flat-Round",
    clusterId: 1,
    groupBeans: "Dermason, Seker, Sira",
    image: "/beans/dermason.png",
    desc: "A small-to-medium flat-sided white bean representing the highest commercial volume in Turkey. Extremely uniform in shape with rapid cooking properties.",
    specs: {
      areaRange: "~28,000 – 40,000 px²",
      shape: "Flat-Sided Oval",
      roundness: "0.82 – 0.87 (High)",
      colorPattern: "Matte Ivory White",
    },
    culinary: "The signature bean for authentic Turkish Kuru Fasulye (national bean stew). Starch releases naturally during cooking to create a thick, velvety gravy.",
  },
  {
    name: "HOROZ",
    tag: "Medium & Curved",
    clusterId: 0,
    groupBeans: "Barbunya, Cali, Horoz",
    image: "/beans/horoz.png",
    desc: "A medium-sized elongated bean featuring a distinctive crescent-like curve along its minor axis. Named 'Horoz' (rooster) due to its rooster-crest profile.",
    specs: {
      areaRange: "~48,000 – 62,000 px²",
      shape: "Curved Crescent / Arch",
      roundness: "0.65 – 0.72 (High Eccentricity)",
      colorPattern: "Clean Matte White",
    },
    culinary: "Highly favored for Mediterranean Piyaz (Turkish bean salad with red onions, parsley, and sumac). Its distinct shape adds striking visual appeal.",
  },
  {
    name: "SEKER",
    tag: "Small & Spherical",
    clusterId: 1,
    groupBeans: "Dermason, Seker, Sira",
    image: "/beans/seker.png",
    desc: "A small, near-spherical white bean named 'Şeker' (sugar) for its delicate, naturally sweet flavor profile and thin, tender outer skin.",
    specs: {
      areaRange: "~34,000 – 45,000 px²",
      shape: "Near-Perfect Sphere",
      roundness: "0.88 – 0.93 (Highest)",
      colorPattern: "Soft Glossy Ivory",
    },
    culinary: "Cooks very quickly with a light, silky texture. Excellent for delicate side dishes, bean purées, summer salads, and mild vegetable soups.",
  },
  {
    name: "SIRA",
    tag: "Medium & Versatile",
    clusterId: 1,
    groupBeans: "Dermason, Seker, Sira",
    image: "/beans/sira.png",
    desc: "A versatile medium white bean with balanced morphological dimensions. Serves as the everyday staple workhorse bean across regional home kitchens.",
    specs: {
      areaRange: "~40,000 – 52,000 px²",
      shape: "Balanced Compact Oval",
      roundness: "0.78 – 0.84 (Balanced)",
      colorPattern: "Smooth Off-White",
    },
    culinary: "All-purpose staple bean ideal for daily cooking, traditional stews, bean dips, and slow-cooked casserole pots. Readily absorbs herbs and seasonings.",
  },
];

export default function BeanVarietiesGrid() {
  const [filter, setFilter] = useState<"all" | 0 | 1 | 2>("all");

  const filtered = filter === "all" ? VARIETIES : VARIETIES.filter((v) => v.clusterId === filter);

  return (
    <div>
      {/* Interactive Variety Group Filter Bar */}
      <div className="bean-filter-bar">
        <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--gray-500)", marginRight: "0.5rem" }}>
          Filter Variety Group:
        </span>
        <button
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All 7 Varieties
        </button>
        <button
          className={`filter-btn ${filter === 0 ? "active" : ""}`}
          onClick={() => setFilter(0)}
        >
          Barbunya, Cali, Horoz
        </button>
        <button
          className={`filter-btn ${filter === 1 ? "active" : ""}`}
          onClick={() => setFilter(1)}
        >
          Dermason, Seker, Sira
        </button>
        <button
          className={`filter-btn ${filter === 2 ? "active" : ""}`}
          onClick={() => setFilter(2)}
        >
          Bombay
        </button>
      </div>

      {/* Grid of Bean Cards */}
      <div className="beans-grid">
        {filtered.map((v) => (
          <div key={v.name} className="bean-card">
            <div className="bean-card-img-wrapper">
              <img src={v.image} alt={v.name} className="bean-card-img" />
              <span className="bean-img-overlay-tag">{v.specs.shape}</span>
            </div>

            <div className="bean-card-body">
              <div className="bean-card-header">
                <span className="bean-name" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                  {v.name}
                </span>
                <span className="bean-tag">{v.tag}</span>
              </div>

              <p className="bean-desc-text">{v.desc}</p>

              <div className="bean-specs-grid">
                <div className="bean-spec-item">
                  <span className="bean-spec-label">Roundness</span>
                  <span className="bean-spec-value">{v.specs.roundness}</span>
                </div>
                <div className="bean-spec-item">
                  <span className="bean-spec-label">Color / Pattern</span>
                  <span className="bean-spec-value">{v.specs.colorPattern}</span>
                </div>
              </div>

              <div className="bean-culinary-box" style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
                <CookingPot className="w-4 h-4 text-amber-500 flex-shrink-0" style={{ marginTop: "3px" }} />
                <div>
                  <strong>Primary Culinary Use:</strong> {v.culinary}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
