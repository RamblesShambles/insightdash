import uuid
from datetime import datetime, timezone

import pytest
from sqlalchemy import create_engine, event, JSON, String, Text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.dialects import postgresql as pg

from app.core.database import Base, get_db
from app.models.user import User
from app.models.dashboard import Dashboard
from app.models.widget import Widget
from app.models.template import Template
from app.models.share_token import ShareToken
from app.models.data_source import DataSource, DataSourceType


# Monkey-patch PostgreSQL types to work with SQLite before creating the engine
# Override the compile visitor for JSONB -> JSON and UUID -> VARCHAR
from sqlalchemy.dialects.sqlite import base as sqlite_base

_orig_get_colspec = getattr(sqlite_base.SQLiteTypeCompiler, 'visit_JSONB', None)


@staticmethod
def _visit_JSONB(type_, **kw):
    return "JSON"


@staticmethod
def _visit_UUID(type_, **kw):
    return "VARCHAR(36)"


sqlite_base.SQLiteTypeCompiler.visit_JSONB = _visit_JSONB  # type: ignore
sqlite_base.SQLiteTypeCompiler.visit_UUID = _visit_UUID  # type: ignore


# Use SQLite for tests
engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
)

# Enable SQLite foreign keys
@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def db_session():
    """Create all tables, yield a session, then drop all tables."""
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture
def sample_user(db_session):
    """Create and return a sample user."""
    from app.services.auth_service import hash_password

    user = User(
        id=uuid.uuid4(),
        email="test@example.com",
        name="Test User",
        password_hash=hash_password("password123"),
        created_at=datetime.now(timezone.utc),
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def sample_dashboard(db_session, sample_user):
    """Create and return a sample dashboard."""
    dashboard = Dashboard(
        id=uuid.uuid4(),
        user_id=sample_user.id,
        title="Test Dashboard",
        layout={"columns": 12, "row_height": 80},
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    db_session.add(dashboard)
    db_session.commit()
    db_session.refresh(dashboard)
    return dashboard


@pytest.fixture
def sample_widget(db_session, sample_dashboard):
    """Create and return a sample widget."""
    widget = Widget(
        id=uuid.uuid4(),
        dashboard_id=sample_dashboard.id,
        type="kpi_card",
        config={"title": "Revenue", "value": 50000},
        position={"x": 0, "y": 0, "w": 3, "h": 2},
        created_at=datetime.now(timezone.utc),
    )
    db_session.add(widget)
    db_session.commit()
    db_session.refresh(widget)
    return widget


@pytest.fixture
def auth_token(sample_user):
    """Create and return a JWT token for the sample user."""
    from app.core.auth import create_access_token

    return create_access_token({"sub": str(sample_user.id)})


@pytest.fixture
def client(db_session):
    """Create a TestClient with overridden DB dependency and disabled lifespan."""
    from contextlib import asynccontextmanager
    from fastapi.testclient import TestClient
    from app.main import app

    # Replace the lifespan to avoid production DB interaction
    @asynccontextmanager
    async def test_lifespan(app):
        yield

    original_lifespan = app.router.lifespan_context
    app.router.lifespan_context = test_lifespan

    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    app.router.lifespan_context = original_lifespan


@pytest.fixture
def auth_client(client, auth_token):
    """TestClient with auth headers pre-set."""
    client.headers["Authorization"] = f"Bearer {auth_token}"
    return client
