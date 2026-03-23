"""Tests for template service and API endpoints."""

import uuid

from app.services.template_service import (
    STARTER_TEMPLATES,
    clone_template_to_dashboard,
    get_all_templates,
    get_template_by_id,
    seed_templates,
)
from app.models.template import Template


class TestTemplateService:
    def test_starter_templates_exist(self):
        assert len(STARTER_TEMPLATES) == 4
        names = {t["name"] for t in STARTER_TEMPLATES}
        assert "Sales Dashboard" in names
        assert "Marketing Analytics" in names

    def test_seed_templates(self, db_session):
        templates = seed_templates(db_session)
        assert len(templates) == 4

    def test_seed_templates_idempotent(self, db_session):
        seed_templates(db_session)
        result = seed_templates(db_session)
        assert result == []

    def test_get_all_templates(self, db_session):
        seed_templates(db_session)
        templates = get_all_templates(db_session)
        assert len(templates) == 4

    def test_get_template_by_id(self, db_session):
        seeded = seed_templates(db_session)
        template = get_template_by_id(db_session, seeded[0].id)
        assert template is not None
        assert template.id == seeded[0].id

    def test_get_template_by_id_not_found(self, db_session):
        template = get_template_by_id(db_session, uuid.uuid4())
        assert template is None

    def test_clone_template_to_dashboard(self, db_session, sample_user):
        seeded = seed_templates(db_session)
        template = seeded[0]
        dashboard = clone_template_to_dashboard(
            db_session, template, sample_user.id, title="My Clone",
        )
        assert dashboard.title == "My Clone"
        assert dashboard.user_id == sample_user.id
        assert len(dashboard.widgets) > 0

    def test_clone_template_default_title(self, db_session, sample_user):
        seeded = seed_templates(db_session)
        template = seeded[0]
        dashboard = clone_template_to_dashboard(db_session, template, sample_user.id)
        assert "(Copy)" in dashboard.title


class TestTemplatesAPI:
    def test_list_templates(self, auth_client, db_session):
        seed_templates(db_session)
        resp = auth_client.get("/api/templates")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) == 4

    def test_clone_template(self, auth_client, db_session):
        seeded = seed_templates(db_session)
        template_id = str(seeded[0].id)
        resp = auth_client.post(f"/api/templates/{template_id}/clone", json={
            "title": "Cloned Dashboard",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["title"] == "Cloned Dashboard"

    def test_clone_template_not_found(self, auth_client):
        fake_id = str(uuid.uuid4())
        resp = auth_client.post(f"/api/templates/{fake_id}/clone")
        assert resp.status_code == 404

    def test_clone_template_invalid_id(self, auth_client):
        resp = auth_client.post("/api/templates/not-a-uuid/clone")
        assert resp.status_code == 400
