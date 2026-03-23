"""Tests for PDF export service."""

from app.services.pdf_export import generate_dashboard_pdf


class TestPDFExport:
    def test_generate_pdf_returns_bytes(self):
        result = generate_dashboard_pdf(title="Test Dashboard", widgets=[])
        assert isinstance(result, bytes)
        assert result.startswith(b"%PDF")

    def test_generate_pdf_with_no_widgets(self):
        result = generate_dashboard_pdf(title="Empty", widgets=[])
        assert len(result) > 0

    def test_generate_pdf_with_widgets(self):
        widgets = [
            {
                "type": "kpi_card",
                "config": {
                    "title": "Revenue",
                    "value": 50000,
                    "trend": 12.5,
                },
            },
            {
                "type": "line_chart",
                "config": {
                    "title": "Trend",
                    "sample_data": [
                        {"month": "Jan", "revenue": 1000},
                        {"month": "Feb", "revenue": 2000},
                    ],
                },
            },
        ]
        result = generate_dashboard_pdf(title="Full Dashboard", widgets=widgets)
        assert isinstance(result, bytes)
        assert len(result) > 100

    def test_generate_pdf_with_created_at(self):
        result = generate_dashboard_pdf(
            title="With Date",
            widgets=[],
            created_at="2026-01-15T10:30:00",
        )
        assert isinstance(result, bytes)

    def test_generate_pdf_with_table_data(self):
        widgets = [
            {
                "type": "data_table",
                "config": {
                    "title": "Incidents",
                    "data": [
                        {"id": "1", "title": "Bug", "status": "Open"},
                        {"id": "2", "title": "Feature", "status": "Closed"},
                    ],
                },
            },
        ]
        result = generate_dashboard_pdf(title="Table Dashboard", widgets=widgets)
        assert isinstance(result, bytes)
