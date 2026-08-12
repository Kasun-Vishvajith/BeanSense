import BeanVarietiesGrid from "@/components/BeanVarietiesGrid";

export const metadata = {
  title: "About Beans | BeanSense",
  description:
    "Explore the 7 dry bean varieties, real macro images, morphological specs, and computer vision features.",
};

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
  { name: "ShapeFactor1", used: true, desc: "MajorAxisLength / Area · captures relative elongation to scale" },
  { name: "ShapeFactor2", used: false, desc: "MinorAxisLength / Area · captures relative width to scale" },
  { name: "ShapeFactor3", used: false, desc: "Area / (MajorAxisLength × MinorAxisLength × π/4)" },
  { name: "ShapeFactor4", used: true, desc: "Area / (MajorAxisLength × MinorAxisLength) · rectangle fill ratio" },
];

export default function AboutBeansPage() {
  return (
    <div className="page about-beans-page">
      <div className="page-header">
        <h1>🫘 The Dry Bean Dataset & 7 Varieties</h1>
        <p>
          13,611 high-resolution images processed into 16 computer vision morphological features across 7 registered varieties
        </p>
      </div>

      {/* Dataset Summary Card */}
      <section className="glass-card" style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          📋 Dataset Overview
        </h2>
        <p style={{ color: "var(--gray-500)", marginBottom: "0.75rem" }}>
          The UCI Dry Bean Dataset was created by capturing high-resolution macro imagery of 7 registered Turkish dry bean cultivars.
          Advanced computer vision feature extraction algorithms measured <strong>16 geometric morphological features</strong> capturing precise shape, area, perimeter, and boundary contours.
        </p>
        <p style={{ color: "var(--gray-500)" }}>
          Following strict data cleaning, duplicate records were removed (reducing 13,611 raw samples to <strong>13,543 clean samples</strong>), split 80/20 into stratified training (10,834) and testing (2,709) datasets.
        </p>
      </section>

      {/* 7 Bean Varieties Grid Component */}
      <section style={{ marginBottom: "3rem" }}>
        <div className="section-header" style={{ marginTop: 0 }}>
          <h2>🌱 The 7 Registered Bean Varieties</h2>
          <p>Real high-resolution photographs, computer vision metric ranges, and culinary profiles</p>
        </div>

        <BeanVarietiesGrid />
      </section>

      {/* Feature Matrix Table */}
      <section>
        <div className="section-header">
          <h2>📊 All 16 Original Features</h2>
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
                    <td style={{ color: "var(--gray-500)" }}>{f.desc}</td>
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
