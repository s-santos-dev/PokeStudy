"""Geração de atividades por xAI/Grok em nuvem ou Ollama local."""

import httpx
import logging
import json

from app.core.config import Settings
from app.schemas.activity import ActivityGenerationRequest, GeneratedActivity


class AIProviderUnavailableError(Exception):
    """O provedor de IA não respondeu ou não está configurado."""


logger = logging.getLogger(__name__)


def _build_prompt(request: ActivityGenerationRequest) -> str:
    return f"""
Crie exatamente {request.question_count} questões acadêmicas em português brasileiro.
Disciplina: {request.subject_name}
Material: {request.content_title}
Tópicos: {', '.join(request.key_topics) or 'extraia do material'}
Dificuldade: {request.difficulty}
Formato solicitado: {request.question_format}

Use o conteúdo abaixo como única fonte factual. Não invente fatos que não estejam
no material. Em formato "mixed", alterne entre múltipla escolha, verdadeiro/falso
e discursiva. Em formatos específicos, gere apenas aquele tipo.
Múltipla escolha deve ter exatamente quatro alternativas plausíveis e uma resposta
correta idêntica a uma delas. V/F deve usar as alternativas ["Verdadeiro", "Falso"]
e uma resposta correspondente. Discursivas devem ter resposta de referência e
palavras-chave úteis para correção. Escreva explicações breves e didáticas.

Material de referência:
{request.content_body}
""".strip()


def _validate_activity(content: str, request: ActivityGenerationRequest) -> GeneratedActivity:
    activity = GeneratedActivity.model_validate_json(content)
    if len(activity.questions) != request.question_count:
        raise ValueError("O modelo retornou uma quantidade incorreta de questões.")

    expected_types = (
        {request.question_format}
        if request.question_format != "mixed"
        else {"multiple_choice", "true_false", "discursive"}
    )
    for question in activity.questions:
        if question.difficulty != request.difficulty:
            raise ValueError("O modelo retornou dificuldade diferente da solicitada.")
        if question.type not in expected_types:
            raise ValueError("O modelo retornou formato diferente do solicitado.")
    if request.question_format == "mixed" and not expected_types.issubset(
        {question.type for question in activity.questions}
    ):
        raise ValueError("O formato misto precisa incluir os três tipos de questão.")
    return activity


def _xai_response_schema() -> dict:
    """Esquema estrito de JSON para a Responses API da xAI."""
    question_properties = {
        "type": {"type": "string", "enum": ["multiple_choice", "true_false", "discursive"]},
        "difficulty": {"type": "string", "enum": ["easy", "medium", "hard"]},
        "prompt": {"type": "string"},
        "options": {
            "anyOf": [
                {"type": "array", "items": {"type": "string"}},
                {"type": "null"},
            ],
        },
        "correct_answer": {"type": "string"},
        "expected_keywords": {"type": "array", "items": {"type": "string"}},
        "explanation": {"type": "string"},
    }
    question_order = list(question_properties)
    return {
        "type": "object",
        "properties": {
            "questions": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": question_properties,
                    "required": question_order,
                    "additionalProperties": False,
                },
            }
        },
        "required": ["questions"],
        "additionalProperties": False,
    }


async def _generate_with_xai(
    request: ActivityGenerationRequest, settings: Settings
) -> GeneratedActivity:
    if not settings.xai_api_key:
        raise AIProviderUnavailableError("A chave da API Grok (XAI_API_KEY) não está configurada no backend.")

    payload = {
        "model": settings.ai_model,
        "store": False,
        "input": [
            {
                "role": "system",
                "content": "Você é um professor cuidadoso. Gere questões fiéis ao material enviado.",
            },
            {"role": "user", "content": _build_prompt(request)},
        ],
        "text": {
            "format": {
                "type": "json_schema",
                "name": "generated_activity",
                "schema": _xai_response_schema(),
                "strict": True,
            }
        },
    }
    try:
        async with httpx.AsyncClient(timeout=settings.ai_timeout_seconds) as client:
            response = await client.post(
                f"{settings.ai_base_url.rstrip('/')}/responses",
                headers={"Authorization": f"Bearer {settings.xai_api_key}"},
                json=payload,
            )
            if response.is_error:
                # xAI's response body contains the actionable validation detail (for
                # example, an unsupported field/schema). Log only that provider error,
                # never the request body, which contains the student's study material.
                try:
                    provider_error = response.json()
                except (ValueError, AttributeError):
                    provider_error = response.text[:500]
                logger.error(
                    "xAI Responses API returned HTTP %s: %s",
                    response.status_code,
                    json.dumps(provider_error, ensure_ascii=False)[:500],
                )
                response.raise_for_status()
            result = response.json()
        content = result.get("output_text")
        if not content:
            content = next((
                item.get("text", "")
                for output in result["output"]
                if output.get("type") == "message"
                for item in output.get("content", [])
                if item.get("type") == "output_text"
            ), "")
        if not content:
            raise ValueError("A resposta do Grok não continha texto JSON.")
        return _validate_activity(content, request)
    except httpx.HTTPStatusError as exc:
        try:
            provider_error = exc.response.json()
        except ValueError:
            provider_error = {}
        provider_error_text = json.dumps(provider_error, ensure_ascii=False).lower()
        if exc.response.status_code in {401, 403} or (
            exc.response.status_code == 400 and "incorrect api key" in provider_error_text
        ):
            message = "A chave XAI_API_KEY foi recusada pela xAI. Crie uma chave de API em https://console.x.ai e atualize essa variável na Vercel."
        elif exc.response.status_code == 429:
            message = "A API Grok atingiu o limite de uso. Confira os limites e créditos da sua conta xAI."
        else:
            message = "A API Grok não conseguiu gerar uma resposta válida."
        raise AIProviderUnavailableError(message) from exc
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
        raise AIProviderUnavailableError("A API Grok não conseguiu gerar uma resposta válida.") from exc


async def _generate_with_ollama(
    request: ActivityGenerationRequest, settings: Settings
) -> GeneratedActivity:
    payload = {
        "model": settings.ai_model,
        "stream": False,
        "format": GeneratedActivity.model_json_schema(),
        "options": {"temperature": 0.2},
        "messages": [
            {
                "role": "system",
                "content": "Você é um professor cuidadoso. Responda somente com o JSON solicitado.",
            },
            {"role": "user", "content": _build_prompt(request)},
        ],
    }
    try:
        async with httpx.AsyncClient(timeout=settings.ai_timeout_seconds) as client:
            response = await client.post(
                f"{settings.ai_base_url.rstrip('/')}/api/chat", json=payload
            )
            response.raise_for_status()
            result = response.json()
        return _validate_activity(result["message"]["content"], request)
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
        raise AIProviderUnavailableError("O Ollama não conseguiu gerar uma resposta válida.") from exc


async def generate_activity(
    request: ActivityGenerationRequest, settings: Settings
) -> GeneratedActivity:
    """Gera questões usando o provedor configurado exclusivamente no backend."""
    provider = settings.ai_provider.lower()
    if provider in {"xai", "grok"}:
        return await _generate_with_xai(request, settings)
    if provider == "ollama":
        return await _generate_with_ollama(request, settings)
    raise AIProviderUnavailableError(f"Provedor de IA desconhecido: {provider}.")
