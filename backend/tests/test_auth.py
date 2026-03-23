import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


def test_register_success():
    response = client.post("/api/auth/register", json={
        "email": "test@example.com",
        "name": "Test User",
        "password": "securepassword123",
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "test@example.com"
    assert data["user"]["name"] == "Test User"


def test_register_duplicate_email():
    client.post("/api/auth/register", json={
        "email": "dup@example.com",
        "name": "User 1",
        "password": "password123",
    })
    response = client.post("/api/auth/register", json={
        "email": "dup@example.com",
        "name": "User 2",
        "password": "password456",
    })
    assert response.status_code == 409


def test_login_success():
    client.post("/api/auth/register", json={
        "email": "login@example.com",
        "name": "Login User",
        "password": "mypassword",
    })
    response = client.post("/api/auth/login", json={
        "email": "login@example.com",
        "password": "mypassword",
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "login@example.com"


def test_login_wrong_password():
    client.post("/api/auth/register", json={
        "email": "wrong@example.com",
        "name": "Wrong User",
        "password": "correctpassword",
    })
    response = client.post("/api/auth/login", json={
        "email": "wrong@example.com",
        "password": "wrongpassword",
    })
    assert response.status_code == 401


def test_login_nonexistent_user():
    response = client.post("/api/auth/login", json={
        "email": "noone@example.com",
        "password": "password",
    })
    assert response.status_code == 401


def test_logout_success():
    reg = client.post("/api/auth/register", json={
        "email": "logout@example.com",
        "name": "Logout User",
        "password": "password123",
    })
    token = reg.json()["access_token"]

    response = client.post(
        "/api/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200


def test_logout_revokes_token():
    reg = client.post("/api/auth/register", json={
        "email": "revoke@example.com",
        "name": "Revoke User",
        "password": "password123",
    })
    token = reg.json()["access_token"]

    client.post(
        "/api/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
    )

    # Using the revoked token on a protected endpoint should fail
    response = client.post(
        "/api/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 401


def test_protected_route_without_token():
    response = client.post("/api/auth/logout")
    assert response.status_code == 403
