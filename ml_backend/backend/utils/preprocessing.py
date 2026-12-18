import numpy as np
import pandas as pd
from backend.utils.validation import ValidationError, validate_columns

def prepare_features(df: pd.DataFrame, features: list[str]):
    df = df.rename(columns=lambda c: str(c).strip())
    validate_columns(df.columns, features)
    numeric = df[features].apply(pd.to_numeric, errors="coerce")
    arr = numeric.to_numpy(dtype=np.float64)
    with np.errstate(over="ignore"):
        arr32 = arr.astype(np.float32)
    ok = np.isfinite(arr32).all(axis=1)
    if not ok.any():
        raise ValidationError(
            "No usable rows: every row has missing, non-numeric, or infinite values.", 422
        )
    return arr32[ok], np.flatnonzero(ok), np.flatnonzero(~ok)