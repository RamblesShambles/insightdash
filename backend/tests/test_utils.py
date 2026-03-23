"""Tests for utility modules: pagination and errors."""

from app.utils.pagination import pagination_params, paginated_response
from app.utils.errors import error_response, not_found, not_implemented


class TestPaginationParams:
    def test_default_values(self):
        # Simulate default query params
        result = pagination_params(page=1, per_page=20)
        assert result == {"skip": 0, "limit": 20, "page": 1, "per_page": 20}

    def test_page_two(self):
        result = pagination_params(page=2, per_page=10)
        assert result == {"skip": 10, "limit": 10, "page": 2, "per_page": 10}

    def test_large_page(self):
        result = pagination_params(page=5, per_page=25)
        assert result["skip"] == 100
        assert result["limit"] == 25


class TestPaginatedResponse:
    def test_basic_response(self):
        result = paginated_response(items=["a", "b"], total=10, page=1, per_page=5)
        assert result["items"] == ["a", "b"]
        assert result["total"] == 10
        assert result["page"] == 1
        assert result["per_page"] == 5
        assert result["pages"] == 2

    def test_pages_calculation_rounds_up(self):
        result = paginated_response(items=[], total=11, page=1, per_page=5)
        assert result["pages"] == 3

    def test_zero_total(self):
        result = paginated_response(items=[], total=0, page=1, per_page=20)
        assert result["pages"] == 0

    def test_single_page(self):
        result = paginated_response(items=[1, 2, 3], total=3, page=1, per_page=10)
        assert result["pages"] == 1


class TestErrorResponses:
    def test_error_response(self):
        resp = error_response(400, "Bad request")
        assert resp.status_code == 400

    def test_not_found_default(self):
        resp = not_found()
        assert resp.status_code == 404

    def test_not_found_custom_resource(self):
        resp = not_found("Dashboard")
        assert resp.status_code == 404

    def test_not_implemented(self):
        resp = not_implemented()
        assert resp.status_code == 501

    def test_not_implemented_custom(self):
        resp = not_implemented("Coming soon")
        assert resp.status_code == 501
