import BeanVarietiesGrid from "@/components/BeanVarietiesGrid";
import FeatureCardsGrid from "@/components/FeatureCardsGrid";
import { Layers, FileText, Sprout, BarChart3 } from "lucide-react";

export const metadata = {
  title: "About Beans | BeanSense",
  description:
    "Explore the 7 dry bean varieties, real macro images, 16 morphological feature tiles, vector diagrams, and LaTeX formulas.",
};

export default function AboutBeansPage() {
  return (
    <div className="page about-beans-page">
      <div className="page-header">
        <h1 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
          <Layers className="w-8 h-8 text-emerald-500" />
          The Dry Bean Dataset & 16 Features
        </h1>
        <p>
          13,611 high-resolution images processed into 16 computer vision morphological features across 7 registered varieties
        </p>
      </div>

      {/* Dataset Summary Card */}
      <section className="glass-card" style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <FileText className="w-6 h-6 text-blue-500" />
          Dataset Overview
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
      <section style={{ marginBottom: "3.5rem" }}>
        <div className="section-header" style={{ marginTop: 0 }}>
          <h2>
            <Sprout className="w-6 h-6 text-emerald-500 inline mr-2" />
            The 7 Registered Bean Varieties
          </h2>
          <p>Real high-resolution photographs, computer vision metric ranges, and culinary profiles</p>
        </div>

        <BeanVarietiesGrid />
      </section>

      {/* 16 Morphological Feature Cards Section */}
      <section>
        <div className="section-header">
          <h2>
            <BarChart3 className="w-6 h-6 text-indigo-500 inline mr-2" />
            16 Computer Vision Morphological Features
          </h2>
          <p>
            Categorized into 6 Primary Raw Measurements &amp; 10 Derived Geometric Features. 7 features were selected for deployment; 9 were dropped due to VIF collinearity (VIF &gt; 10).
          </p>
        </div>

        <FeatureCardsGrid />
      </section>
    </div>
  );
}

