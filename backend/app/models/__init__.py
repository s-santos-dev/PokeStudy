"""Registro central de models SQLAlchemy para o metadata do Alembic."""

from app.core.database import Base
from app.models.user import AuthSession, User
from app.models.study_state import UserStudyState
from app.models.academic import (
    ActivityQuestionRecord,
    StudyActivityRecord,
    StudyContentRecord,
    StudySubject,
)

__all__ = [
    "ActivityQuestionRecord",
    "AuthSession",
    "Base",
    "StudyActivityRecord",
    "StudyContentRecord",
    "StudySubject",
    "User",
    "UserStudyState",
]
