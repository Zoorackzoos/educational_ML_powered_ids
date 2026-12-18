import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-me")
    DEBUG = False
    TESTING = False

    BASE_DIR = BASE_DIR
    MODELS_DIR = BASE_DIR / "backend" / "models"
    ARTIFACTS_DIR = MODELS_DIR / "artifacts"
    INPUT_DIR = BASE_DIR / "data" / "input"
    OUTPUT_DIR = BASE_DIR / "data" / "output"
    LOG_DIR = BASE_DIR / "logs"
    LOG_FILE = LOG_DIR / "app.log"

    MODEL2_PATH = MODELS_DIR / os.getenv("MODEL2_FILE", "random_forest.joblib")
    FEATURES_PATH = ARTIFACTS_DIR / "features.json"

    ALLOWED_EXTENSIONS = {"csv", "xlsx"}
    MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "50"))
    MAX_CONTENT_LENGTH = MAX_UPLOAD_MB * 1024 * 1024  
    MAX_ROWS_PER_UPLOAD = int(os.getenv("MAX_ROWS_PER_UPLOAD", "100000"))
    MAX_ALERTS_RETURNED = int(os.getenv("MAX_ALERTS_RETURNED", "1000"))

    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
    LOG_MAX_BYTES = 5 * 1024 * 1024
    LOG_BACKUP_COUNT = 3

    CORS_ORIGINS = [
        o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()
    ]

    @classmethod
    def init_dirs(cls) -> None:
        for path in (cls.INPUT_DIR, cls.OUTPUT_DIR, cls.LOG_DIR, cls.ARTIFACTS_DIR):
            path.mkdir(parents=True, exist_ok=True)


class DevelopmentConfig(Config):
    DEBUG = True
    LOG_LEVEL = os.getenv("LOG_LEVEL", "DEBUG")


class TestingConfig(Config):
    TESTING = True
    DEBUG = True
    MAX_ROWS_PER_UPLOAD = 1000


class ProductionConfig(Config):
    DEBUG = False

    @classmethod
    def validate(cls) -> None:
        if cls.SECRET_KEY == "dev-only-change-me":
            raise RuntimeError("SECRET_KEY must be set in production.")


_CONFIGS = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(name: str | None = None) -> type[Config]:
    env = (name or os.getenv("FLASK_ENV", "development")).lower()
    cfg = _CONFIGS.get(env, DevelopmentConfig)
    if hasattr(cfg, "validate"):
        cfg.validate()
    return cfg
