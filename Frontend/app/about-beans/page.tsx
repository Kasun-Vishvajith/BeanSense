export const metadata = {
  title: "About Beans — BeanSense",
  description:
    "Learn about the Dry Bean Dataset, the 7 bean varieties, and the 16 morphological features.",
};

const VARIETIES = [
  {
    name: "BARBUNYA",
    emoji: "🫘",
    tag: "Large & Speckled",
    desc: "A large, kidney-shaped bean with a speckled red-brown appearance. Widely popular in Mediterranean, Latin American, and Turkish culinary dishes.",
  },
  {
    name: "BOMBAY",
    emoji: "⚪",
    tag: "Extra Large & Plump",
    desc: "The largest variety — round, plump, and cream-colored. Known for its distinctively thick skin, rich buttery flavor, and meaty texture.",
  },
  {
    name: "CALI",
    emoji: "🥬",
    tag: "Large & Elongated",
    desc: "A large, elongated white bean with a smooth surface. Highly valued for remaining intact in hearty stews, soups, and cold salads.",
  },
  {
    name: "DERMASON",
    emoji: "🧆",
    tag: "Small & Round",
    desc: "A small, round white bean commonly used across Turkish cuisine. Represents one of the most widely cultivated commercial bean types in Turkey.",
  },
  {
    name: "HOROZ",
    emoji: "🐓",
    tag: "Medium & Curved",
    desc: "A medium-sized, elongated bean with a distinct curved shape. Named after its rooster-crest-like appearance ('Horoz' means rooster).",
  },
  {
    name: "SEKER",
    emoji: "🍬",
    tag: "Small & Sweet",
    desc: "A small, nearly spherical, light-colored bean with a mild, sweet flavor profile ('Şeker' means sugar in Turkish).",
  },
  {
    name: "SIRA",
    emoji: "🌾",
    tag: "Medium & Versatile",
    desc: "A medium, slightly elongated bean with moderate roundness. Exceptionally versatile in various traditional regional recipes.",
  },
];

const FEATURES = [
  { name: "Area", used: false, desc: "Total number of pixels within the bean boundary" },
  { name: "Perimeter", used: false, desc: "Length of the bean's boundary contour in pixels" },
  { name: "MajorAxisLength", used: false, desc: "Length of the longest line drawn through the bean" },
  { name: "MinorAxisLength", used: false, desc: "Length of the shortest line drawn through the bean" },
  { name: "AspectRatio", used: false, desc: "Ratio of MajorAxisLength to MinorAxisLength" },
  { name: "Eccentricity", used: true, desc: "Measure of elongation (0 = perfect circle, 1 = line segment)" },
  { name: "ConvexArea", used: true, desc: "Pixel count of the smallest convex polygon enclosing the bean" },
  { name: "EquivDiameter", used: false, desc: "Diameter of a circle with the exact same area as the bean" },
  { name: "Extent", used: true, desc: "Ratio of bean area to its bounding rectangle area" },
  { name: "Solidity", used: true, desc: "Ratio of bean area to its convex hull area (ConvexArea)" },
  { name: "roundness", used: true, desc: "Circularity index computed as (4π × Area) / Perimeter²" },
  { name: "Compactness", used: false, desc: "Alternative circularity measure (EquivDiameter / MajorAxisLength)" },
  { name: "ShapeFactor1", used: true, desc: "MajorAxisLength / Area — captures relative elongation to scale" },
  { name: "ShapeFactor2", used: false, desc: "MinorAxisLength / Area — captures relative width to scale" },
  { name: "ShapeFactor3", used: false, desc: "Area / (MajorAxisLength × MinorAxisLength × π/4)" },
  { name: "ShapeFactor4", used: true, desc: "Area / (MajorAxisLength × MinorAxisLength) — rectangle fill ratio" },
];

export default function AboutBeansPage() {
  return (
    <div className="page about-beans-page">
      <div className="page-header">
        <h1>The Dry Bean Dataset</h1>
        <p>
          13,611 high-resolution images processed into 16 computer vision morphological features
        </p>
      </div>

      {/* Dataset Summary Card */}
      <section className="glass-card" style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Dataset Overview
        </h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "0.75rem" }}>
          The dataset was created by registering high-resolution images of 7 registered dry bean varieties with a high-resolution camera.
          Image processing techniques were applied to extract <strong>16 geometric morphological features</strong> describing size, shape, and boundary contours.
        </p>
        <p style={{ color: "var(--text-muted)" }}>
          Following standard data preparation, duplicate rows were removed (reducing 13,611 to <strong>13,543 clean samples</strong>), split 80/20 into stratified training (10,834) and testing (2,709) datasets.
        </p>
      </section>

      {/* 7 Bean Varieties Grid */}
      <section style={{ marginBottom: "3rem" }}>
        <div className="section-header" style={{ marginTop: 0 }}>
          <h2>The 7 Bean Varieties</h2>
          <p>Morphological and culinary profiles</p>
        </div>

        <div className="beans-grid">
          {VARIETIES.map((v) => (
            <div key={v.name} className="glass-card glass-card-interactive bean-card">
              <div className="bean-card-header">
                <span className="bean-name">
                  {v.emoji} {v.name}
                </span>
                <span className="bean-tag">{v.tag}</span>
              </div>
              <p className="bean-desc-text">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Matrix Table */}
      <section>
        <div className="section-header">
          <h2>All 16 Original Features</h2>
          <p>
            7 features were selected for deployment (marked ✅); 9 were dropped due to multicollinearity (VIF &gt; 10).
          </p>
        </div>

        <div className="glass-card table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Feature Name</th>
                  <th>Deployment Status</th>
                  <th>Morphological Description</th>
                </tr>
              </thead>
              <tbody>
                {FEATURES.map((f) => (
                  <tr key={f.name} className={f.used ? "highlighted" : ""}>
                    <td>
                      <strong>{f.name}</strong>
                    </td>
                    <td>
                      {f.used ? (
                        <span className="status-badge used">✅ Deployed</span>
                      ) : (
                        <span className="status-badge dropped">❌ Dropped (VIF)</span>
                      )}
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>{f.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
