"""Integration tests: Dashboard sharing flow."""


def test_share_dashboard_and_access_via_token(auth_client, sample_dashboard, sample_widget):
    """Create a share token, then access the dashboard publicly via that token."""
    dash_id = str(sample_dashboard.id)

    # Create share token
    resp = auth_client.post(f"/api/dashboards/{dash_id}/share", json={
        "expires_in_days": 7,
    })
    assert resp.status_code == 200
    share_data = resp.json()
    assert "token" in share_data
    assert share_data["dashboard_id"] == dash_id
    token = share_data["token"]

    # Access shared dashboard (no auth required)
    resp = auth_client.get(f"/api/share/{token}")
    assert resp.status_code == 200
    shared = resp.json()
    assert shared["dashboard"]["id"] == dash_id
    assert shared["dashboard"]["title"] == "Test Dashboard"
    assert len(shared["widgets"]) == 1
    assert shared["widgets"][0]["type"] == "kpi_card"


def test_share_token_invalid_returns_404(client):
    """Accessing a non-existent share token returns 404."""
    resp = client.get("/api/share/nonexistent_token_abc")
    assert resp.status_code == 404


def test_revoke_share_token(auth_client, sample_dashboard):
    """Create then revoke a share token; accessing it afterwards fails."""
    dash_id = str(sample_dashboard.id)

    # Create
    resp = auth_client.post(f"/api/dashboards/{dash_id}/share", json={})
    assert resp.status_code == 200
    token = resp.json()["token"]

    # Revoke
    resp = auth_client.delete(f"/api/dashboards/{dash_id}/share")
    assert resp.status_code == 200

    # Access should fail
    resp = auth_client.get(f"/api/share/{token}")
    assert resp.status_code == 404


def test_recreate_share_token_replaces_old(auth_client, sample_dashboard):
    """Creating a new share token replaces the old one."""
    dash_id = str(sample_dashboard.id)

    # First token
    resp = auth_client.post(f"/api/dashboards/{dash_id}/share", json={})
    token1 = resp.json()["token"]

    # Second token (should replace)
    resp = auth_client.post(f"/api/dashboards/{dash_id}/share", json={})
    token2 = resp.json()["token"]

    assert token1 != token2

    # Old token should be gone
    resp = auth_client.get(f"/api/share/{token1}")
    assert resp.status_code == 404

    # New token works
    resp = auth_client.get(f"/api/share/{token2}")
    assert resp.status_code == 200
