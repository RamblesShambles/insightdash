"""Integration tests: Auth -> Dashboard -> Widget -> Share full flow.

Tests that components work together end-to-end via the FastAPI TestClient.
"""

import uuid


def test_register_create_dashboard_add_widget_flow(client):
    """Full flow: register user -> create dashboard -> add widget -> get dashboard with widgets."""
    # 1. Register a new user
    resp = client.post("/api/auth/register", json={
        "email": "flow@example.com",
        "name": "Flow User",
        "password": "securepass123",
    })
    assert resp.status_code == 201
    auth_data = resp.json()
    assert "access_token" in auth_data
    token = auth_data["access_token"]
    user_id = auth_data["user"]["id"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Create a dashboard
    resp = client.post("/api/dashboards", json={
        "title": "My Analytics",
        "layout": {"columns": 12, "row_height": 80},
    }, headers=headers)
    assert resp.status_code == 201
    dashboard = resp.json()
    assert dashboard["title"] == "My Analytics"
    assert dashboard["user_id"] == user_id
    dash_id = dashboard["id"]

    # 3. Add a widget to the dashboard
    resp = client.post(f"/api/dashboards/{dash_id}/widgets", json={
        "type": "line_chart",
        "config": {"title": "Revenue Trend", "x_axis": "month", "y_axis": "revenue"},
        "position": {"x": 0, "y": 0, "w": 6, "h": 4},
    }, headers=headers)
    assert resp.status_code == 201
    widget = resp.json()
    assert widget["type"] == "line_chart"
    assert widget["dashboard_id"] == dash_id
    widget_id = widget["id"]

    # 4. Get dashboard - should include the widget
    resp = client.get(f"/api/dashboards/{dash_id}", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert data["title"] == "My Analytics"
    assert len(data["widgets"]) == 1
    assert data["widgets"][0]["id"] == widget_id

    # 5. List dashboards - should have 1
    resp = client.get("/api/dashboards", headers=headers)
    assert resp.status_code == 200
    listing = resp.json()
    assert listing["total"] == 1
    assert listing["items"][0]["id"] == dash_id


def test_register_login_cycle(client):
    """Register, then login with the same credentials."""
    email = "cycle@example.com"
    password = "testpass456"

    # Register
    resp = client.post("/api/auth/register", json={
        "email": email,
        "name": "Cycle User",
        "password": password,
    })
    assert resp.status_code == 201

    # Login
    resp = client.post("/api/auth/login", json={
        "email": email,
        "password": password,
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["user"]["email"] == email
    assert "access_token" in data


def test_register_duplicate_email_rejected(client):
    """Registering with the same email twice returns 409."""
    payload = {
        "email": "dup@example.com",
        "name": "First User",
        "password": "pass123",
    }
    resp = client.post("/api/auth/register", json=payload)
    assert resp.status_code == 201

    resp = client.post("/api/auth/register", json=payload)
    assert resp.status_code == 409


def test_login_wrong_password(client):
    """Login with wrong password returns 401."""
    client.post("/api/auth/register", json={
        "email": "wrong@example.com",
        "name": "Wrong",
        "password": "correct",
    })
    resp = client.post("/api/auth/login", json={
        "email": "wrong@example.com",
        "password": "incorrect",
    })
    assert resp.status_code == 401


def test_logout_revokes_token(client):
    """After logout, the token can no longer be used."""
    resp = client.post("/api/auth/register", json={
        "email": "logout@example.com",
        "name": "Logout User",
        "password": "pass123",
    })
    token = resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Logout
    resp = client.post("/api/auth/logout", headers=headers)
    assert resp.status_code == 200

    # Subsequent request should fail
    resp = client.get("/api/dashboards", headers=headers)
    assert resp.status_code == 401


def test_unauthenticated_access_denied(client):
    """Accessing protected endpoints without auth returns 403."""
    resp = client.get("/api/dashboards")
    assert resp.status_code == 403


def test_dashboard_crud_full_cycle(auth_client, sample_user):
    """Create, read, update, delete a dashboard."""
    # Create
    resp = auth_client.post("/api/dashboards", json={
        "title": "CRUD Test",
        "layout": {},
    })
    assert resp.status_code == 201
    dash_id = resp.json()["id"]

    # Read
    resp = auth_client.get(f"/api/dashboards/{dash_id}")
    assert resp.status_code == 200
    assert resp.json()["title"] == "CRUD Test"

    # Update
    resp = auth_client.put(f"/api/dashboards/{dash_id}", json={
        "title": "CRUD Updated",
    })
    assert resp.status_code == 200
    assert resp.json()["title"] == "CRUD Updated"

    # Delete
    resp = auth_client.delete(f"/api/dashboards/{dash_id}")
    assert resp.status_code == 204

    # Verify deleted
    resp = auth_client.get(f"/api/dashboards/{dash_id}")
    assert resp.status_code == 404


def test_dashboard_not_found_for_other_user(client):
    """User A's dashboard is not accessible by User B."""
    # Register User A
    resp = client.post("/api/auth/register", json={
        "email": "a@example.com",
        "name": "User A",
        "password": "pass",
    })
    token_a = resp.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    # Create dashboard as User A
    resp = client.post("/api/dashboards", json={
        "title": "A's Dashboard",
        "layout": {},
    }, headers=headers_a)
    dash_id = resp.json()["id"]

    # Register User B
    resp = client.post("/api/auth/register", json={
        "email": "b@example.com",
        "name": "User B",
        "password": "pass",
    })
    token_b = resp.json()["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # User B cannot access User A's dashboard
    resp = client.get(f"/api/dashboards/{dash_id}", headers=headers_b)
    assert resp.status_code == 404
