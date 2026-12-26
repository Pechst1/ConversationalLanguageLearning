"""Application-level metadata and documentation regressions."""
from __future__ import annotations

from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.api.deps import get_db
from app.main import create_app


def test_health_endpoint(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_endpoint_reports_deployed_commit(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("RENDER_GIT_COMMIT", "0123456789abcdef0123")

    response = client.get("/health")

    assert response.json() == {"status": "ok", "release": "0123456789ab"}


def test_readiness_endpoint_checks_database(client: TestClient) -> None:
    response = client.get("/ready")

    assert response.status_code == 200
    assert response.json() == {"status": "ready"}


def test_readiness_endpoint_reports_database_failure() -> None:
    class UnavailableDatabase:
        def execute(self, _statement: object) -> None:
            raise OperationalError("SELECT 1", {}, RuntimeError("offline"))

    def unavailable_db() -> Generator[UnavailableDatabase, None, None]:
        yield UnavailableDatabase()

    app = create_app()
    app.dependency_overrides[get_db] = unavailable_db
    with TestClient(app) as test_client:
        response = test_client.get("/ready")

    assert response.status_code == 503
    assert response.json() == {"detail": "database unavailable"}


def test_the_api_is_described_everywhere_but_in_production(monkeypatch) -> None:
    from app.config import settings
    from app.main import create_app

    pages = {"/openapi.json", "/api/v1/docs", "/api/v1/redoc", "/docs/oauth2-redirect"}

    def paths() -> set[str]:
        return {getattr(route, "path", "") for route in create_app().routes}

    described = paths()
    assert pages <= described
    monkeypatch.setattr(settings, "APP_ENV", "production")
    assert paths() == described - pages
    assert create_app().openapi()["paths"], "the schema can still be exported"


def test_openapi_schema_builds(client: TestClient) -> None:
    response = client.get("/openapi.json")

    assert response.status_code == 200
    payload = response.json()
    assert payload["openapi"].startswith("3.")
    assert "/api/v1/stories/{story_id}/chapters" in payload["paths"]
