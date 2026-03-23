"""Integration tests: Widget CRUD and dashboard-widget interactions."""


def test_add_multiple_widgets_to_dashboard(auth_client, sample_dashboard):
    """Add multiple widgets and verify they all appear on the dashboard."""
    dash_id = str(sample_dashboard.id)
    widget_types = ["kpi_card", "line_chart", "bar_chart", "pie_chart"]

    for wtype in widget_types:
        resp = auth_client.post(f"/api/dashboards/{dash_id}/widgets", json={
            "type": wtype,
            "config": {"title": f"Test {wtype}"},
            "position": {"x": 0, "y": 0, "w": 4, "h": 3},
        })
        assert resp.status_code == 201

    # List widgets for dashboard
    resp = auth_client.get(f"/api/dashboards/{dash_id}/widgets")
    assert resp.status_code == 200
    widgets = resp.json()
    assert len(widgets) == len(widget_types)
    types_returned = {w["type"] for w in widgets}
    assert types_returned == set(widget_types)


def test_update_widget_config_and_position(auth_client, sample_dashboard):
    """Create a widget, update its config and position, verify changes persisted."""
    dash_id = str(sample_dashboard.id)

    # Create
    resp = auth_client.post(f"/api/dashboards/{dash_id}/widgets", json={
        "type": "kpi_card",
        "config": {"title": "Initial"},
        "position": {"x": 0, "y": 0, "w": 3, "h": 2},
    })
    assert resp.status_code == 201
    widget_id = resp.json()["id"]

    # Update via widgets endpoint
    resp = auth_client.put(f"/api/widgets/{widget_id}", json={
        "config": {"title": "Updated", "value": 42},
        "position": {"x": 3, "y": 2, "w": 6, "h": 4},
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["config"]["title"] == "Updated"
    assert data["config"]["value"] == 42
    assert data["position"]["x"] == 3

    # Verify via GET
    resp = auth_client.get(f"/api/widgets/{widget_id}")
    assert resp.status_code == 200
    assert resp.json()["config"]["title"] == "Updated"


def test_delete_widget(auth_client, sample_dashboard):
    """Create then delete a widget; verify it's gone."""
    dash_id = str(sample_dashboard.id)

    resp = auth_client.post(f"/api/dashboards/{dash_id}/widgets", json={
        "type": "bar_chart",
        "config": {},
        "position": {"x": 0, "y": 0, "w": 4, "h": 3},
    })
    widget_id = resp.json()["id"]

    resp = auth_client.delete(f"/api/widgets/{widget_id}")
    assert resp.status_code == 204

    resp = auth_client.get(f"/api/widgets/{widget_id}")
    assert resp.status_code == 404


def test_invalid_widget_type_rejected(auth_client, sample_dashboard):
    """Creating a widget with an invalid type returns 400."""
    dash_id = str(sample_dashboard.id)

    resp = auth_client.post(f"/api/dashboards/{dash_id}/widgets", json={
        "type": "invalid_type",
        "config": {},
        "position": {"x": 0, "y": 0, "w": 4, "h": 3},
    })
    assert resp.status_code == 400


def test_widget_types_endpoint(auth_client):
    """GET /api/widgets/types returns all supported widget types."""
    resp = auth_client.get("/api/widgets/types")
    assert resp.status_code == 200
    types = resp.json()
    assert isinstance(types, list)
    type_names = {t["type"] for t in types}
    expected = {"line_chart", "bar_chart", "pie_chart", "funnel_chart", "kpi_card", "data_table"}
    assert type_names == expected


def test_deleting_dashboard_cascades_widgets(auth_client, sample_dashboard, sample_widget):
    """Deleting a dashboard should also delete its widgets."""
    dash_id = str(sample_dashboard.id)
    widget_id = str(sample_widget.id)

    # Verify widget exists
    resp = auth_client.get(f"/api/widgets/{widget_id}")
    assert resp.status_code == 200

    # Delete dashboard
    resp = auth_client.delete(f"/api/dashboards/{dash_id}")
    assert resp.status_code == 204

    # Widget should be gone too
    resp = auth_client.get(f"/api/widgets/{widget_id}")
    assert resp.status_code == 404
