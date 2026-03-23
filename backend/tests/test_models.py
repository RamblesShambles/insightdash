"""Tests for SQLAlchemy models."""

import uuid
from datetime import datetime, timezone

from app.models.user import User
from app.models.dashboard import Dashboard
from app.models.widget import Widget
from app.models.template import Template
from app.models.share_token import ShareToken
from app.models.data_source import DataSource, DataSourceType


class TestUserModel:
    def test_create_user(self, db_session):
        user = User(
            id=uuid.uuid4(),
            email="model@test.com",
            name="Model User",
            password_hash="hashed",
            created_at=datetime.now(timezone.utc),
        )
        db_session.add(user)
        db_session.commit()

        fetched = db_session.query(User).filter(User.email == "model@test.com").first()
        assert fetched is not None
        assert fetched.name == "Model User"

    def test_user_email_unique(self, db_session):
        user1 = User(id=uuid.uuid4(), email="dup@test.com", name="U1", password_hash="h1")
        user2 = User(id=uuid.uuid4(), email="dup@test.com", name="U2", password_hash="h2")
        db_session.add(user1)
        db_session.commit()
        db_session.add(user2)
        try:
            db_session.commit()
            assert False, "Should have raised an integrity error"
        except Exception:
            db_session.rollback()


class TestDashboardModel:
    def test_create_dashboard(self, db_session, sample_user):
        dashboard = Dashboard(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            title="My Dashboard",
            layout={"columns": 12},
        )
        db_session.add(dashboard)
        db_session.commit()

        fetched = db_session.query(Dashboard).filter(Dashboard.title == "My Dashboard").first()
        assert fetched is not None
        assert fetched.user_id == sample_user.id

    def test_dashboard_user_relationship(self, db_session, sample_dashboard, sample_user):
        assert sample_dashboard.user_id == sample_user.id


class TestWidgetModel:
    def test_create_widget(self, db_session, sample_dashboard):
        widget = Widget(
            id=uuid.uuid4(),
            dashboard_id=sample_dashboard.id,
            type="bar_chart",
            config={"title": "Sales"},
            position={"x": 0, "y": 0, "w": 6, "h": 4},
        )
        db_session.add(widget)
        db_session.commit()

        fetched = db_session.query(Widget).filter(Widget.dashboard_id == sample_dashboard.id).first()
        assert fetched is not None
        assert fetched.type == "bar_chart"


class TestTemplateModel:
    def test_create_template(self, db_session):
        template = Template(
            id=uuid.uuid4(),
            name="Sales Template",
            description="A sales dashboard template",
            category="Sales",
            layout={"columns": 12},
            is_public=True,
        )
        db_session.add(template)
        db_session.commit()

        fetched = db_session.query(Template).filter(Template.name == "Sales Template").first()
        assert fetched is not None
        assert fetched.is_public is True


class TestShareTokenModel:
    def test_create_share_token(self, db_session, sample_dashboard):
        token = ShareToken(
            id=uuid.uuid4(),
            dashboard_id=sample_dashboard.id,
            token="abc123token",
        )
        db_session.add(token)
        db_session.commit()

        fetched = db_session.query(ShareToken).filter(ShareToken.token == "abc123token").first()
        assert fetched is not None
        assert fetched.dashboard_id == sample_dashboard.id


class TestDataSourceModel:
    def test_data_source_type_enum(self):
        assert DataSourceType.csv_upload.value == "csv_upload"
        assert DataSourceType.manual.value == "manual"
        assert DataSourceType.api_mock.value == "api_mock"
