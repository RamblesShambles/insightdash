"""Integration tests: Template listing and cloning to dashboard."""

from app.services.template_service import seed_templates


def test_seed_and_list_templates(auth_client, db_session):
    """Seed templates, then list them via the API."""
    seed_templates(db_session)

    resp = auth_client.get("/api/templates")
    assert resp.status_code == 200
    templates = resp.json()
    assert len(templates) >= 3
    names = {t["name"] for t in templates}
    assert "Sales Dashboard" in names
    assert "Marketing Analytics" in names
    assert "Operations Overview" in names


def test_clone_template_creates_dashboard_with_widgets(auth_client, db_session, sample_user):
    """Clone a template and verify a dashboard with widgets is created."""
    templates = seed_templates(db_session)
    assert len(templates) > 0
    template_id = str(templates[0].id)

    resp = auth_client.post(f"/api/templates/{template_id}/clone", json={
        "title": "My Cloned Dashboard",
    })
    assert resp.status_code == 200
    dashboard = resp.json()
    assert dashboard["title"] == "My Cloned Dashboard"
    assert dashboard["user_id"] == str(sample_user.id)
    dash_id = dashboard["id"]

    # Verify the dashboard has widgets
    resp = auth_client.get(f"/api/dashboards/{dash_id}")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["widgets"]) > 0


def test_clone_template_default_title(auth_client, db_session):
    """Clone without a title uses template name + (Copy)."""
    templates = seed_templates(db_session)
    template_id = str(templates[0].id)

    resp = auth_client.post(f"/api/templates/{template_id}/clone")
    assert resp.status_code == 200
    assert "(Copy)" in resp.json()["title"]


def test_clone_nonexistent_template_returns_404(auth_client):
    """Cloning a template that doesn't exist returns 404."""
    import uuid
    fake_id = str(uuid.uuid4())
    resp = auth_client.post(f"/api/templates/{fake_id}/clone")
    assert resp.status_code == 404


def test_seed_templates_idempotent(db_session):
    """Calling seed_templates twice doesn't duplicate data."""
    first = seed_templates(db_session)
    second = seed_templates(db_session)
    assert len(first) > 0
    assert len(second) == 0
