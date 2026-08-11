"""
predict.py
Standalone inference module for the Dry Bean cluster-aware MLP classifier.
No notebook / training code required - just this file + the .joblib bundle.

This version derives the cluster from ONLY the 7 model input features
(no extra "clustering-only" features needed) - the user supplies exactly
the same 7 values the MLP itself uses.

Usage
-----
from predict import BeanClassifier

clf = BeanClassifier("dry_bean_deployment_bundle.joblib")

result = clf.predict({
    "Eccentricity": 0.549812, "ConvexArea": 28715, "Extent": 0.763923,
    "Solidity": 0.988856, "roundness": 0.958027, "ShapeFactor1": 0.007332,
    "ShapeFactor4": 0.998724,
})
print(result)
# {'predicted_class': 'SEKER', 'cluster': 0, 'probabilities': {...}}

Notes
-----
- Exactly 7 raw features are required - the same 7 the model was trained on.
- Do NOT pass "cluster" yourself - it is derived automatically inside predict()/predict_batch(),
  using a KMeans pipeline fit on these same 7 features (not the full 16-feature pipeline from
  earlier notebooks).
"""

import joblib
import numpy as np
import pandas as pd


class BeanClassifier:
    def __init__(self, bundle_path: str = "dry_bean_deployment_bundle.joblib"):
        self.bundle = joblib.load(bundle_path)
        self.raw_feature_order = self.bundle["raw_feature_order"]          # the 7 inputs
        self.model_feature_order = self.bundle["model_feature_order"]      # 7 + cluster dummies
        self.cluster_scaler = self.bundle["cluster_scaler"]
        self.cluster_pca = self.bundle["cluster_pca"]
        self.cluster_kmeans = self.bundle["cluster_kmeans"]
        self.mlp_scaler = self.bundle["mlp_scaler"]
        self.mlp_model = self.bundle["mlp_model"]
        self.needs_scaling = self.bundle["needs_scaling"]
        self.class_names = list(self.bundle["class_names"])

    def _compute_16_features_from_dict(self, rf: dict) -> dict:
        """Computes all 16 features from either 6 raw inputs or 7 derived inputs."""
        # Case A: 6 raw inputs provided (Area, Perimeter, MajorAxisLength, MinorAxisLength, ConvexArea, BoundingBoxArea / Extent)
        if "Area" in rf and "Perimeter" in rf and "MajorAxisLength" in rf and "MinorAxisLength" in rf and "ConvexArea" in rf:
            area = float(rf["Area"])
            perim = float(rf["Perimeter"])
            major = float(rf["MajorAxisLength"])
            minor = float(rf["MinorAxisLength"])
            convex = float(rf["ConvexArea"])
            
            if "Extent" in rf:
                ext = float(rf["Extent"])
            elif "BoundingBoxArea" in rf and float(rf["BoundingBoxArea"]) > 0:
                ext = area / float(rf["BoundingBoxArea"])
            else:
                ext = 0.70
                
            aspect = major / max(minor, 1e-6)
            ecc = np.sqrt(max(1.0 - (minor / max(major, 1e-6))**2, 0.0))
            equiv = np.sqrt(max(4.0 * area / np.pi, 0.0))
            solidity = area / max(convex, 1e-6)
            rnd = (4.0 * np.pi * area) / max(perim**2, 1e-6)
            compact = equiv / max(major, 1e-6)
            sf1 = major / max(area, 1e-6)
            sf2 = minor / max(area, 1e-6)
            sf3 = compact**2
            sf4 = (4.0 * area) / max(np.pi * major * minor, 1e-6)
            
            return {
                "Area": area, "Perimeter": perim, "MajorAxisLength": major, "MinorAxisLength": minor,
                "AspectRation": aspect, "Eccentricity": ecc, "ConvexArea": convex, "EquivDiameter": equiv,
                "Extent": ext, "Solidity": solidity, "roundness": rnd, "Compactness": compact,
                "ShapeFactor1": sf1, "ShapeFactor2": sf2, "ShapeFactor3": sf3, "ShapeFactor4": sf4
            }

        # Case B: 7 derived inputs provided
        if "Eccentricity" in rf and "ConvexArea" in rf and "Solidity" in rf and "roundness" in rf and "ShapeFactor1" in rf and "ShapeFactor4" in rf:
            ecc = float(rf["Eccentricity"])
            c_area = float(rf["ConvexArea"])
            ext = float(rf.get("Extent", 0.70))
            sol = float(rf["Solidity"])
            rnd = float(rf["roundness"])
            sf1 = float(rf["ShapeFactor1"])
            sf4 = float(rf["ShapeFactor4"])

            area = sol * c_area
            perim = np.sqrt(max((4 * np.pi * area) / max(rnd, 1e-6), 0.0))
            major = sf1 * area
            minor = major * np.sqrt(max(1.0 - min(ecc, 0.9999)**2, 0.0))
            aspect = major / max(minor, 1e-6)
            equiv = np.sqrt(max(4 * area / np.pi, 0.0))
            compact = equiv / max(major, 1e-6)
            sf2 = minor / max(area, 1e-6)
            sf3 = compact**2

            return {
                "Area": area, "Perimeter": perim, "MajorAxisLength": major, "MinorAxisLength": minor,
                "AspectRation": aspect, "Eccentricity": ecc, "ConvexArea": c_area, "EquivDiameter": equiv,
                "Extent": ext, "Solidity": sol, "roundness": rnd, "Compactness": compact,
                "ShapeFactor1": sf1, "ShapeFactor2": sf2, "ShapeFactor3": sf3, "ShapeFactor4": sf4
            }

        raise ValueError("Inputs must contain either 6 basic raw measurements (Area, Perimeter, MajorAxisLength, MinorAxisLength, ConvexArea, BoundingBoxArea/Extent) or the 7 shape factor inputs.")

    def predict(self, raw_features: dict) -> dict:
        """Single-row prediction."""
        return self.predict_batch([raw_features])[0]

    def predict_batch(self, raw_features_list: list) -> list:
        """Batch prediction."""
        list_16_dicts = [self._compute_16_features_from_dict(rf) for rf in raw_features_list]
        features_16_order = self.bundle.get("features_16", [
            'Area', 'Perimeter', 'MajorAxisLength', 'MinorAxisLength', 'AspectRation',
            'Eccentricity', 'ConvexArea', 'EquivDiameter', 'Extent', 'Solidity',
            'roundness', 'Compactness', 'ShapeFactor1', 'ShapeFactor2', 'ShapeFactor3', 'ShapeFactor4'
        ])
        
        df16 = pd.DataFrame(list_16_dicts)[features_16_order].astype(float)

        # 1. Derive 16-feature K-Means cluster ID
        x16_scaled = self.cluster_scaler.transform(df16)
        x16_pca = self.cluster_pca.transform(x16_scaled)
        cluster_labels = self.cluster_kmeans.predict(x16_pca)

        # 2. Prepare 7 features + 3 one-hot cluster features for MLP
        features_7_order = self.raw_feature_order
        df7 = df16[features_7_order].copy()
        
        for cluster_id in range(3):
            df7[f"cluster_{cluster_id}"] = (cluster_labels == cluster_id).astype(int)

        df7_for_model = df7[self.model_feature_order].astype(float)
        x_for_model = self.mlp_scaler.transform(df7_for_model) if self.needs_scaling else df7_for_model.values

        # 3. Predict class & probabilities
        pred_idx = self.mlp_model.predict(x_for_model)
        proba = self.mlp_model.predict_proba(x_for_model) if hasattr(self.mlp_model, "predict_proba") else None

        results = []
        for i in range(len(raw_features_list)):
            pred_val = pred_idx[i]
            if isinstance(pred_val, (str, np.str_)):
                pred_class = str(pred_val)
            else:
                pred_class = self.class_names[int(pred_val)]

            all_17_vars = list_16_dicts[i].copy()
            all_17_vars["Cluster"] = int(cluster_labels[i])

            entry = {
                "predicted_class": pred_class,
                "cluster": int(cluster_labels[i]),
                "all_features": all_17_vars
            }
            if proba is not None:
                entry["probabilities"] = {
                    cls: round(float(p), 4) for cls, p in zip(self.class_names, proba[i])
                }
            results.append(entry)
        return results
