"""Geração de atividades por Gemini em nuvem ou Ollama local."""

import asyncio
import json
import logging

import httpx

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


def _safe_validation_summary(error: Exception) -> str:
    """Summarize validation failures without logging generated question text."""
    errors = getattr(error, "errors", None)
    if callable(errors):
        try:
            details = errors(include_input=False, include_context=False)
            return "; ".join(
                f"{'.'.join(str(part) for part in item.get('loc', ())) or 'activity'}: {item.get('type', 'invalid')}"
                for item in details
            )[:500]
        except TypeError:
            return type(error).__name__
    return str(error)[:300]


def _gemini_response_schema(request: ActivityGenerationRequest) -> dict:
    """Esquema compatível com o responseSchema da Gemini GenerateContent API."""
    allowed_types = (
        ["multiple_choice", "true_false", "discursive"]
        if request.question_format == "mixed"
        else [request.question_format]
    )
    question_properties = {
        "type": {"type": "STRING", "enum": allowed_types},
        "difficulty": {"type": "STRING", "enum": [request.difficulty]},
        "prompt": {"type": "STRING"},
        "options": {
            "type": "ARRAY",
            "items": {"type": "STRING"},
            "nullable": True,
        },
        "correct_answer": {"type": "STRING"},
        "expected_keywords": {"type": "ARRAY", "items": {"type": "STRING"}},
        "explanation": {"type": "STRING"},
    }
    question_order = list(question_properties)
    return {
        "type": "OBJECT",
        "properties": {
            "questions": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": question_properties,
                    "required": question_order,
                    "propertyOrdering": question_order,
                },
            }
        },
        "required": ["questions"],
        "propertyOrdering": ["questions"],
    }


async def _generate_with_gemini(
    request: ActivityGenerationRequest, settings: Settings
) -> GeneratedActivity:
    if not settings.ai_api_key:
        raise AIProviderUnavailableError(
            "A chave GEMINI_API_KEY não está configurada no backend/Vercel."
        )

    endpoint = (
        f"{settings.ai_base_url.rstrip('/')}/models/"
        f"{settings.ai_model}:generateContent"
    )
    payload = {
        "systemInstruction": {
            "parts": [{"text": "Você é um professor cuidadoso. Gere questões fiéis ao material enviado."}]
        },
        "contents": [{"role": "user", "parts": [{"text": _build_prompt(request)}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 8192,
            "thinkingConfig": {"thinkingLevel": "MINIMAL"},
            "responseMimeType": "application/json",
            "responseSchema": _gemini_response_schema(request),
        },
    }
    try:
        # Keep one generation below Vercel's function deadline. Gemini 3 models
        # otherwise can spend minutes thinking before the function is terminated.
        request_timeout = min(settings.ai_timeout_seconds, 55)
        async with httpx.AsyncClient(timeout=request_timeout) as client:
            # Structured output can still violate cross-field rules (for example,
            # a multiple-choice item with no options). Give Gemini one repair turn.
            repair_hint = ""
            previous_output = ""
            for attempt in range(2):
                current_payload = payload
                if repair_hint:
                    current_payload = {
                        **payload,
                        "contents": [
                            *payload["contents"],
                            {"role": "model", "parts": [{"text": previous_output}]},
                            {
                                "role": "user",
                                "parts": [
                                    {
                                        "text": f"{repair_hint} Corrija a resposta anterior e retorne somente o JSON completo no formato solicitado."
                                    }
                                ],
                            },
                        ],
                    }
                response = await client.post(
                    endpoint,
                    headers={"x-goog-api-key": settings.ai_api_key},
                    json=current_payload,
                )
                if response.status_code == 503:
                    # Gemini can be temporarily overloaded; one bounded retry reduces
                    # transient failures without keeping the user's request hanging.
                    await asyncio.sleep(1.0)
                    response = await client.post(
                        endpoint,
                        headers={"x-goog-api-key": settings.ai_api_key},
                        json=current_payload,
                    )
                if response.is_error:
                    # Log provider diagnostics only, never the request with study material.
                    try:
                        provider_error = response.json().get("error", {})
                    except (ValueError, AttributeError):
                        provider_error = {}
                    logger.error(
                        "Gemini API returned HTTP %s: %s",
                        response.status_code,
                        json.dumps(provider_error, ensure_ascii=False)[:500],
                    )
                    response.raise_for_status()
                result = response.json()
                candidates = result.get("candidates", [])
                content = "".join(
                    part.get("text", "")
                    for part in candidates[0].get("content", {}).get("parts", [])
                ) if candidates else ""
                if not content:
                    block_reason = result.get("promptFeedback", {}).get("blockReason")
                    if block_reason:
                        raise ValueError(f"O Gemini bloqueou o material ({block_reason}).")
                    validation_error = ValueError("A resposta do Gemini não continha questões em JSON.")
                else:
                    previous_output = content
                    try:
                        return _validate_activity(content, request)
                    except (ValueError, json.JSONDecodeError) as exc:
                        validation_error = exc
                if attempt == 0:
                    safe_summary = _safe_validation_summary(validation_error)
                    repair_hint = (
                        "A resposta anterior não passou na validação: "
                        f"{safe_summary}. Gere novamente todas as questões, "
                        "respeitando exatamente quantidade, dificuldade, formato e campos obrigatórios."
                    )
                    logger.warning(
                        "Gemini output failed activity validation (%s); requesting one repair",
                        safe_summary,
                    )
                else:
                    raise validation_error
    except httpx.HTTPStatusError as exc:
        try:
            provider_error = exc.response.json().get("error", {})
        except ValueError:
            provider_error = {}
        if exc.response.status_code in {400, 401, 403}:
            message = "A Gemini recusou a solicitação ou a chave. Confira GEMINI_API_KEY e as permissões no Google AI Studio."
        elif exc.response.status_code == 429:
            message = "A API Gemini atingiu o limite de uso. Confira a cota e o faturamento do projeto no Google AI Studio."
        elif exc.response.status_code == 503:
            message = "O Gemini está temporariamente com alta demanda. Tente gerar a atividade novamente em alguns instantes."
        else:
            message = "A API Gemini não conseguiu gerar uma resposta válida."
        raise AIProviderUnavailableError(message) from exc
    except httpx.TimeoutException as exc:
        logger.warning("Gemini API request timed out after %ss", request_timeout)
        raise AIProviderUnavailableError(
            "A Gemini excedeu o limite de 55 segundos. Tente novamente em instantes."
        ) from exc
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
        raise AIProviderUnavailableError("A API Gemini não conseguiu gerar uma resposta válida.") from exc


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
    if provider == "gemini":
        return await _generate_with_gemini(request, settings)
    if provider == "ollama":
        return await _generate_with_ollama(request, settings)
    raise AIProviderUnavailableError(f"Provedor de IA desconhecido: {provider}.")
