"""Entidades acadêmicas normalizadas e pertencentes a cada estudante."""

from datetime import datetime
from typing import Any

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class StudySubject(Base):
    __tablename__ = "subjects"
    __table_args__ = (Index("ix_subjects_user_created", "user_id", "created_at"),)

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    color: Mapped[str] = mapped_column(String(20), nullable=False)
    icon: Mapped[str] = mapped_column(String(30), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    contents: Mapped[list["StudyContentRecord"]] = relationship(
        back_populates="subject", cascade="all, delete-orphan", passive_deletes=True
    )
    activities: Mapped[list["StudyActivityRecord"]] = relationship(
        back_populates="subject", cascade="all, delete-orphan", passive_deletes=True
    )


class StudyContentRecord(Base):
    __tablename__ = "study_contents"
    __table_args__ = (Index("ix_study_contents_subject_created", "subject_id", "created_at"),)

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    subject_id: Mapped[str] = mapped_column(
        ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    content_type: Mapped[str] = mapped_column(String(20), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False, default="")
    file_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    file_size_kb: Mapped[int | None] = mapped_column(Integer, nullable=True)
    key_topics: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    subject: Mapped[StudySubject] = relationship(back_populates="contents")
    activities: Mapped[list["StudyActivityRecord"]] = relationship(
        back_populates="content", cascade="all, delete-orphan", passive_deletes=True
    )


class StudyActivityRecord(Base):
    __tablename__ = "study_activities"
    __table_args__ = (
        CheckConstraint("difficulty IN ('easy', 'medium', 'hard')", name="ck_activity_difficulty"),
        CheckConstraint("status IN ('in_progress', 'completed')", name="ck_activity_status"),
        Index("ix_study_activities_subject_created", "subject_id", "created_at"),
    )

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    subject_id: Mapped[str] = mapped_column(
        ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False
    )
    content_id: Mapped[str] = mapped_column(
        ForeignKey("study_contents.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)
    question_format: Mapped[str] = mapped_column(String(30), nullable=False)
    current_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="in_progress")
    correct_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total_questions: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    xp_earned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    xp_claimed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    subject: Mapped[StudySubject] = relationship(back_populates="activities")
    content: Mapped[StudyContentRecord] = relationship(back_populates="activities")
    questions: Mapped[list["ActivityQuestionRecord"]] = relationship(
        back_populates="activity",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="ActivityQuestionRecord.position",
    )


class ActivityQuestionRecord(Base):
    __tablename__ = "activity_questions"
    __table_args__ = (
        UniqueConstraint("activity_id", "position", name="uq_activity_question_position"),
        CheckConstraint(
            "question_type IN ('multiple_choice', 'true_false', 'discursive')",
            name="ck_question_type",
        ),
        Index("ix_activity_questions_activity_position", "activity_id", "position"),
    )

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    activity_id: Mapped[str] = mapped_column(
        ForeignKey("study_activities.id", ondelete="CASCADE"), nullable=False
    )
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    question_type: Mapped[str] = mapped_column(String(30), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)
    prompt: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[list[str] | None] = mapped_column(JSON, nullable=True)
    correct_answer: Mapped[str] = mapped_column(Text, nullable=False)
    expected_keywords: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    user_answer: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_correct: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    xp_earned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    activity: Mapped[StudyActivityRecord] = relationship(back_populates="questions")
