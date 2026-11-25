"""Ponto de entrada da aplicação FastAPI do PokéStudy Backend."""

import logging
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.v1.router import api_v1_router
from app.core.config import get_settings
from app.core.database import check_database_connection
from app.core.dependencies import DbSessionDep
from app.core.exceptions import register_exception_handlers

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

settings = get_settings()


def create_application() -> FastAPI:
    """Instancia e configura a aplicação FastAPI."""
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "API REST do PokéStudy — Plataforma educacional gamificada com geração "
            "de atividades por IA e progressão de experiência (XP)."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)

    @app.get("/health", tags=["Health"], summary="Liveness Probe")
    def health_check() -> dict[str, str]:
        """Verifica se o processo da aplicação FastAPI está respondendo."""
        return {
            "status": "healthy",
            "service": settings.app_name,
            "version": settings.app_version,
            "environment": settings.app_env,
        }

    @app.get("/health/ready", tags=["Health"], summary="Readiness Probe")
    def readiness_check(db: DbSessionDep) -> JSONResponse:
        """Verifica se a aplicação e os serviços essenciais (banco de dados) estão prontos."""
        db_ok = check_database_connection(db)
        if not db_ok:
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={
                    "status": "unready",
                    "database": "unavailable",
                },
            )
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "status": "ready",
                "database": "connected",
            },
        )

    app.include_router(api_v1_router, prefix=settings.api_v1_prefix)
    return app


app = create_application()
