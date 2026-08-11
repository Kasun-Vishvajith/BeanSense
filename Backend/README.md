# Dry Bean Classifier - Deployment Bundle (7-Feature Version)

Cluster-aware MLP Neural Network for classifying dry bean variety from **7** morphological
measurements. The cluster (0/1/2) is derived automatically from these same 7 values - the
user never provides it.

## Files
- `dry_bean_deployment_bundle.joblib` - all fitted objects (cluster scaler, PCA, KMeans, MLP scaler, MLP model)
- `predict.py` - import `BeanClassifier` from this, point it at the .joblib file, call `.predict(...)`
- `feature_metadata.json` - min/max/mean/std per input feature, for building form validation/defaults
- `requirements.txt` - exact package versions used when this bundle was created

## How the pipeline works
1. Backend collects **7 raw measurements** from the user (see `feature_metadata.json` for names/ranges).
2. `predict.py` scales those 7 values and runs them through PCA + KMeans internally to derive a `cluster` (0, 1, or 2).
   The user never provides this - it's 100% automatic.
3. The 7 features + the one-hot encoded cluster are scaled again (MLP's own scaler) and fed to the MLP.
4. You get back `predicted_class`, `cluster`, and per-class `probabilities`.

## Quick start

```python
from predict import BeanClassifier

clf = BeanClassifier("dry_bean_deployment_bundle.joblib")

result = clf.predict({
    "Eccentricity": 0.549812, "ConvexArea": 28715, "Extent": 0.763923,
    "Solidity": 0.988856, "roundness": 0.958027, "ShapeFactor1": 0.007332,
    "ShapeFactor4": 0.998724,
})
print(result)
```

## Raw input features required (7, in any dict order)
['Eccentricity', 'ConvexArea', 'Extent', 'Solidity', 'roundness', 'ShapeFactor1', 'ShapeFactor4']

## Classes
['BARBUNYA', 'BOMBAY', 'CALI', 'DERMASON', 'HOROZ', 'SEKER', 'SIRA']

## Model
MLP Neural Network, retrained on the 7-feature + 7-feature-derived-cluster basis, using the
same tuned hyperparameters Optuna found in Notebook 6: {'alpha': 0.00246400357435213, 'learning_rate_init': 0.0007714847655185247, 'hidden_layer_sizes': (125,)}
Test set: Accuracy={acc:.4f}, F1-macro={f1m:.4f}
(For reference, the original 16-feature version scored Accuracy=0.9258, F1-macro=0.9368.)
