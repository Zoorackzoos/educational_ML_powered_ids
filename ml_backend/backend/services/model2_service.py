import pandas as pd
from backend.services.model_loader import get_registry
from backend.utils.alerts import build_alerts
from backend.utils.preprocessing import prepare_features

MODEL_NAME = "random_forest"
DEFAULT_ALERT_LIMIT = 1000

def predict(df: pd.DataFrame, alert_limit: int = DEFAULT_ALERT_LIMIT):
    reg = get_registry()
    rf, class_names = reg["random_forest"], reg["class_names"]
    df = df.rename(columns=lambda c: str(c).strip())
    X, valid_pos, skipped_pos = prepare_features(df, reg["features"])
    proba = rf.predict_proba(X)
    best = proba.argmax(axis=1)
    labels = [class_names[int(rf.classes_[i])] for i in best]
    confidence = proba.max(axis=1)

    results = pd.DataFrame({
        "row": valid_pos + 1,
        "prediction": labels,
        "confidence": confidence.round(4),
    })

    alerts, total_alerts = build_alerts(df, valid_pos, labels, confidence, alert_limit)
    counts = results["prediction"].value_counts()
    summary = {
        "model": MODEL_NAME,
        "total_rows": int(len(df)),
        "scored_rows": int(len(results)),
        "skipped_rows": int(len(skipped_pos)),
        "skipped_row_numbers": [int(i) + 1 for i in skipped_pos[:20]],
        "class_counts": {name: int(counts.get(name, 0)) for name in class_names},
        "total_alerts": total_alerts,
        "alerts_truncated": total_alerts > len(alerts),
        "alerts": alerts,
    }
    return summary, results
