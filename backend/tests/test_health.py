"""Testes automatizados da Fase 1 — Fundação, Health Checks, Segurança Base e API v1."""

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.core.security import hash_password, verify_password


def test_liveness_health_check(client: TestClient) -> None:
    """GET /health deve retornar HTTP 200 e status healthy."""
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "healthy"
    assert "version" in payload


def test_readiness_health_check_connected(client: TestClient) -> None:
    """GET /health/ready deve validar conexão ativa com o banco de dados."""
    response = client.get("/health/ready")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ready"
    assert payload["database"] == "connected"


def test_versioned_readiness_health_check_connected(client: TestClient) -> None:
    response = client.get("/api/v1/health/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ready", "database": "connected"}


def test_api_v1_status_endpoint(client: TestClient) -> None:
    """GET /api/v1/status deve responder no prefixo padronizado /api/v1."""
    response = client.get("/api/v1/status")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "online"
    assert payload["api_version"] == "v1"


def test_openapi_and_docs_available(client: TestClient) -> None:
    """Documentações Swagger (/docs), ReDoc (/redoc) e OpenAPI JSON devem estar ativas."""
    openapi_res = client.get("/openapi.json")
    assert openapi_res.status_code == 200
    assert openapi_res.json()["info"]["title"] == "PokéStudy API"

    docs_res = client.get("/docs")
    assert docs_res.status_code == 200

    redoc_res = client.get("/redoc")
    assert redoc_res.status_code == 200


def test_argon2_password_hashing() -> None:
    """Hash Argon2 deve validar a senha correta e rejeitar senhas incorretas."""
    raw = "SenhaForte@2026"
    hashed = hash_password(raw)
    assert hashed != raw
    assert verify_password(raw, hashed) is True
    assert verify_password("SenhaErrada", hashed) is False
