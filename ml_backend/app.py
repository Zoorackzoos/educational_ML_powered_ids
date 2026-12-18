import importlib
import logging
import os
from logging.handlers import RotatingFileHandler

from flask import Flask, jsonify, request
from werkzeug.exceptions import HTTPException

from backend.services.model_loader import load_models
from backend.utils.validation import ValidationError
from config import get_config

logger = logging.getLogger(__name__)
BLUEPRINTS = [
    ("backend.routes.main_routes", "main_bp", "/api"),
    ("backend.routes.model2_routes", "model2_bp", "/api/model2"),
]


def configure_logging(app: Flask) -> None:
    level = getattr(logging, str(app.config["LOG_LEVEL"]).upper(), logging.INFO)
    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)s | %(name)s | %(message)s"
    )

    file_handler = RotatingFileHandler(
        app.config["LOG_FILE"],
        maxBytes=app.config["LOG_MAX_BYTES"],
        backupCount=app.config["LOG_BACKUP_COUNT"],
        encoding="utf-8",
    )
    file_handler.setFormatter(formatter)

    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)

    root = logging.getLogger()
    root.setLevel(level)
    root.handlers.clear()
    root.addHandler(file_handler)
    root.addHandler(console_handler)


def register_blueprints(app: Flask) -> None:
    for module_path, attr, prefix in BLUEPRINTS:
        module = importlib.import_module(module_path)
        app.register_blueprint(getattr(module, attr), url_prefix=prefix)
        logger.info("Registered blueprint %s at %s", attr, prefix)


def register_health_route(app: Flask) -> None:
    # The React/Vite app in the repo root is the frontend now; Flask only serves the API.

    @app.get("/health")
    def health():
        return jsonify(status="ok")


def register_error_handlers(app: Flask) -> None:
    def _wants_json() -> bool:
        return request.path.startswith("/api") or request.path == "/health"

    @app.errorhandler(ValidationError)
    def validation_error(err: ValidationError):
        return jsonify(error=err.message), err.status_code

    @app.errorhandler(413)
    def too_large(err):
        limit = app.config["MAX_UPLOAD_MB"]
        return jsonify(error=f"File too large. Maximum size is {limit} MB."), 413

    @app.errorhandler(HTTPException)
    def http_error(err: HTTPException):
        if _wants_json():
            return jsonify(error=err.name, message=err.description), err.code or 500
        return err.get_response()

    @app.errorhandler(Exception)
    def unhandled(err: Exception):
        logger.exception("Unhandled exception")
        if _wants_json():
            return jsonify(error="Internal Server Error"), 500
        return "Internal Server Error", 500


def create_app(config_name: str | None = None) -> Flask:
    cfg = get_config(config_name)
    cfg.init_dirs()

    app = Flask(__name__, static_folder=None)
    app.config.from_object(cfg)

    configure_logging(app)

    if app.config["CORS_ORIGINS"]:
        from flask_cors import CORS

        CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    load_models(app)
    register_health_route(app)
    register_blueprints(app)
    register_error_handlers(app)

    logger.info("IDS app created (config=%s)", cfg.__name__)
    return app


if __name__ == "__main__":
    flask_app = create_app()
    flask_app.run(
        host=os.getenv("HOST", "127.0.0.1"),
        port=int(os.getenv("PORT", "5000")),
        debug=flask_app.config["DEBUG"],
    )
