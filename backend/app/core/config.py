"""Configurações globais da aplicação carregadas via variáveis de ambiente."""

from functools import lru_cache
import json
from typing import Annotated, List
from pydantic import AliasChoices, Field, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    """Parâmetros de configuração do PokéStudy Backend."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "PokéStudy API"
    app_env: str = "development"
    app_version: str = "0.1.0"
    debug: bool = True
    api_v1_prefix: str = "/api/v1"

    database_url: str = (
        "postgresql+psycopg://pokestudy:pokestudy_dev_pass@localhost:5432/pokestudy"
    )

    jwt_secret_key: str = "dev-secret-key-change-in-production-32bytes"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    cors_origins: Annotated[List[str], NoDecode] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    upload_dir: str = "storage/uploads"
    max_upload_size_mb: int = 20

    ai_provider: str = "gemini"
    ai_api_key: str = Field(
        default="", validation_alias=AliasChoices("GEMINI_API_KEY", "AI_API_KEY")
    )
    ai_base_url: str = "https://generativelanguage.googleapis.com/v1beta"
    ai_model: str = "gemini-3.1-flash-lite"
    ai_timeout_seconds: int = 180

    @field_validator("cors_origins", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: str | List[str]) -> List[str]:
        if isinstance(v, str):
            if v.lstrip().startswith("["):
                parsed = json.loads(v)
                if isinstance(parsed, list):
                    return parsed
                raise ValueError("CORS_ORIGINS deve ser uma lista JSON ou texto separado por vírgulas.")
            return [i.strip() for i in v.split(",") if i.strip()]
        if isinstance(v, list):
            return v
        return ["http://localhost:5173"]

    @field_validator("database_url", mode="before")
    @classmethod
    def normalize_postgres_driver(cls, value: str) -> str:
        """Aceita a URL padrão do Neon e força o driver psycopg instalado."""
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        return value

    @model_validator(mode="after")
    def require_production_jwt_secret(self) -> "Settings":
        if self.app_env.lower() in {"prod", "production"} and (
            self.jwt_secret_key == "dev-secret-key-change-in-production-32bytes"
            or len(self.jwt_secret_key) < 32
        ):
            raise ValueError("Configure JWT_SECRET_KEY com pelo menos 32 caracteres em produção.")
        return self


@lru_cache
def get_settings() -> Settings:
    """Retorna instância singleton das configurações."""
    return Settings()
