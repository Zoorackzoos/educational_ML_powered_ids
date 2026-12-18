import json
import logging
import joblib
from flask import Flask, current_app

logger = logging.getLogger(__name__)

EXT_KEY = "ids_models"

class ModelLoadError(RuntimeError):
    pass

def load_models(app: Flask) -> None:
    cfg = app.config
    features_path, model_path = cfg["FEATURES_PATH"], cfg["MODEL2_PATH"]
    for path in (features_path, model_path):
        if not path.exists():
            raise ModelLoadError(f"Required file not found: {path}")
    meta = json.loads(features_path.read_text(encoding="utf-8"))
    features, class_names = meta["features"], meta["class_names"]
    rf = joblib.load(model_path)
    if rf.n_features_in_ != len(features):
        raise ModelLoadError(
            f"Model expects {rf.n_features_in_} features but features.json lists {len(features)}."
        )
    if list(rf.classes_) != list(range(len(class_names))):
        raise ModelLoadError(
            f"Model classes {list(rf.classes_)} do not match class names {class_names}."
        )
    app.extensions[EXT_KEY] = {
        "random_forest": rf,
        "features": features,
        "class_names": class_names,
    }
    logger.info("Loaded random forest (%d features, classes=%s)", len(features), class_names)

def get_registry() -> dict:
    return current_app.extensions[EXT_KEY]