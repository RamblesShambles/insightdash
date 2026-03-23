"""Integration tests: Data sources CRUD and CSV upload."""

import io


def test_data_source_crud_flow(auth_client):
    """Create, read, update, delete a data source."""
    # Create
    resp = auth_client.post("/api/data-sources", json={
        "name": "Sales CSV",
        "type": "manual",
        "config": {"description": "test"},
        "sample_data": [{"month": "Jan", "revenue": 1000}],
    })
    assert resp.status_code == 200
    ds = resp.json()
    ds_id = ds["id"]
    assert ds["name"] == "Sales CSV"
    assert ds["type"] == "manual"

    # Read
    resp = auth_client.get(f"/api/data-sources/{ds_id}")
    assert resp.status_code == 200
    assert resp.json()["name"] == "Sales CSV"

    # Update
    resp = auth_client.put(f"/api/data-sources/{ds_id}", json={
        "name": "Updated Sales",
        "sample_data": [{"month": "Jan", "revenue": 2000}],
    })
    assert resp.status_code == 200
    assert resp.json()["name"] == "Updated Sales"
    assert resp.json()["sample_data"][0]["revenue"] == 2000

    # List
    resp = auth_client.get("/api/data-sources")
    assert resp.status_code == 200
    sources = resp.json()
    assert len(sources) == 1

    # Delete
    resp = auth_client.delete(f"/api/data-sources/{ds_id}")
    assert resp.status_code == 200

    # Verify gone
    resp = auth_client.get(f"/api/data-sources/{ds_id}")
    assert resp.status_code == 404


def test_csv_upload(auth_client):
    """Upload a CSV file to a data source and verify data is parsed."""
    # Create data source first
    resp = auth_client.post("/api/data-sources", json={
        "name": "Upload Target",
        "type": "manual",
    })
    ds_id = resp.json()["id"]

    # Upload CSV
    csv_content = "name,value,category\nAlice,100,A\nBob,200,B\nCarol,150,A\n"
    files = {"file": ("data.csv", io.BytesIO(csv_content.encode()), "text/csv")}
    resp = auth_client.post(f"/api/data-sources/{ds_id}/upload", files=files)
    assert resp.status_code == 200
    data = resp.json()
    assert data["type"] == "csv_upload"
    assert len(data["sample_data"]) == 3
    assert data["sample_data"][0]["name"] == "Alice"
    assert data["config"]["filename"] == "data.csv"
    assert "name" in data["config"]["columns"]
    assert data["config"]["row_count"] == 3


def test_csv_upload_non_csv_rejected(auth_client):
    """Uploading a non-CSV file returns 400."""
    resp = auth_client.post("/api/data-sources", json={
        "name": "Target",
        "type": "manual",
    })
    ds_id = resp.json()["id"]

    files = {"file": ("data.txt", io.BytesIO(b"hello"), "text/plain")}
    resp = auth_client.post(f"/api/data-sources/{ds_id}/upload", files=files)
    assert resp.status_code == 400


def test_invalid_data_source_type_rejected(auth_client):
    """Creating a data source with an invalid type returns 400."""
    resp = auth_client.post("/api/data-sources", json={
        "name": "Bad Type",
        "type": "invalid",
    })
    assert resp.status_code == 400
