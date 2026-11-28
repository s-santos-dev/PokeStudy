"""Leitura e gravação do estado do estudante autenticado."""

from datetime import datetime, timezone
from fastapi import APIRouter
from app.api.v1.endpoints.auth import CurrentUser
from app.core.dependencies import DbSessionDep
from app.models.study_state import UserStudyState
from app.models.user import User
from app.schemas.study_state import StudyStatePayload, StudyStateResponse


router = APIRouter(prefix="/study-state", tags=["Study State"])

EMPTY_STUDY_STATE = StudyStatePayload().model_dump(by_alias=True)


@router.get("", response_model=StudyStateResponse)
def get_study_state(user: CurrentUser, db: DbSessionDep) -> StudyStateResponse:
    """Retorna o progresso do usuário; contas novas começam vazias e no nível 1."""
    record = db.get(UserStudyState, user.id)
    if record is None:
        record = UserStudyState(
            user_id=user.id,
            state=EMPTY_STUDY_STATE.copy(),
            updated_at=datetime.now(timezone.utc),
        )
        db.add(record)
        db.commit()
        db.refresh(record)
    return StudyStateResponse(state=record.state, updated_at=record.updated_at)


@router.put("", response_model=StudyStateResponse)
def save_study_state(
    payload: StudyStatePayload,
    user: CurrentUser,
    db: DbSessionDep,
) -> StudyStateResponse:
    """Salva disciplinas, materiais, atividades, companheiro e XP do usuário."""
    now = datetime.now(timezone.utc)
    record = db.get(UserStudyState, user.id)
    if record is None:
        record = UserStudyState(user_id=user.id, state={}, updated_at=now)
        db.add(record)
    record.state = payload.model_dump(by_alias=True)
    record.updated_at = now
    db.commit()
    db.refresh(record)
    return StudyStateResponse(state=record.state, updated_at=record.updated_at)
