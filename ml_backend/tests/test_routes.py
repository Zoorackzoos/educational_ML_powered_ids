def test_health(client):
    assert client.get("/health").get_json() == {"status": "ok"}


def test_info(client):
    body = client.get("/api/info").get_json()
    assert body["feature_count"] == 70
    assert body["class_names"] == ["Normal", "PortScan", "Brute Force", "DoS/DDoS"]
    assert set(body["allowed_extensions"]) == {"csv", "xlsx"}


def test_unknown_api_route_returns_json_404(client):
    resp = client.get("/api/nope")
    assert resp.status_code == 404
    assert "error" in resp.get_json()
