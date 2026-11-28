"""Testes das configurações carregadas por variáveis de ambiente."""

from app.core.config import Settings


def test_cors_origins_accepts_comma_separated_environment_value(monkeypatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", "https://pokestudy.example, https://admin.example")
    settings = Settings(_env_file=None)

    assert settings.cors_origins == [
        "https://pokestudy.example",
        "https://admin.example",
    ]


def test_cors_origins_accepts_json_environment_value(monkeypatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", '["https://pokestudy.example"]')
    settings = Settings(_env_file=None)

    assert settings.cors_origins == ["https://pokestudy.example"]
