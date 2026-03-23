"""Tests for dashboards API endpoints."""

import uuid


class TestDashboardCRUD:
    def test_create_dashboard(self, auth_client):
        resp = auth_client.post("/api/dashboards", json={
            "title": "New Dashboard",
            "layout": {"columns": 12},
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["title"] == "New Dashboard"
        assert "id" in data

    def test_create_dashboard_no_auth(self, client):
        resp = client.post("/api/dashboards", json={"title": "No Auth"})
        assert resp.status_code == 403

    def test_list_dashboards(self, auth_client, sample_dashboard):
        resp = auth_client.get("/api/dashboards")
        assert resp.status_code == 200
        data = resp.json()
        assert "items" in data
        assert data["total"] >= 1

    def test_get_dashboard(self, auth_client, sample_dashboard):
        resp = auth_client.get(f"/api/dashboards/{sample_dashboard.id}")
        assert resp.status_code == 200
        data = resp.json()
        assert data["title"] == "Test Dashboard"
        assert "widgets" in data

    def test_get_dashboard_not_found(self, auth_client):
        fake_id = str(uuid.uuid4())
        resp = auth_client.get(f"/api/dashboards/{fake_id}")
        assert resp.status_code == 404

    def test_get_dashboard_invalid_id(self, auth_client):
        resp = auth_client.get("/api/dashboards/not-a-uuid")
        assert resp.status_code == 400

    def test_update_dashboard(self, auth_client, sample_dashboard):
        resp = auth_client.put(f"/api/dashboards/{sample_dashboard.id}", json={
            "title": "Updated Title",
        })
        assert resp.status_code == 200
        assert resp.json()["title"] == "Updated Title"

    def test_delete_dashboard(self, auth_client, sample_dashboard):
        resp = auth_client.delete(f"/api/dashboards/{sample_dashboard.id}")
        assert resp.status_code == 204

        resp = auth_client.get(f"/api/dashboards/{sample_dashboard.id}")
        assert resp.status_code == 404


class TestDashboardWidgets:
    def test_add_widget(self, auth_client, sample_dashboard):
        resp = auth_client.post(f"/api/dashboards/{sample_dashboard.id}/widgets", json={
            "type": "line_chart",
            "config": {"title": "Revenue Trend"},
            "position": {"x": 0, "y": 0, "w": 6, "h": 4},
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["type"] == "line_chart"

    def test_add_widget_invalid_type(self, auth_client, sample_dashboard):
        resp = auth_client.post(f"/api/dashboards/{sample_dashboard.id}/widgets", json={
            "type": "invalid_type",
            "config": {},
        })
        assert resp.status_code == 400

    def test_list_widgets(self, auth_client, sample_dashboard, sample_widget):
        resp = auth_client.get(f"/api/dashboards/{sample_dashboard.id}/widgets")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) >= 1


class TestDashboardExport:
    def test_export_pdf(self, auth_client, sample_dashboard):
        resp = auth_client.get(f"/api/dashboards/{sample_dashboard.id}/export")
        assert resp.status_code == 200
        assert resp.headers["content-type"] == "application/pdf"
        assert b"%PDF" in resp.content

    def test_export_pdf_not_found(self, auth_client):
        fake_id = str(uuid.uuid4())
        resp = auth_client.get(f"/api/dashboards/{fake_id}/export")
        assert resp.status_code == 404
