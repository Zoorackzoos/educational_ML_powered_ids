import io

import numpy as np
import pandas as pd
import pytest

from app import create_app
from backend.services.model_loader import get_registry


@pytest.fixture(scope="session")
def app(tmp_path_factory):
    app = create_app("testing")
    app.config["OUTPUT_DIR"] = tmp_path_factory.mktemp("output")
    return app


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture(scope="session")
def features(app):
    with app.app_context():
        return get_registry()["features"]


@pytest.fixture(scope="session")
def class_names(app):
    with app.app_context():
        return get_registry()["class_names"]


@pytest.fixture
def make_df(features):
    def _make(n=20, seed=0):
        rng = np.random.default_rng(seed)
        return pd.DataFrame(rng.random((n, len(features))) * 1000, columns=features)
    return _make


def csv_file(df, name="flows.csv"):
    return (io.BytesIO(df.to_csv(index=False).encode()), name)
