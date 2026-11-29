"""Roteador principal da API v1."""

from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from app.api.v1.endpoints.activities import router as activities_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.study_state import router as study_state_router
from app.core.database import check_database_connection
from app.core.dependencies import DbSessionDep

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


@api_v1_router.get("/health/ready", tags=["System"], summary="Readiness com banco de dados")
def api_v1_readiness(db: DbSessionDep) -> JSONResponse:
    """Permite verificar o banco pelo prefixo publicado no Vercel."""
    database_ok = check_database_connection(db)
    return JSONResponse(
        status_code=status.HTTP_200_OK if database_ok else status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "status": "ready" if database_ok else "unready",
            "database": "connected" if database_ok else "unavailable",
        },
    )
