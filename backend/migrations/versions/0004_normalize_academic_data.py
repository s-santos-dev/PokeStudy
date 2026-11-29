"""Move study data into relational tables, preserving each user's records.

Revision ID: 0004_normalize_academic_data
Revises: 0003_user_study_state
"""

from datetime import datetime, timezone
from typing import Sequence, Union
import uuid

from alembic import op
import sqlalchemy as sa


revision: str = "0004_normalize_academic_data"
down_revision: Union[str, None] = "0003_user_study_state"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _date(value: object) -> datetime:
    if isinstance(value, datetime):
        return value
    if isinstance(value, str):
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    return datetime.now(timezone.utc)


def upgrade() -> None:
    op.create_table(
        "subjects",
        sa.Column("id", sa.String(80), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("color", sa.String(20), nullable=False),
        sa.Column("icon", sa.String(30), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_subjects_user_created", "subjects", ["user_id", "created_at"])

    op.create_table(
        "study_contents",
        sa.Column("id", sa.String(80), primary_key=True),
        sa.Column("subject_id", sa.String(80), sa.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("content_type", sa.String(20), nullable=False),
        sa.Column("body", sa.Text(), nullable=False, server_default=""),
        sa.Column("file_name", sa.String(255), nullable=True),
        sa.Column("file_size_kb", sa.Integer(), nullable=True),
        sa.Column("key_topics", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_study_contents_subject_created", "study_contents", ["subject_id", "created_at"])

    op.create_table(
        "study_activities",
        sa.Column("id", sa.String(80), primary_key=True),
        sa.Column("subject_id", sa.String(80), sa.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("content_id", sa.String(80), sa.ForeignKey("study_contents.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("difficulty", sa.String(20), nullable=False),
        sa.Column("question_format", sa.String(30), nullable=False),
        sa.Column("current_index", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("status", sa.String(20), nullable=False, server_default="in_progress"),
        sa.Column("correct_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("total_questions", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("xp_earned", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("xp_claimed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("difficulty IN ('easy', 'medium', 'hard')", name="ck_activity_difficulty"),
        sa.CheckConstraint("status IN ('in_progress', 'completed')", name="ck_activity_status"),
    )
    op.create_index("ix_study_activities_subject_created", "study_activities", ["subject_id", "created_at"])

    op.create_table(
        "activity_questions",
        sa.Column("id", sa.String(80), primary_key=True),
        sa.Column("activity_id", sa.String(80), sa.ForeignKey("study_activities.id", ondelete="CASCADE"), nullable=False),
        sa.Column("position", sa.Integer(), nullable=False),
        sa.Column("question_type", sa.String(30), nullable=False),
        sa.Column("difficulty", sa.String(20), nullable=False),
        sa.Column("prompt", sa.Text(), nullable=False),
        sa.Column("options", sa.JSON(), nullable=True),
        sa.Column("correct_answer", sa.Text(), nullable=False),
        sa.Column("expected_keywords", sa.JSON(), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=False),
        sa.Column("user_answer", sa.Text(), nullable=True),
        sa.Column("is_correct", sa.Boolean(), nullable=True),
        sa.Column("xp_earned", sa.Integer(), nullable=False, server_default="0"),
        sa.UniqueConstraint("activity_id", "position", name="uq_activity_question_position"),
        sa.CheckConstraint("question_type IN ('multiple_choice', 'true_false', 'discursive')", name="ck_question_type"),
    )
    op.create_index("ix_activity_questions_activity_position", "activity_questions", ["activity_id", "position"])

    bind = op.get_bind()
    legacy = sa.Table("user_study_states", sa.MetaData(), autoload_with=bind)
    subjects = sa.Table("subjects", sa.MetaData(), autoload_with=bind)
    contents = sa.Table("study_contents", sa.MetaData(), autoload_with=bind)
    activities = sa.Table("study_activities", sa.MetaData(), autoload_with=bind)
    questions = sa.Table("activity_questions", sa.MetaData(), autoload_with=bind)

    for row in bind.execute(sa.select(legacy.c.user_id, legacy.c.state)):
        state = row.state or {}
        owned_subjects: set[str] = set()
        owned_contents: dict[str, str] = {}
        for item in state.get("subjects", []):
            if not item.get("id") or not item.get("name"):
                continue
            subject_id = str(item["id"])
            bind.execute(subjects.insert().values(
                id=subject_id,
                user_id=row.user_id,
                name=str(item["name"])[:120],
                description=str(item.get("description") or ""),
                color=item.get("color") or "blue",
                icon=item.get("icon") or "book",
                created_at=_date(item.get("createdAt")),
            ))
            owned_subjects.add(subject_id)

        for item in state.get("contents", []):
            subject_id = str(item.get("subjectId") or "")
            if not item.get("id") or subject_id not in owned_subjects or not item.get("title"):
                continue
            content_id = str(item["id"])
            bind.execute(contents.insert().values(
                id=content_id,
                subject_id=subject_id,
                title=str(item["title"])[:200],
                content_type=item.get("type") or "text",
                body=str(item.get("body") or ""),
                file_name=item.get("fileName"),
                file_size_kb=item.get("fileSizeKb"),
                key_topics=item.get("keyTopics") or [],
                created_at=_date(item.get("createdAt")),
                updated_at=_date(item.get("updatedAt") or item.get("createdAt")),
            ))
            owned_contents[content_id] = subject_id

        for item in state.get("activities", []):
            subject_id = str(item.get("subjectId") or "")
            content_id = str(item.get("contentId") or "")
            if not item.get("id") or subject_id not in owned_subjects or owned_contents.get(content_id) != subject_id:
                continue
            activity_id = str(item["id"])
            activity_questions = item.get("questions") or []
            bind.execute(activities.insert().values(
                id=activity_id,
                subject_id=subject_id,
                content_id=content_id,
                title=str(item.get("title") or "Atividade")[:200],
                difficulty=item.get("difficulty") or "easy",
                question_format=item.get("format") or "mixed",
                current_index=max(0, int(item.get("currentIndex") or 0)),
                status=item.get("status") if item.get("status") in {"completed", "in_progress"} else "in_progress",
                correct_count=max(0, int(item.get("correctCount") or 0)),
                total_questions=len(activity_questions),
                xp_earned=max(0, int(item.get("xpEarned") or 0)),
                xp_claimed=bool(item.get("xpClaimed", False)),
                created_at=_date(item.get("createdAt")),
                completed_at=_date(item["completedAt"]) if item.get("completedAt") else None,
            ))
            for position, question in enumerate(activity_questions):
                if not question.get("id") or not question.get("prompt") or not question.get("correctAnswer"):
                    continue
                bind.execute(questions.insert().values(
                    id=str(question["id"]),
                    activity_id=activity_id,
                    position=position,
                    question_type=question.get("type") or "discursive",
                    difficulty=question.get("difficulty") or item.get("difficulty") or "easy",
                    prompt=str(question["prompt"]),
                    options=question.get("options"),
                    correct_answer=str(question["correctAnswer"]),
                    expected_keywords=question.get("expectedKeywords") or [],
                    explanation=str(question.get("explanation") or "Reveja o conceito estudado."),
                    user_answer=question.get("userAnswer"),
                    is_correct=question.get("isCorrect"),
                    xp_earned=max(0, int(question.get("xpEarned") or 0)),
                ))


def downgrade() -> None:
    op.drop_index("ix_activity_questions_activity_position", table_name="activity_questions")
    op.drop_table("activity_questions")
    op.drop_index("ix_study_activities_subject_created", table_name="study_activities")
    op.drop_table("study_activities")
    op.drop_index("ix_study_contents_subject_created", table_name="study_contents")
    op.drop_table("study_contents")
    op.drop_index("ix_subjects_user_created", table_name="subjects")
    op.drop_table("subjects")
