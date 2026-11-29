"""Leitura e gravação normalizada do progresso do estudante autenticado."""

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, selectinload

from app.api.v1.endpoints.auth import CurrentUser
from app.core.dependencies import DbSessionDep
from app.models.academic import (
    ActivityQuestionRecord,
    StudyActivityRecord,
    StudyContentRecord,
    StudySubject,
)
from app.models.study_state import UserStudyState
from app.schemas.study_state import StudyStatePayload, StudyStateResponse


router = APIRouter(prefix="/study-state", tags=["Study State"])
EMPTY_STUDY_STATE = StudyStatePayload().model_dump(by_alias=True)


def _datetime(value: Any, field: str, *, optional: bool = False) -> datetime | None:
    if value is None and optional:
        return None
    if isinstance(value, datetime):
        return value
    if isinstance(value, str):
        try:
            return datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            pass
    raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=f"Data inválida no campo {field}.",
    )


def _validate_relations(payload: StudyStatePayload) -> tuple[dict[str, dict], dict[str, dict]]:
    subjects: dict[str, dict] = {}
    contents: dict[str, dict] = {}
    for subject in payload.subjects:
        item_id = str(subject.get("id") or "")
        if not item_id or item_id in subjects or not subject.get("name"):
            raise HTTPException(status_code=422, detail="Disciplina sem identificador/nome ou identificador duplicado.")
        subjects[item_id] = subject

    for content in payload.contents:
        item_id = str(content.get("id") or "")
        subject_id = str(content.get("subjectId") or "")
        if not item_id or item_id in contents or subject_id not in subjects or not content.get("title"):
            raise HTTPException(status_code=422, detail="Material inválido ou associado a uma disciplina inexistente.")
        contents[item_id] = content

    activity_ids: set[str] = set()
    for activity in payload.activities:
        item_id = str(activity.get("id") or "")
        subject_id = str(activity.get("subjectId") or "")
        content_id = str(activity.get("contentId") or "")
        content = contents.get(content_id)
        if (
            not item_id
            or item_id in activity_ids
            or subject_id not in subjects
            or content is None
            or str(content.get("subjectId")) != subject_id
        ):
            raise HTTPException(status_code=422, detail="Atividade inválida ou com referências acadêmicas inconsistentes.")
        activity_ids.add(item_id)
    return subjects, contents


def _json_safe_datetime(value: datetime | None) -> str | None:
    if value is None:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _build_state(db: Session, user_id: str, metadata: dict[str, Any] | None) -> StudyStatePayload:
    subjects = db.scalars(
        select(StudySubject)
        .where(StudySubject.user_id == user_id)
        .order_by(StudySubject.created_at.desc())
        .options(
            selectinload(StudySubject.contents).selectinload(StudyContentRecord.activities)
            .selectinload(StudyActivityRecord.questions)
        )
    ).all()

    subject_items: list[dict[str, Any]] = []
    content_items: list[dict[str, Any]] = []
    activity_items: list[dict[str, Any]] = []
    for subject in subjects:
        subject_items.append({
            "id": subject.id,
            "name": subject.name,
            "description": subject.description,
            "color": subject.color,
            "icon": subject.icon,
            "createdAt": _json_safe_datetime(subject.created_at),
        })
        for content in sorted(subject.contents, key=lambda item: item.created_at, reverse=True):
            content_items.append({
                "id": content.id,
                "subjectId": content.subject_id,
                "title": content.title,
                "type": content.content_type,
                "body": content.body,
                **({"fileName": content.file_name} if content.file_name is not None else {}),
                **({"fileSizeKb": content.file_size_kb} if content.file_size_kb is not None else {}),
                "keyTopics": content.key_topics or [],
                "createdAt": _json_safe_datetime(content.created_at),
                "updatedAt": _json_safe_datetime(content.updated_at),
            })
            for activity in sorted(content.activities, key=lambda item: item.created_at, reverse=True):
                activity_items.append({
                    "id": activity.id,
                    "subjectId": activity.subject_id,
                    "contentId": activity.content_id,
                    "title": activity.title,
                    "difficulty": activity.difficulty,
                    "format": activity.question_format,
                    "questions": [
                        {
                            "id": question.id,
                            "type": question.question_type,
                            "difficulty": question.difficulty,
                            "prompt": question.prompt,
                            "options": question.options,
                            "correctAnswer": question.correct_answer,
                            "expectedKeywords": question.expected_keywords or [],
                            "explanation": question.explanation,
                            "userAnswer": question.user_answer,
                            "isCorrect": question.is_correct,
                            "xpEarned": question.xp_earned,
                        }
                        for question in activity.questions
                    ],
                    "currentIndex": activity.current_index,
                    "status": activity.status,
                    "correctCount": activity.correct_count,
                    "totalQuestions": activity.total_questions,
                    "xpEarned": activity.xp_earned,
                    "xpClaimed": activity.xp_claimed,
                    "createdAt": _json_safe_datetime(activity.created_at),
                    "completedAt": _json_safe_datetime(activity.completed_at),
                })

    data = {**EMPTY_STUDY_STATE, **(metadata or {})}
    data.update(subjects=subject_items, contents=content_items, activities=activity_items)
    return StudyStatePayload.model_validate(data)


@router.get("", response_model=StudyStateResponse)
def get_study_state(user: CurrentUser, db: DbSessionDep) -> StudyStateResponse:
    """Retorna o progresso relacional; contas novas começam vazias e no nível 1."""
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
    return StudyStateResponse(
        state=_build_state(db, user.id, record.state), updated_at=record.updated_at
    )


@router.put("", response_model=StudyStateResponse)
def save_study_state(
    payload: StudyStatePayload,
    user: CurrentUser,
    db: DbSessionDep,
) -> StudyStateResponse:
    """Persiste o snapshot do cliente em tabelas relacionadas numa transação."""
    subjects, contents = _validate_relations(payload)
    now = datetime.now(timezone.utc)
    record = db.get(UserStudyState, user.id)
    if record is None:
        record = UserStudyState(user_id=user.id, state={}, updated_at=now)
        db.add(record)

    try:
        # Replace this user's snapshot atomically, while leaving every other account intact.
        owned_subjects = list(db.scalars(
            select(StudySubject.id).where(StudySubject.user_id == user.id)
        ))
        if owned_subjects:
            owned_contents = list(db.scalars(
                select(StudyContentRecord.id).where(StudyContentRecord.subject_id.in_(owned_subjects))
            ))
            if owned_contents:
                owned_activities = list(db.scalars(
                    select(StudyActivityRecord.id).where(StudyActivityRecord.content_id.in_(owned_contents))
                ))
                if owned_activities:
                    db.execute(delete(ActivityQuestionRecord).where(ActivityQuestionRecord.activity_id.in_(owned_activities)))
                    db.execute(delete(StudyActivityRecord).where(StudyActivityRecord.id.in_(owned_activities)))
                db.execute(delete(StudyContentRecord).where(StudyContentRecord.id.in_(owned_contents)))
            db.execute(delete(StudySubject).where(StudySubject.id.in_(owned_subjects)))

        db.flush()
        for item_id, item in subjects.items():
            db.add(StudySubject(
                id=item_id,
                user_id=user.id,
                name=str(item["name"]).strip()[:120],
                description=str(item.get("description") or ""),
                color=item.get("color") or "blue",
                icon=item.get("icon") or "book",
                created_at=_datetime(item.get("createdAt"), "createdAt"),
            ))
        db.flush()

        for item_id, item in contents.items():
            db.add(StudyContentRecord(
                id=item_id,
                subject_id=str(item["subjectId"]),
                title=str(item["title"]).strip()[:200],
                content_type=item.get("type") or "text",
                body=str(item.get("body") or ""),
                file_name=item.get("fileName"),
                file_size_kb=item.get("fileSizeKb"),
                key_topics=item.get("keyTopics") or [],
                created_at=_datetime(item.get("createdAt"), "createdAt"),
                updated_at=_datetime(item.get("updatedAt") or item.get("createdAt"), "updatedAt"),
            ))
        db.flush()

        for item in payload.activities:
            activity = StudyActivityRecord(
                id=str(item["id"]),
                subject_id=str(item["subjectId"]),
                content_id=str(item["contentId"]),
                title=str(item.get("title") or "Atividade")[:200],
                difficulty=item.get("difficulty") or "easy",
                question_format=item.get("format") or "mixed",
                current_index=max(0, int(item.get("currentIndex") or 0)),
                status=item.get("status") or "in_progress",
                correct_count=max(0, int(item.get("correctCount") or 0)),
                total_questions=len(item.get("questions") or []),
                xp_earned=max(0, int(item.get("xpEarned") or 0)),
                xp_claimed=bool(item.get("xpClaimed", False)),
                created_at=_datetime(item.get("createdAt"), "createdAt"),
                completed_at=_datetime(item.get("completedAt"), "completedAt", optional=True),
            )
            for position, question in enumerate(item.get("questions") or []):
                activity.questions.append(ActivityQuestionRecord(
                    id=str(question.get("id") or ""),
                    position=position,
                    question_type=question.get("type") or "discursive",
                    difficulty=question.get("difficulty") or activity.difficulty,
                    prompt=str(question.get("prompt") or ""),
                    options=question.get("options"),
                    correct_answer=str(question.get("correctAnswer") or ""),
                    expected_keywords=question.get("expectedKeywords") or [],
                    explanation=str(question.get("explanation") or ""),
                    user_answer=question.get("userAnswer"),
                    is_correct=question.get("isCorrect"),
                    xp_earned=max(0, int(question.get("xpEarned") or 0)),
                ))
            db.add(activity)

        metadata = payload.model_dump(by_alias=True)
        metadata.update(subjects=[], contents=[], activities=[])
        record.state = metadata
        record.updated_at = now
        db.commit()
        db.refresh(record)
        return StudyStateResponse(
            state=_build_state(db, user.id, record.state), updated_at=record.updated_at
        )
    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise
