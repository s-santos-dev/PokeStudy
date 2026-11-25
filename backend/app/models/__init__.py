"""Registro central de models SQLAlchemy para o metadata do Alembic."""

from app.core.database import Base
from app.models.user import AuthSession, User

__all__ = ["AuthSession", "Base", "User"]
