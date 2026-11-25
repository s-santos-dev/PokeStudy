"""Cliente HTTP pequeno para geração estruturada com Ollama local."""

import httpx
from app.core.config import Settings
from app.schemas.activity import ActivityGenerationRequest, GeneratedActivity


class OllamaUnavailableError(Exception):
    """O serviço Ollama não respondeu ou não possui o modelo configurado."""


async def generate_activity(
    request: ActivityGenerationRequest, settings: Settings
) -> GeneratedActivity:
    """Gera questões fundamentadas no material fornecido, com JSON validado."""
    schema = GeneratedActivity.model_json_schema()
    prompt = f"""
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

    try:
        async with httpx.AsyncClient(timeout=settings.ai_timeout_seconds) as client:
            response = await client.post(
                f"{settings.ai_base_url.rstrip('/')}/api/chat",
                json={
                    "model": settings.ai_model,
                    "stream": False,
                    "format": schema,
                    "options": {"temperature": 0.2},
                    "messages": [
                        {
                            "role": "system",
                            "content": "Você é um professor cuidadoso. Responda somente com o JSON solicitado.",
                        },
                        {"role": "user", "content": prompt},
                    ],
                },
            )
            response.raise_for_status()
            payload = response.json()
        content = payload.get("message", {}).get("content", "")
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
    except (httpx.HTTPError, ValueError, KeyError) as exc:
        raise OllamaUnavailableError from exc
