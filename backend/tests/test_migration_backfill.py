"""Ensaios isolados da migração 0004, incluindo dados legacy fictícios."""

from pathlib import Path
from datetime import datetime
import uuid

from alembic import command
from alembic.config import Config
from sqlalchemy import MetaData, Table, create_engine, func, select

from app.core.config import get_settings


def test_migration_normalizes_legacy_records_and_preserves_progress(monkeypatch, tmp_path) -> None:
    database_url = f"sqlite:///{(tmp_path / 'migration.sqlite3').as_posix()}"
    monkeypatch.setenv("DATABASE_URL", database_url)
    get_settings.cache_clear()
    config = Config(str(Path(__file__).parents[1] / "alembic.ini"))
    engine = create_engine(database_url)

    state = {
        "subjects": [{
            "id": "legacy-subject", "name": "Matemática", "description": "",
            "color": "blue", "icon": "book", "createdAt": "2026-11-28T00:00:00Z",
        }],
        "contents": [{
            "id": "legacy-content", "subjectId": "legacy-subject", "title": "Frações",
            "type": "text", "body": "Material antigo preservado.", "keyTopics": ["fração"],
            "createdAt": "2026-11-28T00:00:00Z", "updatedAt": "2026-11-28T00:00:00Z",
        }],
        "activities": [{
            "id": "legacy-activity", "subjectId": "legacy-subject", "contentId": "legacy-content",
            "title": "Quiz antigo", "difficulty": "easy", "format": "multiple_choice",
            "questions": [{
                "id": "legacy-question", "type": "multiple_choice", "difficulty": "easy",
                "prompt": "Quanto é metade de dois?", "options": ["1", "2", "3", "4"],
                "correctAnswer": "1", "expectedKeywords": [], "explanation": "Metade de dois é um.",
                "userAnswer": "1", "isCorrect": True, "xpEarned": 10,
            }],
            "currentIndex": 0, "status": "completed", "correctCount": 1,
            "totalQuestions": 1, "xpEarned": 30, "xpClaimed": True,
            "createdAt": "2026-11-28T00:00:00Z", "completedAt": "2026-11-28T00:00:00Z",
        }],
        "companion": {"speciesId": "charmander", "nickname": "Fogo"},
        "totalXp": 900, "claimedActivityIds": ["legacy-activity"], "xpHistory": [],
    }

    try:
        command.upgrade(config, "0003_user_study_state")
        metadata = MetaData()
        users = Table("users", metadata, autoload_with=engine)
        legacy = Table("user_study_states", metadata, autoload_with=engine)
        user_id = str(uuid.uuid4())
        with engine.begin() as connection:
            connection.execute(users.insert().values(
                id=user_id, name="Conta fictícia", email="legacy@example.test",
                course="", institution="", password_hash="test-only-hash",
                is_active=True, auth_version=0,
                created_at=datetime.fromisoformat("2026-11-28T00:00:00+00:00"),
                updated_at=datetime.fromisoformat("2026-11-28T00:00:00+00:00"),
            ))
            connection.execute(legacy.insert().values(
                user_id=user_id, state=state,
                updated_at=datetime.fromisoformat("2026-11-28T00:00:00+00:00")
            ))

        command.upgrade(config, "head")
        metadata = MetaData()
        subject = Table("subjects", metadata, autoload_with=engine)
        content = Table("study_contents", metadata, autoload_with=engine)
        activity = Table("study_activities", metadata, autoload_with=engine)
        question = Table("activity_questions", metadata, autoload_with=engine)
        legacy = Table("user_study_states", metadata, autoload_with=engine)
        with engine.connect() as connection:
            assert connection.scalar(select(func.count()).select_from(subject)) == 1
            assert connection.scalar(select(func.count()).select_from(content)) == 1
            assert connection.scalar(select(func.count()).select_from(activity)) == 1
            assert connection.scalar(select(func.count()).select_from(question)) == 1
            saved = connection.scalar(select(legacy.c.state).where(legacy.c.user_id == user_id))
            assert saved["totalXp"] == 900
            assert saved["companion"]["nickname"] == "Fogo"
    finally:
        engine.dispose()
        get_settings.cache_clear()
