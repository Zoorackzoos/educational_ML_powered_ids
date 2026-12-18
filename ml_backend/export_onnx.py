"""
One-time script: converts backend/models/random_forest.joblib into an ONNX file the
website can run in the browser (onnxruntime-web), then checks the two agree.

Run from the ml_backend folder (with the venv active):
    pip install skl2onnx onnx onnxruntime
    python export_onnx.py

Output: ../public/models/random_forest.onnx
        ../src/sub_web_pages/3_ML_observation_deck/modelFeatures.json (feature + class names)
Re-run this if the model is ever retrained.
"""
import json
import shutil
from pathlib import Path

import joblib
import numpy as np
import onnxruntime as ort
from skl2onnx import to_onnx

HERE = Path(__file__).resolve().parent
MODEL = HERE / "backend" / "models" / "random_forest.joblib"
FEATURES = HERE / "backend" / "models" / "artifacts" / "features.json"
OUT_DIR = HERE.parent / "public" / "models"
OUT = OUT_DIR / "random_forest.onnx"

rf = joblib.load(MODEL)
n = rf.n_features_in_
onx = to_onnx(
    rf,
    initial_types=None,
    X=np.zeros((1, n), dtype=np.float32),
    options={id(rf): {"zipmap": False}},
    target_opset={"": 17, "ai.onnx.ml": 3},
)
OUT_DIR.mkdir(parents=True, exist_ok=True)
OUT.write_bytes(onx.SerializeToString())
shutil.copy(
    FEATURES,
    HERE.parent / "src" / "sub_web_pages" / "3_ML_observation_deck" / "modelFeatures.json",
)
print(f"wrote {OUT} ({OUT.stat().st_size / 1e6:.1f} MB)")

# --- sanity check: same predictions as the original model? ---
rng = np.random.default_rng(0)
X = (rng.random((5000, n)) * rng.choice([1, 10, 1000, 1e6], size=n)).astype(np.float32)
sess = ort.InferenceSession(str(OUT))
labels, proba = sess.run(None, {sess.get_inputs()[0].name: X})
ref = rf.predict_proba(X)
print("max |proba difference|:", float(np.abs(proba - ref).max()))
print("label agreement:", float((labels == rf.predict(X)).mean()))
