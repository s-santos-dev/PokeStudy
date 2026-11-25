"""Rotas para geração de atividades de estudo."""

from fastapi import APIRouter, HTTPException, status
from app.core.dependencies import SettingsDep
from app.integrations.ollama import OllamaUnavailableError, generate_activity
from app.schemas.activity import ActivityGenerationRequest, GeneratedActivity
from app.api.v1.endpoints.auth import CurrentUser

router = APIRouter(prefix="/activities", tags=["Activities"])


@router.post("/generate", response_model=GeneratedActivity)
async def generate_study_activity(
    request: ActivityGenerationRequest, settings: SettingsDep, _user: CurrentUser
) -> GeneratedActivity:
    """Gera questões com o modelo local configurado no Ollama."""
    if settings.ai_provider != "ollama":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="A geração de atividades requer AI_PROVIDER=ollama.",
        )
    try:
        return await generate_activity(request, settings)
    except OllamaUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Não foi possível gerar questões. Verifique se o Ollama está ativo "
                f"e se o modelo '{settings.ai_model}' está instalado."
            ),
        ) from exc
