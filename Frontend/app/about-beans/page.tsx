import { CircleDot, CheckCircle2, XCircle } from "lucide-react";

export const metadata = {
  title: "About Beans — BeanSense",
  description:
    "Learn about the UCI Dry Bean Dataset, the 7 bean varieties, and the 16 morphological features.",
};

const VARIETIES = [
  {
    name: "BARBUNYA",
    tag: "Large & Speckled",
    desc: "A large, kidney-shaped bean with a speckled red-brown appearance. Widely popular in Mediterranean, Latin American, and Turkish culinary dishes.",
  },
  {
    name: "BOMBAY",
    tag: "Extra Large & Plump",
    desc: "The largest variety — round, plump, and cream-colored. Known for its distinctively thick skin, rich buttery flavor, and meaty texture.",
  },
  {
    name: "CALI",
    tag: "Large & Elongated",
    desc: "A large, elongated white bean with a smooth surface. Highly valued for remaining intact in hearty stews, soups, and cold salads.",
  },
  {
    name: "DERMASON",
    tag: "Small & Round",
    desc: "A small, round white bean commonly used across Turkish cuisine. Represents one of the most widely cultivated commercial bean types in Turkey.",
  },
  {
    name: "HOROZ",
    tag: "Medium & Curved",
    desc: "A medium-sized, elongated bean with a distinct curved shape. Named after its rooster-crest-like appearance ('Horoz' means rooster).",
  },
  {
    name: "SEKER",
    tag: "Small & Sweet",
    desc: "A small, nearly spherical, light-colored bean with a mild, sweet flavor profile ('Şeker' means sugar in Turkish).",
  },
  {
    name: "SIRA",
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
    <div className="space-y-12">
      {/* Header */}
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <div className="section-badge">Dataset Domain Analysis</div>
        <h1 className="font-display text-4xl sm:text-5xl font-normal text-slate-900 tracking-tight">
          The UCI Dry Bean Dataset
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
          13,611 high-resolution images processed into 16 computer vision morphological features across 7 registered dry bean varieties.
        </p>
      </div>

      {/* Dataset Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <span className="section-badge">Overview</span>
        <h2 className="font-display text-2xl font-normal text-slate-900">
          Dataset Construction &amp; Cleansing
        </h2>
        <p className="text-slate-600 text-sm leading-relaxed">
          The dataset was created by registering high-resolution photos of 7 registered dry bean varieties with a high-resolution camera. Image processing techniques extracted <strong>16 geometric morphological features</strong> capturing size, shape, and boundary contours.
        </p>
        <p className="text-slate-600 text-sm leading-relaxed">
          Following standard data hygiene, duplicate rows were removed (reducing 13,611 to <strong>13,543 clean samples</strong>) and split 80/20 into stratified training (10,834) and testing (2,709) datasets.
        </p>
      </div>

      {/* 7 Bean Varieties Grid */}
      <div className="space-y-6">
        <div>
          <span className="section-badge mb-1">Target Taxonomy</span>
          <h2 className="font-display text-3xl font-normal text-slate-900 mt-1">
            The 7 Dry Bean Varieties
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {VARIETIES.map((v) => (
            <div
              key={v.name}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm card-hover-lift space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0052FF] to-[#4D7CFF] flex items-center justify-center text-white shadow-sm">
                    <CircleDot className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-display text-xl font-normal text-slate-900">
                    {v.name}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-bold text-[#0052FF] bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                  {v.tag}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {v.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Matrix Table */}
      <div className="space-y-6">
        <div>
          <span className="section-badge mb-1">Computer Vision Features</span>
          <h2 className="font-display text-3xl font-normal text-slate-900 mt-1">
            All 16 Morphological Features
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            7 features were selected for deployment; 9 were dropped due to high multicollinearity (VIF &gt; 10).
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">Feature Name</th>
                  <th className="py-3 px-4 font-semibold">Deployment Status</th>
                  <th className="py-3 px-4 font-semibold">Morphological Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FEATURES.map((f) => (
                  <tr
                    key={f.name}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      f.used ? "bg-blue-50/30" : ""
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {f.name}
                    </td>
                    <td className="py-3 px-4">
                      {f.used ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Deployed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">
                          <XCircle className="w-3 h-3 text-slate-400" />
                          <span>Dropped (VIF)</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-sans text-xs">
                      {f.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
