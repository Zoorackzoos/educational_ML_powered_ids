from flask import Blueprint, current_app, jsonify
from backend.services.model_loader import get_registry

main_bp = Blueprint("main", __name__)

@main_bp.get("/info")
def info():
    reg = get_registry()
    cfg = current_app.config
    return jsonify(
        models=[{"id": "random_forest", "predict_url": "/api/model2/predict"}],
        class_names=reg["class_names"],
        feature_count=len(reg["features"]),
        features=reg["features"],
        allowed_extensions=sorted(cfg["ALLOWED_EXTENSIONS"]),
        max_upload_mb=cfg["MAX_UPLOAD_MB"],
        max_rows=cfg["MAX_ROWS_PER_UPLOAD"],
    )