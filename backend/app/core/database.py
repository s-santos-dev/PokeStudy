"""Configuração do SQLAlchemy 2.0, engine, sessões e verificação de conectividade."""

from collections.abc import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from app.core.config import get_settings

settings = get_settings()


class Base(DeclarativeBase):
    """Classe base declarativa para todos os models SQLAlchemy 2.0."""


def _build_engine():
    connect_args = {}
    if settings.database_url.startswith("sqlite"):
        connect_args["check_same_thread"] = False
        return create_engine(settings.database_url, connect_args=connect_args)
    return create_engine(
        settings.database_url,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
    )


engine = _build_engine()

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)


def get_db() -> Generator[Session, None, None]:
    """Dependência FastAPI para fornecer sessão transacional do banco de dados."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection(db: Session) -> bool:
    """Executa SELECT 1 para validar a disponibilidade do banco de dados."""
    try:
        db.execute(text("SELECT 1"))
        return True
    except Exception:
        return False
