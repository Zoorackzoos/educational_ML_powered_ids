import io

import numpy as np

from conftest import csv_file

URL = "/api/model2/predict"


def post(client, file):
    return client.post(URL, data={"file": file}, content_type="multipart/form-data")


def test_valid_csv(client, make_df, class_names):
    resp = post(client, csv_file(make_df(25)))
    body = resp.get_json()
    assert resp.status_code == 200
    assert body["total_rows"] == body["scored_rows"] == 25
    assert body["skipped_rows"] == 0
    assert set(body["class_counts"]) == set(class_names)
    assert sum(body["class_counts"].values()) == 25
    first = body["preview"][0]
    assert first["prediction"] in class_names and 0 < first["confidence"] <= 1


def test_valid_xlsx(client, make_df):
    buf = io.BytesIO()
    make_df(10).to_excel(buf, index=False, engine="openpyxl")
    buf.seek(0)
    resp = post(client, (buf, "flows.xlsx"))
    assert resp.status_code == 200 and resp.get_json()["scored_rows"] == 10


def test_extra_and_label_columns_are_ignored(client, make_df):
    df = make_df(8)
    df["Label"] = "Normal"
    df["Source IP"] = "10.0.0.1"
    assert post(client, csv_file(df)).status_code == 200


def test_header_whitespace_and_column_order(client, make_df):
    df = make_df(8)
    df = df[list(reversed(df.columns))]
    df.columns = [f"  {c} " for c in df.columns]
    assert post(client, csv_file(df)).status_code == 200


def test_missing_columns(client, make_df):
    df = make_df(5).drop(columns=["Flow Duration", "Idle Min"])
    resp = post(client, csv_file(df))
    assert resp.status_code == 400
    assert "Flow Duration" in resp.get_json()["error"]


def test_bad_rows_are_skipped_and_reported(client, make_df):
    df = make_df(10)
    df.iloc[2, 3] = np.nan
    df.iloc[7, 5] = np.inf
    body = post(client, csv_file(df)).get_json()
    assert body["scored_rows"] == 8 and body["skipped_rows"] == 2
    assert body["skipped_row_numbers"] == [3, 8]


def test_all_rows_invalid(client, make_df):
    df = make_df(3)
    df.iloc[:, 0] = np.nan
    assert post(client, csv_file(df)).status_code == 422


def test_wrong_extension(client):
    assert post(client, (io.BytesIO(b"x"), "flows.txt")).status_code == 415


def test_no_file(client):
    assert client.post(URL).status_code == 400


def test_too_many_rows(client, make_df):
    assert post(client, csv_file(make_df(1001))).status_code == 413


def test_garbage_file(client):
    resp = post(client, (io.BytesIO(b"\x00\x01\x02not a csv"), "flows.csv"))
    assert resp.status_code in (400, 422)
