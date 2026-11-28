"""Rotas para geração de atividades de estudo."""

from fastapi import APIRouter, HTTPException, status
from app.core.dependencies import SettingsDep
from app.integrations.activity_generator import AIProviderUnavailableError, generate_activity
from app.schemas.activity import ActivityGenerationRequest, GeneratedActivity
from app.api.v1.endpoints.auth import CurrentUser

router = APIRouter(prefix="/activities", tags=["Activities"])


@router.post("/generate", response_model=GeneratedActivity)
async def generate_study_activity(
    request: ActivityGenerationRequest, settings: SettingsDep, _user: CurrentUser
) -> GeneratedActivity:
    """Gera questões com o provedor de IA configurado no servidor."""
    try:
        return await generate_activity(request, settings)
    except AIProviderUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
