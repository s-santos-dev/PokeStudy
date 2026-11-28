"""Geração de atividades por Gemini em nuvem ou Ollama local."""

import httpx

from app.core.config import Settings
from app.schemas.activity import ActivityGenerationRequest, GeneratedActivity


class AIProviderUnavailableError(Exception):
    """O provedor de IA não respondeu ou não está configurado."""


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


def _gemini_response_schema() -> dict:
    """Esquema compatível com o responseSchema da Gemini GenerateContent API."""
    question_properties = {
        "type": {"type": "STRING", "enum": ["multiple_choice", "true_false", "discursive"]},
        "difficulty": {"type": "STRING", "enum": ["easy", "medium", "hard"]},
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
        raise AIProviderUnavailableError("A chave da IA em nuvem não está configurada no backend.")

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
            "responseMimeType": "application/json",
            "responseSchema": _gemini_response_schema(),
        },
    }
    try:
        async with httpx.AsyncClient(timeout=settings.ai_timeout_seconds) as client:
            response = await client.post(
                endpoint,
                headers={"x-goog-api-key": settings.ai_api_key},
                json=payload,
            )
            response.raise_for_status()
            result = response.json()
        content = result["candidates"][0]["content"]["parts"][0]["text"]
        return _validate_activity(content, request)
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
