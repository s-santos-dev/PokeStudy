"""Roteador principal da API v1."""

from fastapi import APIRouter
from app.api.v1.endpoints.activities import router as activities_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.study_state import router as study_state_router

api_v1_router = APIRouter()
api_v1_router.include_router(activities_router)
api_v1_router.include_router(auth_router)
api_v1_router.include_router(study_state_router)


@api_v1_router.get("/status", tags=["System"])
def api_v1_status() -> dict[str, str]:
    """Retorna o status operacional do namespace /api/v1."""
    return {
        "status": "online",
        "api_version": "v1",
        "service": "pokestudy-backend",
    }
