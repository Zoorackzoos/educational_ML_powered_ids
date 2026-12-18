import logging
import pandas as pd

logger = logging.getLogger(__name__)

class ValidationError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code

def read_upload(file_storage, max_rows: int, allowed_extensions: set[str]) -> pd.DataFrame:
    if file_storage is None or not file_storage.filename:
        raise ValidationError("No file uploaded. Send a file in the 'file' form field.")
    name = file_storage.filename
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in allowed_extensions:
        allowed = ", ".join(f".{e}" for e in sorted(allowed_extensions))
        raise ValidationError(f"Unsupported file type '.{ext}'. Allowed: {allowed}.", 415)
    try:
        if ext == "csv":
            df = pd.read_csv(file_storage.stream, nrows=max_rows + 1)
        else:
            df = pd.read_excel(file_storage.stream, engine="openpyxl")
    except Exception as exc:
        logger.warning("Could not parse upload %r: %s", name, exc)
        raise ValidationError(
            f"Could not read the file. Make sure it is a valid {ext.upper()} file."
        ) from exc
    if df.empty:
        raise ValidationError("The file contains no data rows.")
    if len(df) > max_rows:
        raise ValidationError(f"File has more than {max_rows:,} rows.", 413)
    return df

def validate_columns(columns, required: list[str]) -> None:
    cols = list(columns)
    missing = [c for c in required if c not in set(cols)]
    if missing:
        shown = ", ".join(missing[:10])
        more = f" (and {len(missing) - 10} more)" if len(missing) > 10 else ""
        raise ValidationError(f"Missing {len(missing)} required column(s): {shown}{more}.")
    seen, dupes = set(), set()
    for c in cols:
        if c in seen and c in set(required):
            dupes.add(c)
        seen.add(c)
    if dupes:
        raise ValidationError(f"Duplicate column(s) in file: {', '.join(sorted(dupes))}.")