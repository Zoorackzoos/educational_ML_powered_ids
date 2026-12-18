import uuid
from flask import Blueprint, current_app, jsonify, request
from backend.services import model2_service
from backend.utils.validation import read_upload

model2_bp = Blueprint("model2", __name__)

PREVIEW_ROWS = 100

@model2_bp.post("/predict")
def predict():
    cfg = current_app.config
    df = read_upload(request.files.get("file"), cfg["MAX_ROWS_PER_UPLOAD"], cfg["ALLOWED_EXTENSIONS"])
    summary, results = model2_service.predict(df, alert_limit=cfg["MAX_ALERTS_RETURNED"])
    result_file = f"random_forest_{uuid.uuid4().hex}.csv"
    results.to_csv(cfg["OUTPUT_DIR"] / result_file, index=False)
    summary["preview"] = results.head(PREVIEW_ROWS).to_dict(orient="records")
    summary["result_file"] = result_file
    return jsonify(summary)