"""Testes de contrato e limite de tempo do provedor Gemini."""

import json

import httpx
import pytest

from app.core.config import Settings
from app.integrations import activity_generator
from app.integrations.activity_generator import (
    AIProviderUnavailableError,
    _generate_with_gemini,
)
from app.schemas.activity import ActivityGenerationRequest


def _request() -> ActivityGenerationRequest:
    return ActivityGenerationRequest(
        subject_name="Demonstração",
        content_title="HTTP seguro",
        content_body="GET é idempotente; POST pode criar um novo recurso.",
        key_topics=["HTTP", "idempotência"],
        question_count=3,
        difficulty="easy",
        question_format="multiple_choice",
    )


def _answer() -> dict:
    return {
        "questions": [
            {
                "type": "multiple_choice",
                "difficulty": "easy",
                "prompt": f"Qual método idempotente é o item {n}?",
                "options": ["GET", "POST", "PATCH", "TRACE"],
                "correct_answer": "GET",
                "expected_keywords": ["idempotente"],
                "explanation": "GET é seguro e idempotente.",
            }
            for n in range(1, 4)
        ]
    }


@pytest.mark.asyncio
async def test_gemini_uses_bounded_timeout_and_minimal_thinking(monkeypatch):
    observed = {}

    class MockClient:
        def __init__(self, *, timeout):
            observed["timeout"] = timeout

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return False

        async def post(self, _url, *, headers, json):
            observed["payload"] = json
            observed["has_api_key_header"] = "x-goog-api-key" in headers
            return httpx.Response(200, json={"candidates": [{"content": {"parts": [{"text": json_module.dumps(_answer())}]}}]})

    json_module = json
    monkeypatch.setattr(activity_generator.httpx, "AsyncClient", MockClient)
    settings = Settings(ai_api_key="test-key", ai_timeout_seconds=180)

    result = await _generate_with_gemini(_request(), settings)

    assert len(result.questions) == 3
    assert observed["timeout"] == 55
    assert observed["has_api_key_header"] is True
    generation = observed["payload"]["generationConfig"]
    assert generation["thinkingConfig"] == {"thinkingLevel": "MINIMAL"}
    assert generation["maxOutputTokens"] == 8192


@pytest.mark.asyncio
async def test_gemini_timeout_returns_clear_provider_error(monkeypatch):
    class SlowClient:
        def __init__(self, *, timeout):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return False

        async def post(self, *_args, **_kwargs):
            raise httpx.ReadTimeout("timed out")

    monkeypatch.setattr(activity_generator.httpx, "AsyncClient", SlowClient)
    settings = Settings(ai_api_key="test-key")

    with pytest.raises(AIProviderUnavailableError, match="55 segundos"):
        await _generate_with_gemini(_request(), settings)
