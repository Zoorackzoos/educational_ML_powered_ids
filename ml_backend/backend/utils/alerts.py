import numpy as np
import pandas as pd

NORMAL_CLASS = "Normal"

FIELD_ALIASES = {
    "timestamp": ["timestamp"],
    "protocol": ["protocol"],
    "source_ip": ["source ip", "src ip"],
    "source_port": ["source port", "src port"],
    "destination_ip": ["destination ip", "dst ip"],
    "destination_port": ["destination port", "dst port"],
}

def _clean(value):
    if value is None or pd.isna(value):
        return None
    if isinstance(value, (bool, np.bool_)):
        return bool(value)
    if isinstance(value, (int, np.integer)):
        return int(value)
    if isinstance(value, (float, np.floating)):
        return int(value) if float(value).is_integer() else float(value)
    text = str(value).strip()
    return text or None

def _find_columns(df: pd.DataFrame) -> dict:
    lookup = {str(c).strip().lower(): c for c in df.columns}
    return {
        field: next((lookup[a] for a in aliases if a in lookup), None)
        for field, aliases in FIELD_ALIASES.items()
    }

def build_alerts(df, valid_pos, labels, confidences, limit):
    labels = np.asarray(labels)
    alert_idx = np.flatnonzero(labels != NORMAL_CLASS)
    total = int(len(alert_idx))
    shown = alert_idx[:limit]
    positions = np.asarray(valid_pos)[shown]
    columns = {}
    for field, col in _find_columns(df).items():
        if col is None:
            columns[field] = [None] * len(shown)
            continue
        series = df[col]
        if isinstance(series, pd.DataFrame):
            series = series.iloc[:, 0]
        columns[field] = [_clean(v) for v in series.iloc[positions]]
    alerts = []
    for k, i in enumerate(shown):
        record = {
            "row": int(positions[k]) + 1,
            "event_type": str(labels[i]),
            "confidence": round(float(confidences[i]), 4),
        }
        record.update({field: values[k] for field, values in columns.items()})
        alerts.append(record)
    return alerts, total