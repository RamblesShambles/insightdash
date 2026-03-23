"""Tests for widget API endpoints."""

import uuid


class TestWidgetTypes:
    def test_list_widget_types(self, auth_client):
        resp = auth_client.get("/api/widgets/types")
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, list)
        assert len(data) == 6
        types = {wt["type"] for wt in data}
        assert "line_chart" in types
        assert "kpi_card" in types
        assert "data_table" in types


class TestWidgetCRUD:
    def test_get_widget(self, auth_client, sample_widget):
        resp = auth_client.get(f"/api/widgets/{sample_widget.id}")
        assert resp.status_code == 200
        data = resp.json()
        assert data["type"] == "kpi_card"

    def test_get_widget_not_found(self, auth_client):
        fake_id = str(uuid.uuid4())
        resp = auth_client.get(f"/api/widgets/{fake_id}")
        assert resp.status_code == 404

    def test_update_widget(self, auth_client, sample_widget):
        resp = auth_client.put(f"/api/widgets/{sample_widget.id}", json={
            "config": {"title": "Updated Revenue", "value": 75000},
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["config"]["title"] == "Updated Revenue"

    def test_update_widget_invalid_type(self, auth_client, sample_widget):
        resp = auth_client.put(f"/api/widgets/{sample_widget.id}", json={
            "type": "invalid_type",
        })
        assert resp.status_code == 400

    def test_delete_widget(self, auth_client, sample_widget):
        resp = auth_client.delete(f"/api/widgets/{sample_widget.id}")
        assert resp.status_code == 204

        resp = auth_client.get(f"/api/widgets/{sample_widget.id}")
        assert resp.status_code == 404
