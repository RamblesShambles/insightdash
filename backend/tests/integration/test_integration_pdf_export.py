"""Integration tests: PDF export endpoint."""


def test_export_dashboard_pdf(auth_client, sample_dashboard, sample_widget):
    """Export a dashboard with widgets as PDF."""
    dash_id = str(sample_dashboard.id)

    resp = auth_client.get(f"/api/dashboards/{dash_id}/export")
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/pdf"
    assert "Content-Disposition" in resp.headers
    assert "export.pdf" in resp.headers["Content-Disposition"]
    # PDF should start with %PDF
    assert resp.content[:5] == b"%PDF-"


def test_export_empty_dashboard_pdf(auth_client, sample_dashboard):
    """Export a dashboard with no widgets still produces a valid PDF."""
    dash_id = str(sample_dashboard.id)

    resp = auth_client.get(f"/api/dashboards/{dash_id}/export")
    assert resp.status_code == 200
    assert resp.content[:5] == b"%PDF-"


def test_export_nonexistent_dashboard_returns_404(auth_client):
    """Exporting a non-existent dashboard returns 404."""
    import uuid
    fake_id = str(uuid.uuid4())
    resp = auth_client.get(f"/api/dashboards/{fake_id}/export")
    assert resp.status_code == 404
