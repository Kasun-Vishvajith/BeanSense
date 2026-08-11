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

    def _derive_cluster(self, x_raw_df: pd.DataFrame) -> np.ndarray:
        x_scaled = self.cluster_scaler.transform(x_raw_df[self.raw_feature_order])
        x_pca = self.cluster_pca.transform(x_scaled)
        return self.cluster_kmeans.predict(x_pca)

    def _build_model_input(self, x_raw_df: pd.DataFrame, cluster_labels: np.ndarray) -> pd.DataFrame:
        model_df = pd.DataFrame(index=x_raw_df.index)
        for col in self.model_feature_order:
            if col.startswith("cluster_"):
                cluster_id = int(col.split("_")[-1])
                model_df[col] = (cluster_labels == cluster_id).astype(int)
            else:
                model_df[col] = x_raw_df[col].values
        return model_df[self.model_feature_order]

    def predict(self, raw_features: dict) -> dict:
        """Single-row prediction. raw_features must contain exactly the 7 required features."""
        return self.predict_batch([raw_features])[0]

    def predict_batch(self, raw_features_list: list) -> list:
        """Batch prediction. raw_features_list is a list of dicts, each with the 7 required features."""
        missing_any = []
        for i, rf in enumerate(raw_features_list):
            missing = [f for f in self.raw_feature_order if f not in rf]
            if missing:
                missing_any.append((i, missing))
        if missing_any:
            raise ValueError(f"Missing required raw features: {missing_any}")

        x_raw = pd.DataFrame(raw_features_list)[self.raw_feature_order].astype(float)

        cluster_labels = self._derive_cluster(x_raw)
        x_model = self._build_model_input(x_raw, cluster_labels).astype(float)

        x_for_model = self.mlp_scaler.transform(x_model) if self.needs_scaling else x_model.values

        pred_idx = self.mlp_model.predict(x_for_model)
        proba = self.mlp_model.predict_proba(x_for_model) if hasattr(self.mlp_model, "predict_proba") else None

        results = []
        for i in range(len(raw_features_list)):
            idx = int(pred_idx[i])
            entry = {
                "predicted_class": self.class_names[idx],
                "cluster": int(cluster_labels[i]),
            }
            if proba is not None:
                entry["probabilities"] = {
                    cls: round(float(p), 4) for cls, p in zip(self.class_names, proba[i])
                }
            results.append(entry)
        return results
